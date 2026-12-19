#!/usr/bin/env node
/*
 * Trình tạo ảnh OG theo từng buổi hội thảo — chụp assets/og-deck.html?id=<deck> thành og/<deck>.png (1200×630).
 *
 *   node scripts/build-og.js            # Toàn bộ (các deck trong assets/decks.js + UI/UX cheatsheet)
 *   node scripts/build-og.js intro ui-ux # Chỉ một phần
 *
 * Khởi chạy Chrome cục bộ qua giao thức DevTools để đặt viewport chính xác 1200×630 (mật độ 2x) rồi chụp,
 * sau đó thu nhỏ về 1200×630 bằng sips (macOS). (Không dùng cờ --screenshot vì trong headless mới viewport nhỏ hơn cửa sổ)
 * Nếu đã sửa nội dung thẻ, hãy chạy lại và tăng ?v= của og:image trong từng index.html để xóa cache.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');
const vm = require('vm');
const { spawn, execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'og');
const TEMPLATE = path.join(ROOT, 'assets/og-deck.html');
const HOME_TEMPLATE = path.join(ROOT, 'assets/og-image.html');
const EXTRA = ['ui-ux-cheatsheet'];
const PORT = 9339;
const HAS_SIPS = process.platform === 'darwin';

function loadDecks() {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/decks.js'), 'utf8'), ctx);
  return ctx.window.SEMINAR_DECKS;
}

const CHROME = [
  process.env.CHROME,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find(f => f && fs.existsSync(f));
if (!CHROME) throw new Error('Không tìm thấy Chrome — hãy chỉ định bằng CHROME=<đường_dẫn>.');

const sleep = ms => new Promise(r => setTimeout(r, ms));

// Client CDP tối giản — send(method, params) → result
async function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
  let seq = 0;
  const pending = new Map();
  ws.onmessage = e => {
    const msg = JSON.parse(e.data);
    const p = pending.get(msg.id);
    if (!p) return;
    pending.delete(msg.id);
    msg.error ? p.fail(new Error(msg.error.message)) : p.ok(msg.result);
  };
  const send = (method, params = {}) => new Promise((ok, fail) => {
    const id = ++seq;
    pending.set(id, { ok, fail });
    ws.send(JSON.stringify({ id, method, params }));
  });
  return { send, close: () => ws.close() };
}

async function main() {
  const all = [...loadDecks().map(d => d.id), ...EXTRA];
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : all;
  fs.mkdirSync(OUT, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'og-'));

  const chrome = spawn(CHROME, [
    '--headless', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${path.join(tmp, 'profile')}`, 'about:blank',
  ], { stdio: 'ignore' });

  try {
    let target;
    for (let i = 0; i < 50 && !target; i++) {
      await sleep(100);
      target = await fetch(`http://127.0.0.1:${PORT}/json/list`).then(r => r.json())
        .then(list => list.find(t => t.type === 'page')).catch(() => null);
    }
    if (!target) throw new Error('Không thể kết nối tới Chrome DevTools.');
    const { send, close } = await connect(target.webSocketDebuggerUrl);
    await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: HAS_SIPS ? 2 : 1, mobile: false });

    const capture = async (targetUrl, searchCheck, outFile) => {
      await send('Page.navigate', { url: targetUrl });
      for (let ready = false; !ready; await sleep(50)) {
        const { result } = await send('Runtime.evaluate', {
          expression: `${searchCheck} && document.readyState === 'complete'`,
        }).catch(() => ({ result: {} }));
        ready = result.value === true;
      }
      await send('Runtime.evaluate', {
        expression: 'document.fonts.ready.then(() => new Promise(r => requestAnimationFrame(() => r())))',
        awaitPromise: true,
      });
      const { data } = await send('Page.captureScreenshot', { format: 'png' });
      const buf = Buffer.from(data, 'base64');
      if (HAS_SIPS) {
        const big = path.join(tmp, `${path.basename(outFile, '.png')}@2x.png`);
        fs.writeFileSync(big, buf);
        execFileSync('sips', ['-z', '630', '1200', big, '--out', outFile], { stdio: 'ignore' });
      } else {
        fs.writeFileSync(outFile, buf);
      }
    };

    const templateUrl = pathToFileURL(TEMPLATE).href;
    for (const id of ids) {
      if (!all.includes(id)) { console.warn(`Bỏ qua: không rõ deck ${id}`); continue; }
      const search = `?id=${encodeURIComponent(id)}`;
      await capture(`${templateUrl}${search}`, `location.search === ${JSON.stringify(search)}`, path.join(OUT, `${id}.png`));
      console.log(`og/${id}.png`);
    }
    if (!process.argv.slice(2).length && fs.existsSync(HOME_TEMPLATE)) {
      await capture(pathToFileURL(HOME_TEMPLATE).href, `location.pathname.endsWith('og-image.html')`, path.join(ROOT, 'og-image.png'));
      console.log('og-image.png');
    }
    close();
  } finally {
    const exited = new Promise(r => chrome.once('exit', r));
    chrome.kill();
    await exited;
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

main().catch(e => { console.error(e.message); process.exit(1); });
