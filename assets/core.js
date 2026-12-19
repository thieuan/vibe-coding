/*
 * Chỉ xem trọng tâm — giải pháp cho vấn đề bộ slide quá dài khiến người đọc ngại xem.
 *
 * Không xóa slide. Chỉ cần gắn data-depth="extra" cho các slide phụ,
 * người tự đọc trên web sẽ mặc định thấy chế độ "Chỉ xem trọng tâm" và có thể bấm nút để mở toàn bộ.
 *
 * Đặt trong index.html của bộ slide sau reveal.js và trước Reveal.initialize() (tải đồng bộ):
 *   <link rel="stylesheet" href="../assets/core.css">
 *   <script src="../vendor/reveal/reveal.js"></script>
 *   <script src="../assets/core.js"></script>
 *
 * Quy tắc chọn chế độ:
 *   - Nếu có tham số ?full / ?core thì tuân theo tham số đó.
 *   - Khi thuyết trình trực tiếp (chạy qua server.js, ?present, in ấn) luôn dùng Chế độ đầy đủ —
 *     vì nếu số thứ tự slide giữa diễn giả và khán giả lệch nhau, tính năng theo dõi sẽ bị hỏng.
 *   - Các trường hợp khác (trang công khai · file://) mặc định là Chế độ trọng tâm và ghi nhớ lựa chọn của người dùng.
 */
(function () {
  var params = new URLSearchParams(location.search);
  var STATIC_HOSTS = /^vibe-coding\.thieuan\.com$|(^|\.)(github\.io|netlify\.app|vercel\.app|pages\.dev)$/i;
  var readerHost = location.protocol === 'file:' || STATIC_HOSTS.test(location.hostname);
  var KEY = 'vibe-depth';
  var JUMP = 'vibe-depth-jump';

  var slidesEl = document.querySelector('.reveal .slides');
  if (!slidesEl) return;
  var all = Array.prototype.slice.call(slidesEl.children).filter(function (el) {
    return el.tagName === 'SECTION';
  });
  all.forEach(function (s, i) { s.setAttribute('data-orig', String(i)); });
  var depth = function (s) { return s.getAttribute('data-depth'); };
  var extras = all.filter(function (s) { return depth(s) === 'extra'; });
  // data-depth="summary" — slide tóm tắt 3 phút (TL;DR). Chỉ hiện ở Chế độ trọng tâm cho người tự đọc,
  // và ẩn đi khi thuyết trình (Chế độ đầy đủ) để không làm gián đoạn mạch trình bày gốc.
  var summaries = all.filter(function (s) { return depth(s) === 'summary'; });
  if (!extras.length && !summaries.length) return;
  var fullCount = all.length - summaries.length;
  var coreCount = all.length - extras.length;

  var forced = params.has('present') || /print-pdf/i.test(location.search);
  var togglable = readerHost && !forced;
  var mode = 'full';
  if (params.has('core')) mode = 'core';
  else if (params.has('full') || !togglable) mode = 'full';
  else {
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (_) {}
    mode = saved === 'full' ? 'full' : 'core';
  }

  (mode === 'core' ? extras : summaries).forEach(function (s) { s.remove(); });
  var kept = Array.prototype.slice.call(slidesEl.children).filter(function (el) {
    return el.tagName === 'SECTION';
  });

  // Quay lại đúng slide đang xem trước khi chuyển chế độ — nếu slide đó không có ở Chế độ trọng tâm thì về slide trọng tâm gần nhất phía trước.
  var jump = null;
  try { jump = sessionStorage.getItem(JUMP); sessionStorage.removeItem(JUMP); } catch (_) {}
  if (jump !== null) {
    var want = Number(jump), idx = 0;
    kept.forEach(function (s, i) { if (Number(s.getAttribute('data-orig')) <= want) idx = i; });
    history.replaceState(null, '', location.pathname + location.search + '#/' + (idx + 1));
  }

  if (!togglable) return;

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'depth-toggle';
  btn.innerHTML = mode === 'core'
    ? '<span class="dt-dot"></span>Chỉ xem trọng tâm <b>' + coreCount + '</b> slide · <u>Xem toàn bộ ' + fullCount + ' slide</u>'
    : '<span class="dt-dot full"></span>Xem toàn bộ <b>' + fullCount + '</b> slide · <u>Chỉ xem trọng tâm ' + coreCount + ' slide</u>';
  btn.title = mode === 'core'
    ? 'Đã ẩn các slide lý thuyết nền, ví dụ và tham khảo. Nhấn để mở rộng toàn bộ.'
    : 'Nhấn để chỉ giữ lại các slide trọng tâm.';
  btn.addEventListener('click', function () {
    var cur = 0;
    try {
      var s = window.Reveal && Reveal.getCurrentSlide && Reveal.getCurrentSlide();
      if (s) cur = Number(s.getAttribute('data-orig')) || 0;
    } catch (_) {}
    try {
      localStorage.setItem(KEY, mode === 'core' ? 'full' : 'core');
      sessionStorage.setItem(JUMP, String(cur));
    } catch (_) {}
    var q = new URLSearchParams(location.search);
    q.delete('core'); q.delete('full');
    var qs = q.toString();
    location.href = location.pathname + (qs ? '?' + qs : '');
  });
  document.body.appendChild(btn);
})();

// Nút sao chép Prompt trên slide TL;DR (mỗi bộ slide cài đặt sao chép khác nhau nên gắn riêng tại đây)
(function () {
  document.querySelectorAll('.tldr-prompt').forEach(function (box) {
    var pre = box.querySelector('pre');
    if (!pre) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tldr-copy';
    b.textContent = 'Sao chép';
    b.addEventListener('click', function () {
      var text = pre.innerText.trim();
      var done = function () { b.textContent = 'Đã sao chép ✓'; setTimeout(function () { b.textContent = 'Sao chép'; }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { b.textContent = 'Nhấn Ctrl+C để sao chép'; });
      } else {
        var r = document.createRange(); r.selectNodeContents(pre);
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
        b.textContent = 'Nhấn Ctrl+C để sao chép';
      }
    });
    box.appendChild(b);
  });
})();
