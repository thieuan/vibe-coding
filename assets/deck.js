/*
 * Thanh công cụ dùng chung (menu góc trên bên phải) — Mục lục · Trang chủ · Giao diện · Toàn màn hình.
 * Menu chỉ được tạo tại duy nhất file này. Không tự viết nút trực tiếp trong HTML của từng bộ slide.
 *
 * Cách nhúng (theme.js đặt ở cuối <head>, file này đặt đồng bộ sau nội dung chính và trước script của bộ slide)
 *   <link rel="stylesheet" href="../assets/deck.css">
 *   <script src="../assets/theme.js"></script>      ← ngay trước </head>
 *   …
 *   <script src="../vendor/reveal/reveal.js"></script>
 *   <script src="../assets/core.js"></script>        ← chỉ bộ slide có dùng. Bỏ các slide ẩn rồi mới tạo mục lục
 *   <script src="../assets/deck.js"></script>        ← đặt trước Reveal.initialize()
 *
 * Các nút riêng của từng bộ slide đặt trong <template id="deckTools"> sẽ được gắn bên trái mục lục.
 *   <template id="deckTools"><button id="ccBtn" class="dl-btn">…</button></template>
 *   Dùng <template id="deckTools" data-menu> để gom vào menu "⋯".
 *
 * Ở các trang không có Reveal.js, Mục lục và Toàn màn hình sẽ được ẩn. Nếu có <div data-toolbar>,
 * thanh công cụ sẽ đặt ngay tại vị trí đó thay vì cố định nổi; nếu data-toolbar="theme" thì chỉ hiện nút giao diện (trang chủ).
 *
 * Phím tắt: T chuyển giao diện (F toàn màn hình là mặc định của Reveal.js)
 */
