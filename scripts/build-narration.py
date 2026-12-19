#!/usr/bin/env python3
"""Trình tạo thuyết minh cho deck — đọc ghi chú diễn giả (<p> trong <aside class="notes">) bằng Gemini TTS để xuất ra mp3.

    python3 scripts/build-narration.py use-cases          # Chỉ tạo mới các câu đã thay đổi
    python3 scripts/build-narration.py use-cases --dry    # Chỉ liệt kê danh sách sẽ tạo

- Bản gốc lời thoại là ghi chú trong index.html của deck. Một <p> = một câu (một nhịp). Vì deck bật phần tử
  data-b="N" khi bắt đầu mỗi nhịp, nếu tách hoặc gộp câu thì phải chỉnh lại số data-b tương ứng.
- Nếu muốn đổi cách phát âm, đặt câu cần đọc vào data-say như <p data-say="pi pi ti">PPT</p> (phụ đề giữ nguyên).
- Kết quả: <deck>/audio/<slide>-<số>-<hash>.mp3 và <deck>/audio/manifest.js (window.NARRATION).
  Mã hash tính theo câu đọc + cấu hình giọng nói nên câu không đổi sẽ không gọi lại. Các file mp3 không dùng nữa sẽ bị xóa.
- API key: tìm theo thứ tự biến môi trường GEMINI_API_KEY → <repo>/.env → ../bookcast/.env. Không sao chép key đi đâu khác.
- Khoảng cách yêu cầu: do giới hạn mỗi phút thấp nên các request cách nhau 12 giây. Nếu có work/tts.gate của bookcast
  thì dùng chung file khóa đó để hai repo chạy song song vẫn không vượt giới hạn.
"""
import base64
import fcntl
import hashlib
import html.parser
import io
import json
import os
import pathlib
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
import wave

ROOT = pathlib.Path(__file__).resolve().parent.parent
MODEL = 'gemini-3.8-flash-tts'
VOICE = 'Kore'
SPEED = 1.06
STYLE = ('Giọng phát thanh viên nữ độ tuổi 30 dẫn bản tin chính, phát âm chuẩn, rõ ràng, rành mạch, tự tin và '
         'truyền đạt mạnh mẽ. Đọc có nhịp điệu và nhấn mạnh vào từ khóa như thuyết minh video chiến dịch thương hiệu doanh nghiệp. '
         'Ngắt nghỉ ngắn ở dấu phẩy và kết thúc câu dứt khoát, không buông lơi. Tránh giọng quảng cáo phóng đại hoặc dư thừa cảm xúc.')
MIN_GAP = 12.0
GATES = [ROOT.parent / 'bookcast' / 'work' / 'tts.gate', ROOT / '.tts.gate']


class Notes(html.parser.HTMLParser):
    """Trích xuất các <p> trong <aside class="notes"> thuộc <section data-nid="..."> thành (nid, [(phụ đề, câu cần đọc)])."""

    def __init__(self):
        super().__init__()
        self.slides, self.nid, self.in_notes, self.p, self.say = [], None, False, None, None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'section' and a.get('data-nid'):
            self.nid = a['data-nid']
            self.slides.append((self.nid, []))
        elif tag == 'aside' and 'notes' in (a.get('class') or '').split() and self.nid:
            self.in_notes = True
        elif tag == 'p' and self.in_notes:
            self.p, self.say = [], a.get('data-say')

    def handle_endtag(self, tag):
        if tag == 'p' and self.p is not None:
            text = norm(''.join(self.p))
            if text:
                self.slides[-1][1].append((text, norm(self.say or text)))
            self.p = None
        elif tag == 'aside':
            self.in_notes = False

    def handle_data(self, data):
        if self.p is not None:
            self.p.append(data)


def norm(t):
    return re.sub(r'\s+', ' ', t or '').strip()


def api_key():
    if os.environ.get('GEMINI_API_KEY'):
        return os.environ['GEMINI_API_KEY']
    for env in (ROOT / '.env', ROOT.parent / 'bookcast' / '.env'):
        if env.exists():
            for line in env.read_text().splitlines():
                if line.startswith('GEMINI_API_KEY='):
                    return line.split('=', 1)[1].strip().strip('"\'')
    raise SystemExit('Không có GEMINI_API_KEY — hãy đặt trong biến môi trường hoặc file .env.')


def throttle():
    gate = next((g for g in GATES if g.parent.exists()), GATES[-1])
    fd = open(gate, 'a+')
    fcntl.flock(fd, fcntl.LOCK_EX)
    fd.seek(0)
    try:
        last = float(fd.read().strip() or 0)
    except ValueError:
        last = 0
    wait = last + MIN_GAP - time.time()
    if wait > 0:
        time.sleep(wait)
    fd.seek(0)
    fd.truncate()
    fd.write(str(time.time()))
    fd.flush()
    return fd


