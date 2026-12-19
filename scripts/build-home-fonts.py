#!/usr/bin/env python3
"""
Web font riêng cho trang chủ (index.html) — tạo file assets/home-fonts.css.

  VibeDisplay       Subset của Pretendard Variable (wght 45–930) từ vendor/fonts/pretendard.css,
                    chỉ giữ lại các ký tự thực sự dùng trong tiêu đề và phụ đề hero (vài KB).
  JetBrains Mono    Giữ nguyên subset ASCII (400·600) từ cùng file đó.

Nội dung chính dùng font hệ thống — Pretendard bản vendor chỉ là subset chứa khoảng hơn 600 ký tự
xuất hiện trong slide, nên nếu áp dụng cho phần thân trang chủ thì những chữ thiếu sẽ bị rơi về font khác.
Do đó chỉ trích xuất riêng cho chữ lớn (tiêu đề · phụ đề) và nhúng dạng data URI để mở bằng file:// vẫn chạy được.

Danh sách ký tự được lấy bằng cách đọc văn bản của các phần tử có gắn data-display trong index.html.
Nếu sửa câu chữ ở phần hero, hãy chạy lại:

    pip install fonttools brotli
    python3 scripts/build-home-fonts.py
"""
import base64
import io
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

try:
    from fontTools import subset
    from fontTools.ttLib import TTFont
except ImportError:
    sys.exit("Cần cài đặt fontTools: pip install fonttools brotli")

ROOT = Path(__file__).resolve().parent.parent
SRC_CSS = ROOT / "vendor/fonts/pretendard.css"
HTML = ROOT / "index.html"
OUT = ROOT / "assets/home-fonts.css"


class DisplayText(HTMLParser):
    """Chỉ thu thập văn bản bên trong phần tử data-display (và các phần tử con của nó)."""

    VOID = {"br", "img", "input", "meta", "link", "hr", "wbr", "source"}

    def __init__(self):
        super().__init__()
        self.depth = 0
        self.text = []

    def handle_starttag(self, tag, attrs):
        if tag in self.VOID:
            return
        if self.depth or any(k == "data-display" for k, _ in attrs):
            self.depth += 1

    def handle_endtag(self, tag):
        if self.depth and tag not in self.VOID:
            self.depth -= 1

    def handle_data(self, data):
        if self.depth:
            self.text.append(data)


def faces(css):
    for block in re.findall(r"@font-face\{(.*?)\}", css, re.S):
        fam = re.search(r"font-family:'([^']*)'", block).group(1)
        weight = re.search(r"font-weight:([^;]*)", block).group(1).strip()
        data = base64.b64decode(re.search(r"base64,([^)]*)\)", block).group(1))
        yield fam, weight, data


def subset_woff2(data, text):
    font = TTFont(io.BytesIO(data))
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    sub = subset.Subsetter(opts)
    sub.populate(text=text)
    sub.subset(font)
    buf = io.BytesIO()
    font.flavor = "woff2"
    font.save(buf)
    return buf.getvalue()


def main():
    parser = DisplayText()
    parser.feed(HTML.read_text(encoding="utf-8"))
    text = "".join(sorted(set("".join(parser.text)) - set("\n\t")))
    if not text.strip():
        sys.exit("Không tìm thấy văn bản data-display trong index.html.")

    src = {(fam, w): data for fam, w, data in faces(SRC_CSS.read_text(encoding="utf-8"))}
    pretendard = src[("Pretendard", "45 930")]

    cmap = TTFont(io.BytesIO(pretendard)).getBestCmap()
    missing = [ch for ch in text if ch.strip() and ord(ch) not in cmap]
    if missing:
        print("⚠ Ký tự không có trong subset Pretendard của vendor — sẽ dùng font hệ thống thay thế:", "".join(missing))

    display = subset_woff2(pretendard, text)
    b64 = lambda b: base64.b64encode(b).decode("ascii")

    css = [
        "/* Web font riêng cho trang chủ — file do scripts/build-home-fonts.py tạo (không sửa trực tiếp)",
        f" * VibeDisplay: Subset Pretendard Variable {len(display):,} B — ký tự: {text.strip()}",
        " * JetBrains Mono: Subset ASCII 400·600 từ vendor/fonts/pretendard.css",
        " * Giấy phép: Cả hai đều theo SIL Open Font License 1.1 */",
        "@font-face{font-family:'VibeDisplay';font-style:normal;font-weight:45 930;font-display:block;"
        f"src:url(data:font/woff2;base64,{b64(display)}) format('woff2');}}",
    ]
    for w in ("400", "600"):
        css.append(
            f"@font-face{{font-family:'JetBrains Mono';font-style:normal;font-weight:{w};font-display:swap;"
            f"src:url(data:font/woff2;base64,{b64(src[('JetBrains Mono', w)])}) format('woff2');}}"
        )
    OUT.write_text("\n".join(css) + "\n", encoding="utf-8")
    print(f"→ {OUT.relative_to(ROOT)}  ({OUT.stat().st_size:,} B, {len(text.strip())} ký tự display)")


if __name__ == "__main__":
    main()
