/*
 * Logic trang chủ (index.html) — tách từ inline <script> để dễ đọc và dùng chung dữ liệu từ assets/decks.js.
 * Yêu cầu nạp sau: assets/decks.js và assets/deck.js.
 */

// Thống kê truy cập — nếu không có file hoặc đọc lỗi thì giữ nguyên trạng thái ẩn.
(function () {
  const box = document.getElementById('visit-stats');
  const md = (d) => { const [, m, day] = d.split('-').map(Number); return `${day}/${m}`; };
  fetch('assets/stats.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .then((s) => {
      if (!s || !s.visitors) return;
      const fmt = new Intl.NumberFormat('vi-VN');
      for (const k of ['visitors', 'returning', 'pageviews']) box.querySelector(`[data-k="${k}"]`).textContent = fmt.format(s[k] || 0);
      const y = (d) => d.slice(0, 4);
      box.querySelector('[data-k="range"]').textContent = y(s.from) === y(s.to)
        ? `${md(s.from)}–${md(s.to)}` : `${md(s.from)}/${y(s.from)}–${md(s.to)}/${y(s.to)}`;
      box.hidden = false;
    })
    .catch(() => {});
})();

(function () {
  // Cùng tiêu chí với assets/qa.js — đảo ngược cách chỉ kiểm tra dải IP riêng bằng cách
  // loại trừ các host tĩnh chắc chắn không có server. Giúp link Bảng điều khiển diễn giả hiện cả trên mạng nội bộ/tunnel.
  const STATIC_HOSTS = /^vibe-coding\.thieuan\.com$|(^|\.)(github\.io|netlify\.app|vercel\.app|pages\.dev)$/i;
  if (location.protocol === 'file:' || STATIC_HOSTS.test(location.hostname)) return;
  fetch('/qa/health', { signal: AbortSignal.timeout(1500) })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => { if (d && d.ok) document.getElementById('present-entry').hidden = false; })
    .catch(() => {});
})();