(function () {
  'use strict';
  var base = document.currentScript.src.replace(/assets\/deck\.js.*$/, '');
  var root = document.documentElement;
  var $ = function (s) { return document.querySelector(s); };
  var slidesEl = $('.reveal .slides');

  var svg = function (d) {
    // Gán kích thước trực tiếp qua thuộc tính — để biểu tượng không bị phóng to phủ màn hình ngay cả khi chưa tải được deck.css
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  };
  var ICON = {
    home: svg('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v11h14V9"/><path d="M10 20v-6h4v6"/>'),
    sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    moon: svg('<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z"/>'),
    expand: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    shrink: svg('<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>'),
    more: svg('<path d="M5 12h.01M12 12h.01M19 12h.01"/>'),
  };
  function make(tag, id, cls) {
    var el = document.createElement(tag);
    if (id) el.id = id;
    if (cls) el.className = cls;
    if (tag === 'button') el.type = 'button';
    return el;
  }
  function face(btn, icon, text, label) {
    btn.innerHTML = icon + '<span>' + text + '</span>';
    btn.setAttribute('aria-label', label);
    btn.title = label;
  }

  var slot = $('[data-toolbar]');
  var themeOnly = slot && slot.getAttribute('data-toolbar') === 'theme';
  var bar = make('nav', '', 'dl-toolbar');
  bar.setAttribute('aria-label', slidesEl ? 'Menu bộ slide' : 'Menu trang');

  /* ── Công cụ riêng của bộ slide ── */
  var tpl = $('#deckTools');
  if (tpl) {
    bar.classList.add('has-tools');
    var tools = make('div', '', 'dl-tools');
    if (tpl.hasAttribute('data-menu')) {
      tools.classList.add('dl-more');
      var moreBtn = make('button', 'moreBtn', 'dl-btn');
      moreBtn.innerHTML = ICON.more;
      moreBtn.title = 'Thêm công cụ';
      moreBtn.setAttribute('aria-label', 'Thêm công cụ');
      moreBtn.setAttribute('aria-expanded', 'false');
      moreBtn.setAttribute('aria-controls', 'deckMenu');
      var menu = make('div', 'deckMenu', 'dl-menu');
      menu.appendChild(tpl.content.cloneNode(true));
      var setMore = function (open) {
        tools.classList.toggle('open', open);
        moreBtn.setAttribute('aria-expanded', String(open));
      };
      moreBtn.addEventListener('click', function () { setMore(!tools.classList.contains('open')); });
      document.addEventListener('pointerdown', function (e) { if (!tools.contains(e.target)) setMore(false); });
      tools.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || !tools.classList.contains('open')) return;
        e.stopPropagation(); // tránh kích hoạt phím Esc (xem tổng quan) của Reveal.js
        setMore(false);
        moreBtn.focus();
      });
      tools.append(moreBtn, menu);
    } else {
      tools.appendChild(tpl.content.cloneNode(true));
    }
    bar.appendChild(tools);
  }

  /* ── Mục lục ── */
  if (slidesEl) {
    var toc = make('select', 'tocSelect', 'dl-select');
    toc.title = 'Mục lục — Chuyển nhanh đến slide';
    toc.setAttribute('aria-label', toc.title);
    // Thẻ <br> bị mất khi đọc textContent khiến các từ dính nhau — thay bằng dấu cách trước khi đọc
    var read = function (el) {
      var c = el.cloneNode(true);
      c.querySelectorAll('br').forEach(function (b) { b.replaceWith(' '); });
      return c.textContent.replace(/\s+/g, ' ').trim();
    };
    var title = function (s) {
      if (s.dataset.title) return s.dataset.title;
      var h1 = Array.prototype.map.call(s.querySelectorAll('h1'), read).filter(Boolean).join(' ');
      var h = h1 ? null : s.querySelector('h2, h3');
      return h1 || (h && read(h)) || '';
    };
    Array.prototype.filter.call(slidesEl.children, function (s) { return s.tagName === 'SECTION'; })
      .forEach(function (s, i) {
        var t = title(s) || 'Trang ' + (i + 1);
        toc.add(new Option((i + 1) + '. ' + (t.length > 34 ? t.slice(0, 34) + '…' : t), String(i)));
      });
    toc.addEventListener('change', function () {
      Reveal.slide(Number(toc.value), 0, 0);
      toc.blur(); // trả tiêu điểm để phím mũi tên tiếp tục chuyển slide
    });
    if (window.Reveal) {
      var sync = function () { toc.value = String(Reveal.getIndices().h); };
      Reveal.on('ready', sync);
      Reveal.on('slidechanged', sync);
    }
    bar.appendChild(toc);
  }

  /* ── Trang chủ ── */
  if (!themeOnly) {
    var home = make('a', 'homeBtn', 'dl-btn');
    home.href = base + '#board';
    // Khi mở trực tiếp từ file cục bộ, đường dẫn thư mục hiện danh sách file nên cần ghi rõ index.html
    if (location.protocol === 'file:') home.href = base + 'index.html#board';
    face(home, ICON.home, 'Trang chủ', 'Trang chủ — Xem tất cả hội thảo');
    bar.appendChild(home);
  }

  /* ── Giao diện ── */
  if (window.VibeTheme) {
    var themeBtn = make('button', 'themeBtn', 'dl-btn');
    var paintTheme = function () {
      var light = VibeTheme.get() === 'light';
      face(themeBtn, light ? ICON.moon : ICON.sun, light ? 'Tối' : 'Sáng',
        (light ? 'Chuyển sang giao diện tối' : 'Chuyển sang giao diện sáng') + ' (T)');
    };
    themeBtn.addEventListener('click', function () { VibeTheme.toggle(); });
    window.addEventListener('vibe:theme', paintTheme);
    paintTheme();
    bar.appendChild(themeBtn);

    document.addEventListener('keydown', function (e) {
      if (e.code !== 'KeyT' || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.repeat || e.isComposing) return;
      if (e.defaultPrevented || e.target.closest('input, textarea, select, [contenteditable], [role="dialog"]')) return;
      VibeTheme.toggle();
    });
  }

  /* ── Toàn màn hình ── */
  if (slidesEl) {
    // Ẩn nút trên các trình duyệt không hỗ trợ toàn màn hình (như iOS Safari)
    if (!document.fullscreenEnabled) root.classList.add('no-fullscreen');
    var fs = make('button', 'fullscreenBtn', 'dl-btn');
    var paintFs = function () {
      var on = Boolean(document.fullscreenElement);
      face(fs, on ? ICON.shrink : ICON.expand, on ? 'Thoát' : 'Toàn màn hình', on ? 'Thoát toàn màn hình (Esc)' : 'Toàn màn hình (F)');
    };
    fs.addEventListener('click', function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else root.requestFullscreen();
    });
    document.addEventListener('fullscreenchange', paintFs);
    paintFs();
    bar.appendChild(fs);
  }

  if (slot) {
    bar.classList.add('in-flow');
    slot.appendChild(bar);
  } else {
    // Nếu có liên kết bỏ qua nội dung (skip-link), nó phải luôn là phần tử nhận tiêu điểm đầu tiên
    var skip = $('.skip-link');
    if (skip) skip.after(bar);
    else document.body.insertBefore(bar, document.body.firstChild);
  }

  // Chuyển đổi màu style="" và SVG đã phân tích cú pháp trước khi khung hình đầu tiên được vẽ
  if (window.VibeTheme) VibeTheme.refresh();
})();