def tts(text):
    payload = {'contents': [{'role': 'user', 'parts': [{'text': text, 'speech_metadata': {'style': STYLE}}]}],
               'generationConfig': {'responseModalities': ['AUDIO'],
                                    'speechConfig': {'voiceConfig': {'voice': VOICE}}}}
    body = json.dumps(payload).encode()
    for attempt in range(8):
        gate = throttle()
        try:
            req = urllib.request.Request(
                f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent', data=body,
                headers={'x-goog-api-key': api_key(), 'Content-Type': 'application/json'})
            with urllib.request.urlopen(req, timeout=180) as r:
                data = json.load(r)
            break
        except urllib.error.HTTPError as e:
            err = e.read().decode('utf8', 'replace')
            if e.code not in (429, 500, 503):
                raise SystemExit(f'Lỗi TTS {e.code}: {err[:800]}')
            delay = 0
            m = re.search(r'"retryDelay":\s*"(\d+(?:\.\d+)?)s"', err)
            if m:
                delay = float(m.group(1))
            if delay > 300:
                raise SystemExit(f'Đã hết hạn mức TTS trong ngày — hãy thử lại sau khoảng {delay / 3600:.1f} giờ.')
            wait = max(delay, 15 * (attempt + 1))
            print(f'  TTS {e.code}, thử lại sau {wait:.0f} giây', flush=True)
            time.sleep(wait)
        finally:
            gate.close()
    else:
        raise SystemExit('Vượt quá số lần thử lại TTS')
    part = next(p['inlineData'] for p in data['candidates'][0]['content']['parts'] if 'inlineData' in p)
    raw = base64.b64decode(part['data'])
    if raw[:4] == b'RIFF':
        with wave.open(io.BytesIO(raw)) as w:
            return w.readframes(w.getnframes()), w.getframerate()
    return raw, 24000


def encode(pcm, rate, target):
    trim = ('silenceremove=start_periods=1:start_threshold=-50dB,areverse,'
            'silenceremove=start_periods=1:start_threshold=-50dB,areverse')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(rate), '-ac', '1', '-i', '-',
                    '-af', f'{trim},atempo={SPEED},loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100',
                    '-c:a', 'libmp3lame', '-b:a', '64k', str(target)], input=pcm, check=True)


def duration(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)],
                         capture_output=True, text=True, check=True).stdout
    return round(float(out.strip()), 2)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    dry = '--dry' in sys.argv
    if not args:
        raise SystemExit(__doc__)
    deck = ROOT / args[0] if (ROOT / args[0]).is_dir() else ROOT / 'decks' / args[0]
    parser = Notes()
    parser.feed((deck / 'index.html').read_text())
    out = deck / 'audio'
    out.mkdir(exist_ok=True)
    settings = json.dumps([MODEL, VOICE, SPEED, STYLE], ensure_ascii=False)

    manifest, keep, todo = {}, set(), []
    for nid, lines in parser.slides:
        manifest[nid] = []
        for i, (text, say) in enumerate(lines):
            h = hashlib.sha1((say + settings).encode()).hexdigest()[:8]
            name = f'{nid}-{i:02d}-{h}.mp3'
            keep.add(name)
            manifest[nid].append({'t': text, 'f': name})
            if not (out / name).exists():
                todo.append((nid, i, say, out / name))

    total = sum(len(v) for v in manifest.values())
    print(f'{deck.name}: {len(manifest)} slide · {total} câu · tạo mới {len(todo)} file (khoảng {len(todo) * MIN_GAP / 60:.0f} phút)')
    if dry:
        for nid, i, say, _ in todo:
            print(f'  {nid}#{i}  {say}')
        return
    for n, (nid, i, say, target) in enumerate(todo, 1):
        print(f'[{n}/{len(todo)}] {nid}#{i}  {say}', flush=True)
        pcm, rate = tts(say)
        encode(pcm, rate, target)

    for f in out.glob('*.mp3'):
        if f.name not in keep:
            f.unlink()
    for entries in manifest.values():
        for e in entries:
            e['d'] = duration(out / e['f'])
    js = ('/* Được tạo bởi scripts/build-narration.py — không sửa trực tiếp. Kịch bản là ghi chú diễn giả trong index.html. */\n'
          f'/* voice: {VOICE} · model: {MODEL} · speed: {SPEED} */\n'
          'window.NARRATION = ' + json.dumps(manifest, ensure_ascii=False, indent=1) + ';\n')
    (out / 'manifest.js').write_text(js)
    secs = sum(e['d'] for v in manifest.values() for e in v)
    print(f'Hoàn tất — tổng thời lượng thuyết minh {secs / 60:.1f} phút → {out / "manifest.js"}')


if __name__ == '__main__':
    main()