(function () {
  "use strict";

  // Hiệu ứng mặc định bật. Ngay cả khi mạng nội bộ/VDI ép prefers-reduced-motion,
  // hiệu ứng vẫn hiển thị và chỉ tắt khi người dùng tự bấm nút tắt ("off").
  // (Cùng logic với script khởi tạo trong head)
  var motionChoice = null;
  try { motionChoice = localStorage.getItem("vibe-motion"); } catch (_) {}
  var motionOn = motionChoice !== "off";
  var reduceMotion = !motionOn;
  var $ = function (s) { return document.querySelector(s); };
  var root = document.documentElement;

  /* ═══════════════════════════════════════════════════
     0. Thông báo Toast
  ═══════════════════════════════════════════════════ */
  var toastEl = $("#toast"), toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  }

  /* ═══════════════════════════════════════════════════
     1. Nền chòm sao hạt
        — dạt ra khi chuột lại gần, nối dây khi các hạt ở gần nhau
  ═══════════════════════════════════════════════════ */
  var canvas = $("#fx");
  var ctx = canvas.getContext("2d");
  var particles = [];
  var GLYPHS = ["{", "}", "<", ">", "/", ";", "λ", "∴", "0", "1", "*", "="];
  var mouse = { x: -9999, y: -9999 };
  var vibemode = false;
  var animateUntil = 0; // Chỉ chuyển động hạt trong lúc kích hoạt easter egg (pháo hoa · overload)
  var W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var target = Math.min(120, Math.floor((W * H) / 16000));
    while (particles.length < target) particles.push(makeParticle(true));
    particles.length = target;
  }

  function makeParticle(anywhere) {
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -10,
      vx: (Math.random() - .5) * .35,
      vy: (Math.random() - .5) * .35,
      r: Math.random() * 1.6 + .6,
      hue: Math.random() < .5 ? 255 : 168,          // Tông tím / xanh ngọc
      glyph: Math.random() < .05 ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : null,
      tw: Math.random() * Math.PI * 2               // Pha lấp lánh
    };
  }

  function stepParticles() {
    ctx.clearRect(0, 0, W, H);
    var linkDist = 110;
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      // Lực đẩy chuột — hạt quanh con trỏ nhẹ nhàng dạt sang bên
      var dx = p.x - mouse.x, dy = p.y - mouse.y;
      var d2 = dx * dx + dy * dy;
      if (d2 < 140 * 140 && d2 > 0.01) {
        var f = (vibemode ? 4.5 : 1.6) / Math.sqrt(d2);
        p.vx += dx * f * .02;
        p.vy += dy * f * .02;
      }
      p.vx *= .985; p.vy *= .985;                    // Ma sát giảm tốc
      p.vx += (Math.random() - .5) * .012;           // Chuyển động Brown nhẹ
      p.vy += (Math.random() - .5) * .012;
      p.x += p.vx; p.y += p.vy;
      if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
      p.tw += .03;

      var alpha = (.35 + Math.sin(p.tw) * .2) * (vibemode ? 1 : .45);
      var hue = vibemode ? (p.tw * 40) % 360 : p.hue;
      if (p.glyph) {
        ctx.font = "10px monospace";
        ctx.fillStyle = "hsla(" + hue + ",80%,72%," + (alpha * .9) + ")";
        ctx.fillText(p.glyph, p.x, p.y);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fillStyle = "hsla(" + hue + ",80%,70%," + alpha + ")";
        ctx.fill();
      }
      // Đường nối giữa các hạt gần nhau (chỉ kiểm tra i < j)
      for (var j = i + 1; j < particles.length; j++) {
        var q = particles[j];
        var lx = p.x - q.x, ly = p.y - q.y;
        if (Math.abs(lx) > linkDist || Math.abs(ly) > linkDist) continue;
        var ld = Math.sqrt(lx * lx + ly * ly);
        if (ld < linkDist) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = "hsla(" + hue + ",80%,70%," + ((1 - ld / linkDist) * .13) + ")";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
  }

  function burstParticles() {
    // VIBE OVERLOAD: bắn pháo hoa hạt từ giữa màn hình
    for (var i = 0; i < 40; i++) {
      var a = Math.random() * Math.PI * 2, s = Math.random() * 6 + 2;
      var p = makeParticle(true);
      p.x = W / 2; p.y = H / 2.5;
      p.vx = Math.cos(a) * s; p.vy = Math.sin(a) * s;
      particles.push(p);
    }
    animateUntil = Math.max(animateUntil, performance.now() + 4500);
    setTimeout(function () { resize(); }, 4000); // Khôi phục lại số lượng hạt ban đầu
  }

  window.addEventListener("mousemove", function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  window.addEventListener("mouseout", function () { mouse.x = -9999; mouse.y = -9999; });
  window.addEventListener("resize", resize);

  /* ═══════════════════════════════════════════════════
     2. Vòng lặp nền — bình thường chỉ vẽ 1 khung tĩnh, chỉ động khi kích hoạt easter egg
        (Trên màn hình đầu, chỉ cần mình Terminal chuyển động là đủ)
  ═══════════════════════════════════════════════════ */
  var wasAnimating = false;
  function loop(now) {
    var animating = !reduceMotion && now < animateUntil;
    if (!document.hidden && (animating || wasAnimating)) stepParticles();
    wasAnimating = animating;
    requestAnimationFrame(loop);
  }
  resize();
  stepParticles();
  window.addEventListener("resize", function () { if (!wasAnimating) stepParticles(); });
  requestAnimationFrame(loop);

  // Nút bật/tắt hiệu ứng (footer) — lưu lựa chọn và tải lại trang để áp dụng đồng bộ
  function toggleMotion() {
    try { localStorage.setItem("vibe-motion", motionOn ? "off" : "on"); } catch (_) {}
    location.reload();
  }
  (function () {
    var btn = $("#motion-toggle");
    if (!btn) return;
    btn.setAttribute("aria-pressed", motionOn ? "true" : "false");
    btn.textContent = motionOn ? "Tắt hiệu ứng" : "Bật hiệu ứng";
    btn.addEventListener("click", toggleMotion);
  })();

  /* ═══════════════════════════════════════════════════
     3. Mô phỏng gõ từng ký tự tiếng Việt trên Terminal
  ═══════════════════════════════════════════════════ */
  // → [{ s: chuỗi hiển thị trên màn hình, comp: ký tự cuối có đang tổ hợp không }]
  function imeFrames(text) {
    var out = "", frames = [];
    for (var i = 0; i < text.length; i++) {
      out += text.charAt(i);
      frames.push({ s: out, comp: false });
    }
    return frames;
  }

  // Tạm dừng khi tab bị ẩn — tiết kiệm pin
  function waitVisible() {
    return new Promise(function (res) {
      if (!document.hidden) return res();
      var h = function () {
        if (!document.hidden) { document.removeEventListener("visibilitychange", h); res(); }
      };
      document.addEventListener("visibilitychange", h);
    });
  }

  /* ═══════════════════════════════════════════════════
     4. Terminal Agent trực tiếp
        — Cảnh đầu là phiên dựng chính màn hình này (đồng bộ nhịp với mục 6. Cảnh dựng trang),
          sau đó tự động phát luân phiên các phiên Vibe Coding thực tế
  ═══════════════════════════════════════════════════ */
  var CANCEL = { cancelled: true };
  var Term = (function () {
    var box = $("#term"), body = $("#term-body"), stat = $("#term-status");
    var gen = 0, timers = [];
    var SPIN = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
    var STARS = ["✻", "✳", "✢", "·", "✢", "✳"];
    var VERBS = ["Vibing", "Pondering", "Brewing", "Noodling", "Cogitating"];
    var PROMPT = "Tạo trang hướng dẫn Vibe Coding";

    function status(s) { stat.textContent = s; }
    function scroll() { body.scrollTop = body.scrollHeight; }
    function line(cls, text) {
      var el = document.createElement("span");
      el.className = "t-line" + (cls ? " " + cls : "");
      if (text != null) el.textContent = text;
      body.appendChild(el);
      while (body.children.length > 120) body.removeChild(body.firstChild);
      scroll();
      return el;
    }

    // Khi thế hệ (gen) đổi, mọi bộ đếm đang chờ lập tức ngắt bằng CANCEL — bỏ qua có tác dụng ngay
    function sleep(ms, g) {
      return new Promise(function (res, rej) {
        if (g !== gen) return rej(CANCEL);
        var t = { rej: rej };
        t.id = setTimeout(function () {
          var k = timers.indexOf(t);
          if (k >= 0) timers.splice(k, 1);
          g !== gen ? rej(CANCEL) : res();
        }, ms);
        timers.push(t);
      });
    }
    function check(g) { if (g !== gen) throw CANCEL; }
    async function awake(g) { await waitVisible(); check(g); }
    function cancel() {
      gen++;
      timers.splice(0).forEach(function (t) { clearTimeout(t.id); t.rej(CANCEL); });
      return gen;
    }
    function reset() { var g = cancel(); body.textContent = ""; status("idle"); return g; }

    function welcome() {
      var w = document.createElement("span");
      w.className = "t-welcome";
      w.innerHTML = '<b>✻</b> Welcome to <b>Claude Code</b><span class="cwd">cwd: ~/vibe-coding</span>';
      body.appendChild(w);
    }
    // Khi gửi Prompt, hộp chào mừng gập lại để nhường chỗ cho nhật ký dựng trang
    function fold() {
      var w = body.querySelector(".t-welcome");
      if (!w) return;
      w.style.maxHeight = w.offsetHeight + "px";
      void w.offsetHeight;
      w.classList.add("folded");
      setTimeout(function () { if (w.parentNode) w.parentNode.removeChild(w); }, 450);
    }
    function prompt(text) {
      var el = line();
      el.innerHTML = '<span class="t-prompt">❯ </span><span class="t-cmd"></span>';
      el.lastChild.textContent = text;
      return el;
    }
    async function type(text, g, speed) {
      status("typing");
      var el = line();
      el.innerHTML = '<span class="t-prompt">❯ </span><span class="t-cmd"></span><span class="t-comp"></span><span class="t-cursor"></span>';
      var cmd = el.children[1], comp = el.children[2], frames = imeFrames(text);
      for (var i = 0; i < frames.length; i++) {
        await awake(g);
        var f = frames[i];
        cmd.textContent = f.comp ? f.s.slice(0, -1) : f.s;
        comp.textContent = f.comp ? f.s.slice(-1) : "";   // Gạch chân ký tự đang gõ nếu có tổ hợp
        scroll();
        var ms = speed * (.55 + Math.random() * .9);
        if (!f.comp && /[,.]$/.test(f.s)) ms += speed * 3;
        await sleep(ms, g);
      }
      await sleep(120, g);
      el.removeChild(el.lastChild);
      comp.textContent = "";
      cmd.textContent = text;
      return el;
    }
    function spinner(verb, g) {
      var el = line("t-spin"), k = 0, t0 = performance.now();
      function draw() {
        el.textContent = STARS[k++ % STARS.length] + " " + verb + "… (" + ((performance.now() - t0) / 1000).toFixed(1) + "s · esc to interrupt)";
      }
      draw();
      var iv = setInterval(function () { g === gen ? draw() : clearInterval(iv); }, 120);
      return function stop() { clearInterval(iv); if (el.parentNode) el.parentNode.removeChild(el); };
    }
    async function tool(label, g, work, fail) {
      status("working");
      var el = line("t-tool", "● " + label), f = 0;
      var iv = setInterval(function () { el.textContent = "● " + label + " " + SPIN[f++ % SPIN.length]; }, 90);
      try {
        if (typeof work === "function") await work(el); else await sleep(work || 700, g);
        check(g);
      } finally { clearInterval(iv); }
      el.textContent = "● " + label;
      if (fail) el.classList.add("t-err");
      return el;
    }
    function result(text, cls) { return line(cls || "t-dim", "  ⎿  " + text); }

    // Đưa ra giữa sân khấu (FLIP) — đo vị trí gốc rồi dịch tạm ra chính giữa khung hình
    function stage() {
      box.style.transition = "none";
      box.style.transform = "";
      var r = box.getBoundingClientRect(), hr = box.closest(".hero").getBoundingClientRect();
      var top = Math.max(hr.top, 0), bottom = Math.min(hr.bottom, window.innerHeight);
      var dx = document.documentElement.clientWidth / 2 - (r.left + r.width / 2);
      var dy = (top + bottom) / 2 - (r.top + r.height / 2);
      box.style.transform = "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px)";
      void box.offsetWidth;
      box.style.transition = "opacity .5s ease";
      box.classList.add("staged");
    }
    function dock(instant) {
      box.style.transition = instant ? "none" : "transform .66s var(--ease-io), opacity .5s ease";
      box.style.transform = "";
      box.classList.add("staged");
    }

    // Lần ghé lại · bỏ qua · tắt hiệu ứng: hiển thị trọn vẹn phiên dựng đã hoàn tất
    function buildTranscript(count) {
      prompt(PROMPT);
      line("t-tool", "● Write(index.html)");
      result(count ? '"Vibe Coding" — lắp ghép từ ' + count + " hạt" : '"Vibe Coding"');
      line("t-tool", "● Update(index.html)");
      result("+ Code để AI viết, hướng đi do mình chọn", "t-add");
      line("t-tool", "● Update(index.html)");
      result("+ Hai nút chính · lược bỏ phần thừa", "t-add");
      line("t-ok", "✓ Chính là trang bạn đang xem lúc này");
      status("done");
    }

    // Các bước: cmd (gõ lệnh) · think (spinner ✻) · tool (spinner ⠋ → kết quả ⎿) · line · pause
    var SCENARIOS = [
      [ // Workshop: Phân tích dữ liệu wafer
        { t: "cmd", text: "Phân loại mẫu lỗi trong wafer_map.csv và tạo báo cáo giúp tôi" },
        { t: "think", ms: 900 },
        { t: "tool", text: "Read(wafer_map.csv)", result: "25,000 dòng × 12 cột", ms: 700 },
        { t: "tool", text: "Write(classify.py)", result: "Đã viết 84 dòng", ms: 900 },
        { t: "tool", text: "Bash(python classify.py)", result: "KeyError: 'die_x'", ms: 800, fail: true },
        { t: "line", cls: "t-dim", text: "  Header thực tế là 'DieX' — khác spec nên tự động sửa lại" },
        { t: "tool", text: "Update(classify.py)", result: "+2 −2", ms: 600 },
        { t: "tool", text: "Bash(python classify.py)", result: "edge-ring 62% · scratch 21% · random 17%", ms: 1000 },
        { t: "tool", text: "Write(report.html)", result: "Gồm 3 biểu đồ", ms: 700 },
        { t: "line", cls: "t-ok", text: "✓ Việc từng mất 8 tiếng, xong trước khi cà phê kịp nguội" },
        { t: "pause", ms: 4200 }
      ],
      [ // Hội thảo trẻ em: Game con mèo
        { t: "cmd", text: "Làm giúp tôi game con mèo nhảy qua chướng ngại vật" },
        { t: "think", ms: 700 },
        { t: "line", cls: "t-dim", text: "  Xác nhận spec: Nhảy = phím Space · Mèo = 🐱 · 3 mạng" },
        { t: "tool", text: "Write(cat-jump.html)", result: "1 file duy nhất, 0 thư viện phụ thuộc", ms: 1000 },
        { t: "tool", text: "Bash(open cat-jump.html)", result: "Đã mở game", ms: 700 },
        { t: "line", cls: "t-warn", text: "  Báo cáo QA (8 tuổi): \"Con mèo chạy chậm quá\"" },
        { t: "tool", text: "Update(cat-jump.html)", result: "SPEED 5 → 9", ms: 600 },
        { t: "line", cls: "t-ok", text: "✓ Em nhỏ test đạt — phê duyệt phát hành" },
        { t: "pause", ms: 4200 }
      ],
      [ // Teaser hội thảo Context
        { t: "cmd", text: "Sửa cùng một lỗi suốt 3 tiếng mà AI cứ đi lạc hướng" },
        { t: "think", ms: 800 },
        { t: "line", cls: "t-dim", text: "  Chẩn đoán: Context đã đầy 94% — hội thoại đầu đang bị đẩy ra ngoài" },
        { t: "tool", text: "Write(PROGRESS.md)", result: "12 dòng tóm tắt kết luận đến hiện tại", ms: 900 },
        { t: "line", cls: "t-warn", text: "  Đơn thuốc: /clear → mở phiên mới chỉ mang theo PROGRESS.md" },
        { t: "tool", text: "Read(PROGRESS.md)", result: "Khởi động lại với Context sạch sẽ", ms: 800 },
        { t: "line", cls: "t-ok", text: "✓ Xử lý xong trong 12 phút — xem nguyên lý tại seminar context/" },
        { t: "pause", ms: 4200 }
      ]
    ];

    async function run(sc, g) {
      for (var i = 0; i < sc.length; i++) {
        var s = sc[i];
        await awake(g);
        if (s.t === "cmd") await type(s.text, g, 38);
        else if (s.t === "think") {
          status("thinking…");
          var stop = spinner(VERBS[(Math.random() * VERBS.length) | 0], g);
          try { await sleep(s.ms, g); } finally { stop(); }
        } else if (s.t === "tool") {
          await tool(s.text, g, s.ms, s.fail);
          if (s.result) result(s.result, s.fail ? "t-err" : "t-dim");
          await sleep(170, g);
        } else if (s.t === "line") {
          line(s.cls, s.text);
          await sleep(280 + Math.random() * 240, g);
        } else if (s.t === "pause") {
          status("idle");
          await sleep(s.ms, g);
        }
      }
    }
    async function loop(g, delay) {
      try {
        await sleep(delay || 0, g);
        for (var r = 0; ; r++) { line(); await run(SCENARIOS[r % SCENARIOS.length], g); }
      } catch (e) { if (e !== CANCEL) throw e; }
    }

    return {
      PROMPT: PROMPT, status: status, line: line, result: result, sleep: sleep, check: check,
      cancel: cancel, reset: reset, welcome: welcome, fold: fold, type: type, spinner: spinner, tool: tool,
      stage: stage, dock: dock, buildTranscript: buildTranscript, loop: loop
    };
  })();

  /* ═══════════════════════════════════════════════════
     5. Hạt tiêu đề
        flight — tuôn ra từ dòng Write của Terminal rồi bay vào vị trí chữ tiêu đề
        lens   — sau đó chỉ bung hạt tại nơi con trỏ chạm vào rồi đàn hồi về chỗ cũ
        Bình thường (idle) xóa và ẩn canvas: tiêu đề hiển thị luôn là chữ DOM thật
  ═══════════════════════════════════════════════════ */
  var FX = (function () {
    var hero = $(".hero"), cv = $("#title-fx"), title = $("#t-main"), glow = $(".t-glow");
    var ctx = !reduceMotion && cv && cv.getContext ? cv.getContext("2d") : null;
    if (!ctx || !title) return null;

    // Điều chỉnh số lượng hạt theo cấu hình máy — máy yếu/VDI ít hạt hơn, nếu vẫn chậm thì chỉ vẽ một nửa khi đang bay
    var weak = (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 2;
    var touch = window.matchMedia("(hover: none)").matches;
    var TARGET = weak ? 2400 : touch ? 4200 : 7800;
    var MAX_DPR = weak ? 1 : 2;
    var SHADE = ["#FFFFFF", "#F0EDFF", "#E0DAFF", "#D2C9FF"];   // Chia dải màu dọc của tiêu đề thành 4 bậc

    var W = 0, H = 0, N = 0, step = 3, dot = 2, RAD = 110, spread = 1;
    var HX, HY, X, Y, VX, VY, SX, SY, AX, AY, BX, BY, DL, DU, PH, OX, OY, KIND, SH, GL;
    // Cứ 50 hạt có 1 hạt là ký tự code — tạo cảm giác { } < / ; hòa trong dòng ánh sáng
    var CODE = "{}<>/;=()[]01λ*#", sprites = null, spriteDpr = 0;
    // Vẽ sẵn mỗi ký tự lên canvas nhỏ một lần rồi đóng dấu bằng drawImage — [màu][ký tự]: tím · xanh ngọc · trắng
    function makeSprites(dpr) {
      var mono = getComputedStyle(document.documentElement).getPropertyValue("--mono").trim() || "monospace";
      return ["#B9A8FF", "#7FF3E1", "#FFFFFF"].map(function (color) {
        return CODE.split("").map(function (ch) {
          var c = document.createElement("canvas"), g = c.getContext("2d");
          c.width = 12 * dpr; c.height = 16 * dpr;
          g.scale(dpr, dpr);
          g.font = "600 12px " + mono;
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillStyle = color;
          g.fillText(ch, 6, 8.5);
          return c;
        });
      });
    }
    var box = { x: 0, y: 0, w: 1, h: 1 }, tb = { x: 0, y: 0, w: 1, h: 1 };
    var mode = "idle", raf = 0, settle = null, dirty = false;
    var perf = window.__fxPerf = { n: 0, flightFrames: 0, flightAvg: 0, flightWorst: 0, thin: 1, lensFrames: 0, lensAvg: 0 };

    // Vẽ lại tiêu đề lên canvas ẩn đúng vị trí DOM, sau đó đặt hạt tại mọi điểm có nét chữ
    function layout() {
      var hr = hero.getBoundingClientRect();
      W = hero.clientWidth; H = hero.clientHeight;
      spread = Math.min(1, W / 1100);
      var dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + "px"; cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var cs = getComputedStyle(title);
      var font = cs.fontStyle + " " + cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
      var tr = title.getBoundingClientRect();
      tb = { x: tr.left - hr.left, y: tr.top - hr.top, w: tr.width, h: tr.height };
      RAD = Math.max(60, Math.min(140, parseFloat(cs.fontSize) * .5));

      // Đọc tọa độ x (phản ánh kerning & xuống dòng) và đường baseline của từng ký tự từ DOM
      var glyphs = [], x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      Array.prototype.forEach.call(title.querySelectorAll(".w"), function (w) {
        var base = w.querySelector(".bl").getBoundingClientRect().top - hr.top, tn = w.firstChild;
        for (var i = 0; i < tn.length; i++) {
          var rg = document.createRange();
          rg.setStart(tn, i); rg.setEnd(tn, i + 1);
          var r = rg.getBoundingClientRect();
          glyphs.push({ ch: tn.data.charAt(i), x: r.left - hr.left, y: base });
          x0 = Math.min(x0, r.left - hr.left); x1 = Math.max(x1, r.right - hr.left);
          y0 = Math.min(y0, r.top - hr.top); y1 = Math.max(y1, r.bottom - hr.top);
        }
      });
      var pad = 8;
      box = { x: Math.floor(x0) - pad, y: Math.floor(y0) - pad, w: Math.ceil(x1 - x0) + pad * 2, h: Math.ceil(y1 - y0) + pad * 2 };
      var off = document.createElement("canvas");
      off.width = box.w; off.height = box.h;
      var o = off.getContext("2d", { willReadFrequently: true });
      o.font = font;
      o.textBaseline = "alphabetic";
      o.fillStyle = "#fff";
      glyphs.forEach(function (g) { o.fillText(g.ch, g.x - box.x, g.y - box.y); });
      var img = o.getImageData(0, 0, box.w, box.h).data, ink = 0;
      for (var k = 3; k < img.length; k += 4) if (img[k] > 127) ink++;

      // Lưới lục giác so le — mịn và đều hơn lưới ô vuông
      step = Math.max(1.4, Math.sqrt(ink / (TARGET * .866)));
      var pts = [], rowH = step * .866;
      for (var y = rowH / 2, row = 0; y < box.h; y += rowH, row++) {
        for (var x = (row & 1) ? step : step / 2; x < box.w; x += step) {
          var jx = x + (Math.random() - .5) * step * .3, jy = y + (Math.random() - .5) * step * .3;
          var ix = Math.max(0, Math.min(box.w - 1, jx | 0)), iy = Math.max(0, Math.min(box.h - 1, jy | 0));
          if (img[(iy * box.w + ix) * 4 + 3] > 127) pts.push(box.x + jx, box.y + jy);
        }
      }
      N = pts.length >> 1;
      dot = Math.max(1.1, step * .62);
      var F = function () { return new Float32Array(N); };
      HX = F(); HY = F(); X = F(); Y = F(); VX = F(); VY = F(); SX = F(); SY = F();
      AX = F(); AY = F(); BX = F(); BY = F(); DL = F(); DU = F(); PH = F(); OX = F(); OY = F();
      KIND = new Uint8Array(N); SH = new Uint8Array(N); GL = new Uint8Array(N);
      var cx = box.x + box.w / 2, rise = Math.min(1, H / 800);
      for (var i = 0; i < N; i++) {
        HX[i] = X[i] = pts[i * 2];
        HY[i] = Y[i] = pts[i * 2 + 1];
        KIND[i] = Math.random() < .5 ? 0 : 1;
        SH[i] = Math.max(0, Math.min(3, Math.floor(((HY[i] - tb.y) / tb.h - .3) / .7 * 4)));
        PH[i] = Math.random() * 6.2832;
        GL[i] = Math.random() < .02 ? 1 + ((Math.random() * CODE.length) | 0) : 0;
        // Hướng tản ra khi cuộn trang — bay lên trên và tỏa nhẹ ra hai bên
        OX[i] = ((Math.random() - .5) * 200 + (HX[i] - cx) * .2) * spread;
        OY[i] = -(70 + Math.random() * 300) * rise;
      }
      if (spriteDpr !== dpr) { sprites = makeSprites(dpr); spriteDpr = dpr; }
      perf.n = N;
      dirty = false;
      return N;
    }

    function home() { for (var i = 0; i < N; i++) { X[i] = HX[i]; Y[i] = HY[i]; VX[i] = VY[i] = 0; } }
    function show() { cv.style.transition = "none"; cv.style.opacity = "1"; cv.style.visibility = "visible"; }
    function hide() { ctx.clearRect(0, 0, W, H); cv.style.visibility = "hidden"; }

    // Một khung tiêu đề bằng điểm hạt — khung cuối của cảnh dựng (sẽ hòa tan nhường chỗ cho chữ DOM thật)
    function drawDots() {
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);
      for (var s = 0; s < 4; s++) {
        ctx.fillStyle = SHADE[s];
        for (var i = 0; i < N; i++) if (SH[i] === s) ctx.fillRect(HX[i] - dot / 2, HY[i] - dot / 2, dot, dot);
      }
    }

    function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function fly(t, kind, thin, ex, ey) {
      for (var i = 0; i < N; i += thin) {
        if (KIND[i] !== kind) continue;
        var p = (t - DL[i]) / DU[i];
        if (p <= 0 || p >= 1) continue;
        if (SX[i] !== SX[i]) {                               // Vừa xuất phát: lấy đúng vị trí Terminal tại thời điểm đó
          SX[i] = ex + (Math.random() - .5) * 24;
          SY[i] = ey + (Math.random() - .5) * 8;
          AX[i] = Math.max(8, SX[i] - (30 + Math.random() * 190) * spread);   // Vọt lên cao rồi uốn vòng
          AY[i] = SY[i] - 150 - Math.random() * 230;
        }
        var e = ease(p), m = 1 - e, a = m * m * m, b = 3 * m * m * e, c = 3 * m * e * e, d = e * e * e;
        var w = Math.sin(p * 3.1416) * Math.sin(p * 9 + PH[i]) * 12;   // Tạo độ gợn nhẹ cho dòng hạt
        var x = a * SX[i] + b * AX[i] + c * BX[i] + d * HX[i] + w * .7, y = a * SY[i] + b * AY[i] + c * BY[i] + d * HY[i] + w;
        if (GL[i] && sprites) ctx.drawImage(sprites[kind][GL[i] - 1], x - 6, y - 8, 12, 16);
        else ctx.fillRect(x - .8, y - .8, 1.6, 1.6);
      }
    }
    function land(t) {
      var n = 0, big = dot * 1.7;
      for (var i = 0; i < N; i++) {
        var age = t - DL[i] - DU[i];
        if (age < 0) continue;
        n++;
        var s = age < .14 ? big - (big - dot) * age / .14 : dot;   // Khoảnh khắc đáp xuống — nở nhẹ rồi gọn lại
        ctx.fillRect(HX[i] - s / 2, HY[i] - s / 2, s, s);
      }
      return n;
    }

    // src(): tọa độ màn hình nơi hạt tuôn ra — bám theo dòng ● Write của Terminal đang trượt về vị trí
    function flight(src) {
      stop();
      return new Promise(function (resolve) {
        if (!N) return resolve();
        var end = 0, fire = 0;
        for (var i = 0; i < N; i++) {
          var u = (HX[i] - box.x) / box.w;               // Lần lượt từ chữ bên trái sang — như đầu in quét qua
          DL[i] = u * .42 + Math.random() * .1;
          DU[i] = .5 + Math.random() * .22;
          SX[i] = NaN;                                   // Điểm xuất phát được xác định đúng lúc hạt rời đi
          BX[i] = HX[i] + (Math.random() - .35) * 150 * spread;   // Vòng từ dưới lên đáp vào vị trí
          BY[i] = HY[i] + 70 + Math.random() * 170;
          end = Math.max(end, DL[i] + DU[i]);
          fire = Math.max(fire, DL[i]);
        }
        mode = "flight";
        show();
        ctx.clearRect(0, 0, W, H);
        var t0 = performance.now(), prev = t0, fc = 0, ema = 16, thin = 1;
        settle = function () {
          cancelAnimationFrame(raf); raf = 0; settle = null;
          home(); drawDots();
          mode = "idle";
          resolve();
        };
        function frame(now) {
          raf = 0;
          var dt = now - prev, t = (now - t0) / 1000;
          prev = now;
          fc++;
          perf.flightFrames++;
          perf.flightAvg += (dt - perf.flightAvg) / perf.flightFrames;
          if (fc > 2) perf.flightWorst = Math.max(perf.flightWorst, dt);
          ema = ema * .8 + dt * .2;
          if (fc > 6 && ema > 27) thin = perf.thin = 2;             // Máy chậm: chỉ vẽ nửa số hạt cho phần bay còn lại
          // Vệt dư ảnh — chỉ xóa mờ khung cũ để tạo vệt sáng kéo dài
          ctx.globalCompositeOperation = "destination-out";
          ctx.fillStyle = "rgba(0,0,0,.26)";
          ctx.fillRect(0, 0, W, H);
          ctx.globalCompositeOperation = "lighter";
          var hr = hero.getBoundingClientRect(), at = src(), ex = at.x - hr.left, ey = at.y - hr.top;
          if (t < fire + .1) {                            // Điểm phát — phát sáng trong lúc hạt tuôn ra
            var k = Math.min(1, t / .08) * Math.min(1, (fire + .1 - t) / .2);
            var gr = ctx.createRadialGradient(ex, ey, 0, ex, ey, 26);
            gr.addColorStop(0, "rgba(225,215,255," + (.5 * k).toFixed(3) + ")");
            gr.addColorStop(1, "rgba(155,130,255,0)");
            ctx.fillStyle = gr;
            ctx.fillRect(ex - 26, ey - 26, 52, 52);
          }
          ctx.fillStyle = "rgba(155,130,255,.9)"; fly(t, 0, thin, ex, ey);
          ctx.fillStyle = "rgba(43,234,208,.85)"; fly(t, 1, thin, ex, ey);
          ctx.fillStyle = "rgba(255,255,255,.95)";
          var arrived = land(t);
          ctx.globalCompositeOperation = "source-over";
          if (glow) glow.style.opacity = (.1 + .9 * arrived / N).toFixed(3);
          if (t > end + .05) { settle(); return; }
          raf = requestAnimationFrame(frame);
        }
        raf = requestAnimationFrame(frame);
      });
    }

    // Kết thúc dựng trang: lớp hạt mờ đi để lại chữ DOM thật
    function fadeOut() {
      cv.style.transition = "opacity .55s ease";
      cv.style.opacity = "0";
      setTimeout(function () { if (mode === "idle") { hide(); if (dirty) layout(); } }, 600);
      if (glow) { glow.style.transition = "opacity 1.8s ease"; glow.style.opacity = ".5"; }   // Trở về trạng thái nghỉ giống CSS mặc định
    }

    // Dừng mọi trạng thái và đưa về vị trí chuẩn — dùng khi bỏ qua hoặc dựng lại
    function stop() {
      if (settle) settle();
      cancelAnimationFrame(raf); raf = 0;
      mode = "idle";
      if (N) home();
      hide();
      lensR = burstR = lensT = 0;
      live = false;
      sp = 0;
      title.style.opacity = "";
      title.classList.remove("lens");
      if (glow) { glow.style.transition = ""; glow.style.opacity = ""; }
      if (dirty && N) layout();
    }

    /* ── Thấu kính: ẩn chữ quanh con trỏ (mặt nạ .t-main.lens) và lấp đầy bằng hạt ── */
    var mx = -1e4, my = -1e4, lensR = 0, lensT = 0, burstR = 0, armed = false, live = false, rainbowUntil = 0;
    var sp = 0;                       // Tiến độ cuộn — 0: tại chỗ, 1: tan biến hoàn toàn
    var vis = [], vA = [];
    function sstep(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }

    function enableLens() {
      if (!N) return;
      live = true;
      if (!armed) {
        armed = true;
        hero.addEventListener("pointermove", onMove, { passive: true });
        hero.addEventListener("pointerleave", function () { lensT = 0; if (live && lensR > .5) wake(); });
        hero.addEventListener("pointerdown", onDown);
        window.addEventListener("scroll", onScroll, { passive: true });
      }
      onScroll();
    }
    // Càng cuộn khỏi Hero, tiêu đề càng bung thành hạt bay lên; cuộn lại thì tụ về
    function onScroll() {
      if (!live) return;
      var hr = hero.getBoundingClientRect();
      var p = Math.max(0, Math.min(1, -hr.top / Math.max(240, hr.height * .55)));
      if (Math.abs(p - sp) < .001 && (p > 0 || sp === 0)) return;
      sp = p;
      if (p > 0) lensT = 0;
      wake();
    }
    function onMove(e) {
      if (!live || (e.pointerType && e.pointerType !== "mouse")) return;
      var hr = hero.getBoundingClientRect(), m = RAD * .5;
      mx = e.clientX - hr.left; my = e.clientY - hr.top;
      lensT = sp < .001 && mx > box.x - m && mx < box.x + box.w + m && my > box.y - m && my < box.y + box.h + m ? RAD : 0;
      if (lensT || lensR > .5) wake();
    }
    function onDown(e) {
      if (!live) return;
      var hr = hero.getBoundingClientRect(), x = e.clientX - hr.left, y = e.clientY - hr.top;
      if (x > box.x && x < box.x + box.w && y > box.y && y < box.y + box.h) burst(x, y, 1);
    }
    // Click/chạm: hạt bung nổ tại điểm chạm rồi tụ lại
    function burst(x, y, power, rainbow) {
      if (!N || !live || mode === "flight") return;
      mx = x; my = y;
      var RR = RAD * 2.4;
      for (var i = 0; i < N; i++) {
        var dx = X[i] - x, dy = Y[i] - y, d = Math.sqrt(dx * dx + dy * dy) + .01;
        if (d < RR) {
          var f = (1 - d / RR) * 10 * (power || 1) * (.6 + Math.random() * .8);
          VX[i] += dx / d * f;
          VY[i] += dy / d * f;
        }
      }
      burstR = Math.max(burstR, RR * .8);
      if (rainbow) rainbowUntil = performance.now() + 2600;
      wake();
    }
    function wake() {
      if (mode === "flight" || raf || !N) return;
      mode = "lens";
      title.classList.add("lens");
      show();
      raf = requestAnimationFrame(tick);
    }
    function tick(now) {
      raf = 0;
      var c0 = performance.now(), scatter = sp > .001;
      title.style.opacity = scatter ? (1 - sstep(0, .2, sp)).toFixed(3) : "";
      lensR += (lensT - lensR) * .14;
      burstR = burstR > .5 ? burstR * .955 : 0;
      var R = Math.max(lensR, burstR), inner = R * .35, span = Math.max(1, R * .65);
      title.style.setProperty("--mx", (mx - tb.x).toFixed(1) + "px");
      title.style.setProperty("--my", (my - tb.y).toFixed(1) + "px");
      title.style.setProperty("--lr", R.toFixed(1) + "px");

      var reach = RAD * 1.15, reach2 = reach * reach, push = 2.3 * lensR / RAD, moving = 0;
      vis.length = 0; vA.length = 0;
      for (var i = 0; i < N; i++) {
        var x = X[i], y = Y[i], vx = VX[i], vy = VY[i], dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy;
        if (push > .02 && d2 < reach2 && d2 > .01) {          // Đẩy ra kèm xoáy nhẹ
          var d = Math.sqrt(d2), f = 1 - d / reach;
          f = f * f * push / d;
          vx += (dx - dy * .55) * f;
          vy += (dy + dx * .55) * f;
        }
        var ox = x - HX[i], oy = y - HY[i];
        if (ox || oy || vx || vy) {                             // Đàn hồi về vị trí gốc như lò xo
          vx = (vx - ox * .055) * .86;
          vy = (vy - oy * .055) * .86;
          x += vx; y += vy;
          if (Math.abs(x - HX[i]) + Math.abs(y - HY[i]) < .06 && Math.abs(vx) + Math.abs(vy) < .03) { x = HX[i]; y = HY[i]; vx = vy = 0; }
          else moving++;
          X[i] = x; Y[i] = y; VX[i] = vx; VY[i] = vy;
        }
        // Điều kiện hiển thị: nằm trong vùng chữ bị che hoặc hạt đang lệch khỏi vị trí gốc
        var a = (Math.abs(x - HX[i]) + Math.abs(y - HY[i])) * .09;
        var hx = HX[i] - mx, hy = HY[i] - my;
        if (R > .5 && hx < R && hx > -R && hy < R && hy > -R) {
          a += 1 - Math.min(1, Math.max(0, (Math.sqrt(hx * hx + hy * hy) - inner) / span));
        }
        if (a > .04) { vis.push(i); vA.push(a > 1 ? 3 : (a * 4) | 0); }
      }

      ctx.clearRect(0, 0, W, H);
      var rainbow = now < rainbowUntil;
      if (scatter) {                                             // Khi cuộn: toàn bộ chữ tan thành hạt bay lên
        var e = sp * sp * (3 - 2 * sp), ga = sstep(0, .08, sp) * (1 - sstep(.45, 1, sp));
        ctx.globalAlpha = ga;
        for (var s2 = 0; ga > .01 && s2 < 4; s2++) {
          ctx.fillStyle = SHADE[s2];
          for (var n = 0; n < N; n++) {
            if (SH[n] !== s2) continue;
            var px = X[n] + OX[n] * e, py = Y[n] + OY[n] * e;
            if (GL[n] && sprites && e > .08) ctx.drawImage(sprites[2][GL[n] - 1], px - 6, py - 8, 12, 16);
            else ctx.fillRect(px - dot / 2, py - dot / 2, dot, dot);
          }
        }
        vis.length = 0;
      }
      for (var q = 0; q < 4; q++) {                              // Gom vẽ theo 4 mức alpha × 4 mức sáng tối
        ctx.globalAlpha = (q + 1) / 4;
        for (var s = 0; s < 4; s++) {
          ctx.fillStyle = rainbow ? "hsl(" + ((now / 5 + s * 90) % 360).toFixed(0) + ",95%,70%)" : SHADE[s];
          for (var j = 0; j < vis.length; j++) {
            var k = vis[j];
            if (vA[j] !== q || SH[k] !== s) continue;
            if (GL[k] && sprites && !rainbow && Math.abs(X[k] - HX[k]) + Math.abs(Y[k] - HY[k]) > 6) ctx.drawImage(sprites[2][GL[k] - 1], X[k] - 6, Y[k] - 8, 12, 16);
            else ctx.fillRect(X[k] - dot / 2, Y[k] - dot / 2, dot, dot);
          }
        }
      }
      ctx.globalAlpha = 1;
      perf.lensFrames++;
      perf.lensAvg += (performance.now() - c0 - perf.lensAvg) / perf.lensFrames;

      if (R < .5 && !lensT && !moving && (!scatter || sp >= 1)) { // Khi mọi hạt đã về chỗ cũ thì nghỉ — bình thường 0 khung hình
        mode = "idle";
        hide();
        title.classList.remove("lens");
        if (dirty) layout();
        return;
      }
      raf = requestAnimationFrame(tick);
    }

    var rt = 0;
    window.addEventListener("resize", function () {
      dirty = true;
      clearTimeout(rt);
      rt = setTimeout(function () { if (mode === "idle" && N) layout(); }, 200);
    });

    return {
      layout: layout, flight: flight, fadeOut: fadeOut, stop: stop, enableLens: enableLens, burst: burst,
      count: function () { return N; },
      center: function () { return { x: box.x + box.w / 2, y: box.y + box.h / 2 }; }
    };
  })();

  /* ═══════════════════════════════════════════════════
     6. Cảnh dựng trang — lệnh gọi công cụ trên Terminal và giao diện được dựng đồng nhịp thực sự
        Chỉ chạy ở lần đầu ghé thăm (1 lần/phiên) · ?intro · nút "↻ Dựng lại".
        Nhấn phím, click hoặc cuộn chuột bất kỳ lúc nào sẽ nhảy thẳng sang trạng thái hoàn chỉnh.
  ═══════════════════════════════════════════════════ */
  /* Gợi ý cuộn xuống — hiện khi intro kết thúc, ẩn vĩnh viễn sau khi người dùng cuộn */
  var Cue = (function () {
    var el = $("#scroll-cue"), done = false, t = 0;
    function past() { return window.scrollY > 40; }
    function onScroll() { if (past()) { done = true; hide(); window.removeEventListener("scroll", onScroll); } }
    function hide() { clearTimeout(t); if (el) el.classList.remove("show"); }
    function show(delay) {
      if (!el || done) return;
      clearTimeout(t);
      t = setTimeout(function () { if (!done && !past()) el.classList.add("show"); }, delay || 0);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    if (el) el.addEventListener("click", function () { done = true; hide(); });
    return { show: show, hide: hide };
  })();

  var Intro = (function () {
    var title = $("#t-main"), rcText = $("#rc-text"), rebuildBtn = $("#rebuild");
    var builds = [].slice.call(document.querySelectorAll(".hero [data-build]"));
    var playing = false, playId = 0, count = 0;

    function fontsReady() {
      if (!document.fonts || !document.fonts.load) return Promise.resolve();
      var loads = Promise.all([
        document.fonts.load('900 100px "Be Vietnam Pro"', "Vibe Coding"),
        document.fonts.load('400 14px "JetBrains Mono"'),
        document.fonts.load('600 14px "JetBrains Mono"')
      ]);
      return Promise.race([loads, new Promise(function (r) { setTimeout(r, 1500); })]).catch(function () {});
    }
    function build(sel) {
      [].forEach.call(document.querySelectorAll(".hero " + sel), function (el) { el.classList.add("built"); });
    }
    function fmt(n) { return Number(n).toLocaleString("vi-VN"); }
    function receipt(secs) {
      rcText.innerHTML = "";
      rcText.appendChild(document.createTextNode((secs ? secs + " giây · " + fmt(count) + " hạt · " : "") + "1 file HTML · 0 framework"));
      var tail = document.createElement("span");
      tail.className = "rc-long";
      tail.textContent = " · 0 bước build";
      rcText.appendChild(tail);
      rebuildBtn.textContent = secs ? "↻ Dựng lại" : "▶ Xem cảnh dựng trang";
    }

    var SKIP = ["keydown", "pointerdown", "wheel", "touchstart"];
    function onSkip(e) {
      if (e.type === "keydown" && /^(Shift|Control|Alt|Meta|CapsLock)$/.test(e.key)) return;
      arm(false);
      Term.cancel();     // Ngắt mọi bộ đếm đang chờ → khối catch của play() sẽ hoàn tất về trạng thái cuối
      if (FX) FX.stop();
    }
    function arm(on) {
      SKIP.forEach(function (ev) {
        (on ? window.addEventListener : window.removeEventListener).call(window, ev, onSkip, { capture: true, passive: true });
      });
    }

    async function play() {
      if (playing) return;
      playing = true;
      var id = ++playId;
      Cue.hide();
      try { sessionStorage.setItem("vibe-intro-seen", "1"); } catch (_) {}
      root.classList.add("intro");
      builds.forEach(function (el) { el.classList.remove("built"); });
      title.classList.remove("on", "sheen");
      if (FX) FX.stop();
      var g = Term.reset();
      arm(true);
      try {
        await fontsReady();
        Term.check(g);
        count = FX ? FX.layout() : 0;
        Term.welcome();
        Term.stage();
        await Term.sleep(220, g);
        var t0 = performance.now();
        await Term.type(Term.PROMPT, g, 28);
        await Term.sleep(90, g);
        Term.fold();                                    // Enter — hộp chào mừng gập lại và AI bắt đầu suy nghĩ
        Term.status("thinking…");
        var stopSpin = Term.spinner("Vibing", g);
        try { await Term.sleep(340, g); } finally { stopSpin(); }
        // Khi gọi Write, Terminal trượt về chỗ cũ đồng thời hạt tuôn ra tạo thành tiêu đề
        await Term.tool("Write(index.html)", g, function (el) {
          Term.dock();
          if (!FX) return Term.sleep(900, g);
          return FX.flight(function () {
            var r = el.getBoundingClientRect();
            return { x: r.left + 6, y: r.top + r.height / 2 };
          });
        });
        title.classList.add("on", "sheen");
        if (FX) FX.fadeOut();
        Term.result('"Vibe Coding" — lắp ghép từ ' + fmt(count) + " hạt");
        await Term.sleep(140, g);
        await Term.tool("Update(index.html)", g, function () { build(".t-sub"); return Term.sleep(440, g); });
        Term.result("+ Code để AI viết, hướng đi do mình chọn", "t-add");
        await Term.tool("Update(index.html)", g, function () {
          build(".eyebrow"); build(".lede"); build(".cta-row");
          return Term.sleep(380, g);
        });
        Term.result("+ Hai nút chính · lược bỏ phần thừa", "t-add");
        var secs = ((performance.now() - t0) / 1000).toFixed(1);
        Term.line("t-ok", "✓ " + secs + "s — Chính là trang bạn đang xem lúc này");
        Term.status("done");
        receipt(secs);
        build(".hero-receipt");
        Cue.show(1400);
        arm(false);
        playing = false;
        setTimeout(function () { if (id === playId) root.classList.remove("intro"); }, 1000);
        if (FX) FX.enableLens();
        Term.loop(g, 5200);
      } catch (e) {
        if (e !== CANCEL) { try { console.error(e); } catch (_) {} }
        if (id === playId) finish();
      }
    }

    // Chuyển ngay sang trạng thái hoàn chỉnh — dùng chung cho bỏ qua · ghé lại · lỗi
    function finish() {
      arm(false);
      playing = false;
      playId++;
      if (FX) FX.stop();
      Term.dock(true);
      var g = Term.reset();
      Term.buildTranscript(count ? fmt(count) : "");
      builds.forEach(function (el) { el.classList.add("built"); });
      title.classList.add("on");
      root.classList.remove("intro");
      receipt(null);
      Cue.show(900);
      if (FX) FX.enableLens();
      Term.loop(g, 4200);
    }

    function replay() {
      if (playing) return;
      if (window.scrollY > 4) {
        window.scrollTo({ top: 0, behavior: "smooth" });
        setTimeout(play, 650);
      } else play();
    }

    function init() {
      root.classList.add("fx-ready");
      receipt(null);
      if (reduceMotion) {            // Người dùng đã tắt hiệu ứng: hiển thị khung tĩnh phiên đã hoàn tất
        root.classList.remove("intro");
        rebuildBtn.hidden = true;
        Term.buildTranscript("");
        Cue.show(600);
        return;
      }
      rebuildBtn.addEventListener("click", replay);
      var want = root.classList.contains("intro") && window.scrollY < 40;
      if (want) { waitVisible().then(play); return; }
      root.classList.remove("intro");
      fontsReady().then(function () {
        count = FX ? FX.layout() : 0;
        finish();
      });
    }

    return { init: init, replay: replay };
  })();
  Intro.init();

  // Trên Mac hiển thị phím tắt là ⌘
  if (/Mac|iPhone|iPad|iPod/.test(navigator.platform || "")) { var km = $("#kbd-mod"); if (km) km.textContent = "⌘"; }

  /* ═══════════════════════════════════════════════════
     7. Command Palette (Ctrl/⌘+K, /) — sinh danh sách deck từ assets/decks.js
  ═══════════════════════════════════════════════════ */
  var DECK_COMMANDS = (window.SEMINAR_DECKS || []).map(function (d) {
    var lvTag = d.level === "extra" ? "Ngoại truyện" : "Lv " + d.level;
    return {
      ico: d.emoji,
      label: d.title,
      meta: lvTag + " · decks/" + d.id + "/",
      run: function () { location.href = "decks/" + d.id + "/"; }
    };
  });
  var COMMANDS = DECK_COMMANDS.concat([
    { ico: "⭐", label: "Mở kho GitHub", meta: "external", run: function () { window.open("https://github.com/geniuskey/vibe-coding", "_blank", "noopener"); } },
    { ico: "↻", label: "Xem lại cảnh dựng trang", meta: "?intro", run: function () { Intro.replay(); } },
    { ico: "🌗", label: "Đổi giao diện Sáng / Tối", meta: "T", run: function () { VibeTheme.toggle(); } },
    { ico: "🎞️", label: motionOn ? "Tắt hiệu ứng" : "Bật hiệu ứng", meta: "motion", run: function () { toggleMotion(); } },
    { ico: "🌈", label: "vibe --overload", meta: "easter egg", run: function () { enterVibemode(); } },
    { ico: "✨", label: "particles --burst", meta: "easter egg", run: function () { burstParticles(); toast("✨ particle burst"); } },
    { ico: "🥪", label: "sudo make me a sandwich", meta: "xkcd 149", run: function () { toast("🥪 Okay. (đã xác nhận quyền root)"); } }
  ]);

  var paletteEl = $("#palette"), palInput = $("#pal-input"), palList = $("#pal-list");
  var palSel = 0, palItems = [];

  // Khớp mờ (fuzzy matching): chỉ cần đúng thứ tự ký tự con là đạt, cộng điểm cho chuỗi khớp liên tiếp
  function fuzzy(query, target) {
    query = query.toLowerCase(); target = target.toLowerCase();
    if (!query) return { score: 0, marks: [] };
    var qi = 0, score = 0, streak = 0, marks = [];
    for (var ti = 0; ti < target.length && qi < query.length; ti++) {
      if (target[ti] === query[qi]) {
        marks.push(ti);
        streak++;
        score += 1 + streak * 2;
        qi++;
      } else streak = 0;
    }
    return qi === query.length ? { score: score, marks: marks } : null;
  }

  function renderPalette() {
    var q = palInput.value.trim();
    palItems = COMMANDS
      .map(function (c) {
        var m = fuzzy(q, c.label + " " + c.meta);
        return m ? { cmd: c, score: m.score, marks: m.marks } : null;
      })
      .filter(Boolean)
      .sort(function (a, b) { return b.score - a.score; });
    palSel = Math.min(palSel, Math.max(0, palItems.length - 1));
    palList.innerHTML = "";
    if (!palItems.length) {
      var empty = document.createElement("div");
      empty.className = "pal-empty";
      empty.textContent = "command not found: " + q;
      palList.appendChild(empty);
      return;
    }
    palItems.forEach(function (it, idx) {
      var row = document.createElement("div");
      row.className = "pal-item" + (idx === palSel ? " sel" : "");
      var ico = document.createElement("span"); ico.className = "ico"; ico.textContent = it.cmd.ico;
      var lab = document.createElement("span"); lab.className = "lab";
      // Tô sáng các ký tự khớp
      var text = it.cmd.label;
      var markSet = {};
      it.marks.forEach(function (m) { if (m < text.length) markSet[m] = true; });
      for (var i = 0; i < text.length; i++) {
        var node = markSet[i] ? document.createElement("b") : document.createTextNode(text[i]);
        if (markSet[i]) { node.textContent = text[i]; }
        lab.appendChild(node);
      }
      var meta = document.createElement("span"); meta.className = "meta"; meta.textContent = it.cmd.meta;
      row.appendChild(ico); row.appendChild(lab); row.appendChild(meta);
      row.addEventListener("click", function () { closePalette(); it.cmd.run(); });
      row.addEventListener("mousemove", function () {
        if (palSel !== idx) { palSel = idx; renderPalette(); }
      });
      palList.appendChild(row);
    });
  }

  function openPalette() {
    paletteEl.classList.add("open");
    palInput.value = ""; palSel = 0;
    renderPalette();
    palInput.focus();
  }
  function closePalette() { paletteEl.classList.remove("open"); }

  $("#palette-btn").addEventListener("click", openPalette);
  paletteEl.addEventListener("click", function (e) { if (e.target === paletteEl) closePalette(); });
  palInput.addEventListener("input", function () { palSel = 0; renderPalette(); });
  palInput.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); palSel = (palSel + 1) % palItems.length; renderPalette(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); palSel = (palSel - 1 + palItems.length) % palItems.length; renderPalette(); }
    else if (e.key === "Enter" && palItems[palSel]) { closePalette(); palItems[palSel].cmd.run(); }
    else if (e.key === "Escape") closePalette();
  });

  /* ═══════════════════════════════════════════════════
     8. Phím tắt toàn cục: Ctrl+K / "/" mở Palette, 1–9·0 mở nhanh, Konami Code
  ═══════════════════════════════════════════════════ */
  var KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  var konamiPos = 0;

  function enterVibemode() {
    vibemode = true;
    animateUntil = Math.max(animateUntil, performance.now() + 12000);
    document.body.classList.add("vibemode");
    burstParticles();
    if (FX) { var c = FX.center(); FX.burst(c.x, c.y, 2.2, true); }   // Tiêu đề bung nổ cầu vồng rồi tụ lại
    toast("🌈 VIBE OVERLOAD — Chế độ tối đa công suất");
    Term.status("overloaded");
    setTimeout(function () {
      vibemode = false;
      document.body.classList.remove("vibemode");
      Term.status("idle");
    }, 12000);
  }

  // Hiện huy hiệu phím số khi bắt đầu dùng bàn phím, ẩn đi khi quay lại dùng chuột/cảm ứng
  document.addEventListener("keydown", function (e) {
    if (!e.ctrlKey && !e.metaKey && !e.altKey) document.body.classList.add("keys-on");
  }, true);
  document.addEventListener("pointerdown", function () { document.body.classList.remove("keys-on"); }, true);

  document.addEventListener("keydown", function (e) {
    var inPalette = paletteEl.classList.contains("open");
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      inPalette ? closePalette() : openPalette();
      return;
    }
    if (inPalette) return; // Phím trong Palette đã xử lý ở trên
    if (e.key === "Escape") { closePalette(); return; }
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === "/") { e.preventDefault(); openPalette(); return; }

    // Phím tắt số (1–9, 0, -, =) — theo đúng thứ tự hàng phím trên cùng
    if (!e.ctrlKey && !e.metaKey && !e.altKey && /^[0-9=-]$/.test(e.key)) {
      var card = document.querySelector('a.card[data-key="' + e.key + '"]');
      if (card) location.href = card.getAttribute("href");
      return;
    }

    // Konami Code
    var expected = KONAMI[konamiPos];
    var got = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (got === expected) {
      konamiPos++;
      if (konamiPos === KONAMI.length) { konamiPos = 0; enterVibemode(); }
    } else {
      konamiPos = got === KONAMI[0] ? 1 : 0;
    }
  });

  /* ═══════════════════════════════════════════════════
     9. Bộ chuyển tab Level (Lv 0 → Lv 3 · Ngoại truyện · Tất cả)
  ═══════════════════════════════════════════════════ */
  (function () {
    var tabs = [].slice.call(document.querySelectorAll(".lv-tab"));
    var panelsWrap = $("#lv-panels");
    var panels = [].slice.call(document.querySelectorAll(".lv-panel"));
    var valid = ["lv0", "lv1", "lv2", "lv3", "extra", "all"];
    if (!tabs.length || !panelsWrap) return;

    function selectLevel(lv, save, scrollToTop) {
      if (valid.indexOf(lv) < 0) lv = "lv0";
      tabs.forEach(function (t) {
        var active = t.getAttribute("data-lv") === lv;
        t.setAttribute("aria-selected", active ? "true" : "false");
        t.setAttribute("tabindex", active ? "0" : "-1");
      });
      var isAll = lv === "all";
      panelsWrap.classList.toggle("show-all", isAll);
      panels.forEach(function (p) {
        p.hidden = !isAll && p.getAttribute("data-lv-panel") !== lv;
      });
      if (save) {
        try { localStorage.setItem("vibe-level", lv); } catch (_) {}
      }
      if (scrollToTop) {
        var sec = $("#levels");
        if (sec) sec.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }
    }

    tabs.forEach(function (t, idx) {
      t.addEventListener("click", function () { selectLevel(t.getAttribute("data-lv"), true, false); });
      t.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        var next = (idx + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
        tabs[next].focus();
        selectLevel(tabs[next].getAttribute("data-lv"), true, false);
      });
    });

    [].forEach.call(document.querySelectorAll("[data-go-lv]"), function (btn) {
      btn.addEventListener("click", function () {
        selectLevel(btn.getAttribute("data-go-lv"), true, true);
      });
    });

    // Khởi tạo từ hash (#lv0..#lv3, #extra, #all, #board) hoặc lựa chọn trước đó trong localStorage
    function hashToLevel() {
      var h = (location.hash || "").replace(/^#/, "");
      if (h === "board") return "all";
      return valid.indexOf(h) >= 0 ? h : null;
    }
    var initial = hashToLevel();
    var saved = null;
    try { saved = localStorage.getItem("vibe-level"); } catch (_) {}
    selectLevel(initial || (valid.indexOf(saved) >= 0 ? saved : "lv0"), false, false);
    window.addEventListener("hashchange", function () {
      var lv = hashToLevel();
      if (lv) selectLevel(lv, true, false);
    });
  })();

  /* ═══════════════════════════════════════════════════
     10. Hiệu ứng hiện dần khi cuộn — từng nhịp gợn sóng từ trên xuống dưới, trái sang phải
  ═══════════════════════════════════════════════════ */
  [].forEach.call(document.querySelectorAll(".reveal"), function (sec) {
    var els = [].slice.call(sec.querySelectorAll(":scope > h2, .card, .rule, .path-note"));
    var rows = [], cols = [], at = els.map(function (el) {
      var r = el.getBoundingClientRect(), t = Math.round(r.top / 24), l = Math.round(r.left / 24);
      if (rows.indexOf(t) < 0) rows.push(t);
      if (cols.indexOf(l) < 0) cols.push(l);
      return [t, l];
    });
    rows.sort(function (a, b) { return a - b; });
    cols.sort(function (a, b) { return a - b; });
    els.forEach(function (el, k) {
      el.style.setProperty("--i", Math.min(12, rows.indexOf(at[k][0]) + cols.indexOf(at[k][1])));
    });
  });
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: .12 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  /* ═══════════════════════════════════════════════════
     11. Lời chào trong Developer Console — dành cho bạn đã mở đến tận đây
  ═══════════════════════════════════════════════════ */
  try {
    console.log(
      "%c VIBE CODING %c Bạn mở cả console luôn sao? Chuỗi hội thảo này sinh ra là dành cho bạn → decks/intro/ ",
      "background:linear-gradient(90deg,#9B82FF,#2BEAD0);color:#0B0E1A;font-weight:bold;padding:4px 8px;border-radius:4px 0 0 4px;",
      "background:#161B30;color:#E2E6F0;padding:4px 8px;border-radius:0 4px 4px 0;"
    );
    console.log("Gợi ý: ↑↑↓↓←→←→BA");
  } catch (_) {}

})();
