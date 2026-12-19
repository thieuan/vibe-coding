/*
 * Nền tảng thuyết trình hợp nhất — client Q&A thời gian thực dùng chung cho mọi bộ slide hội thảo.
 *
 * File index.html của bộ slide chỉ cần thêm hai dòng sau (thay thế 330 dòng sao chép lặp lại ở 13 bộ slide):
 *   <link rel="stylesheet" href="../assets/qa.css">
 *   <script src="../assets/qa.js" defer></script>
 *
 * Tên bộ slide được suy ra từ đường dẫn (/context/ → "context") nên không cần cấu hình riêng cho từng bộ slide.
 * Việc kiểm tra ?present cũng chỉ thực hiện duy nhất tại file này.
 */
(function () {
  const QA_COLORS = ['#9B82FF', '#2BEAD0', '#FF7A95', '#FFD46B'];
  const params = new URLSearchParams(location.search);
  const IS_PRESENTER = params.has('present');

  // Tên thư mục cuối cùng trong đường dẫn chính là tên bộ slide. Cả /context/ lẫn /context/index.html đều cho ra "context".
  const DECK = (function () {
    const el = document.currentScript;
    const override = el && el.dataset && el.dataset.deck;
    if (override) return override;
    const segs = location.pathname.split('/').filter((s) => s && !/\.html?$/i.test(s));
    return segs.length ? segs[segs.length - 1] : '';
  })();

  let following = sessionStorage.getItem('qa_following') !== '0';
  let liveSlide = 0;
  let liveDeck = null;
  const shownIds = new Set();
  // Lưu timer và hàm đóng theo từng id ghi chú để có thể tìm lại, ẩn đi hoặc ghim giữ lại.
  const noteTimers = new Map();
  let history = [];

  // Q&A thời gian thực chỉ hoạt động khi có server.js đang chạy. Trước đây chỉ cho phép các dải IP
  // nội bộ (localhost·10.·192.168.·172.16~31), khiến mạng doanh nghiệp dùng dải IP công cộng nội bộ
  // hoặc mở qua ngrok·Cloudflare tunnel không hiện UI hỏi đáp/biểu cảm dù máy chủ vẫn chạy tốt.
  // Vì vậy đảo ngược quy tắc — dò tất cả trừ các host tĩnh chắc chắn không có máy chủ. (Cần lọc
  // host tĩnh để tránh /qa/health trả về 404 gây lỗi đỏ trên console không xóa được bằng .catch.)
  const STATIC_HOSTS = /^vibe-coding\.thieuan\.com$|(^|\.)(github\.io|netlify\.app|vercel\.app|pages\.dev)$/i;
  const qaMaybeLive = location.protocol !== 'file:' && !STATIC_HOSTS.test(location.hostname);
  if (qaMaybeLive) {
    fetch('/qa/health', { signal: AbortSignal.timeout(1500) })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && d.ok) initLiveQa(); else notifyNoServer(); })
      .catch(() => notifyNoServer());
  } else {
    notifyNoServer();
  }

  // Nếu không có máy chủ mà im lặng hoàn toàn thì diễn giả sẽ không phân biệt được giữa
  // "tính năng hỏi đáp bị lỗi" và "chưa bật máy chủ". Chỉ hiện thông báo ngắn cho người mở ?present —
  // màn hình khán giả vẫn lặng lẽ hiển thị slide như bình thường.
  function notifyNoServer() {
    if (!IS_PRESENTER) return;
    const el = document.createElement('div');
    el.id = 'qa-offline-hint';
    el.textContent = 'Chưa kết nối được máy chủ Q&A trực tiếp — hãy truy cập địa chỉ chạy bằng npm run dev trên máy tính của diễn giả.';
    (document.body || document.documentElement).appendChild(el);
    setTimeout(() => el.remove(), 8000);
  }

  const QA_MARKUP = `
  <div id="qa-note-layer"></div>
  <div id="qa-float-layer"></div>

  <div id="qa-nick-modal" class="qa-modal qa-hidden">
    <div class="qa-modal-box">
      <h3>Hãy đặt biệt danh của bạn</h3>
      <input id="qa-nick-input" maxlength="24" placeholder="Ẩn danh" />
      <button id="qa-nick-go">Tham gia →</button>
    </div>
  </div>

  <div id="qa-audience-dock" class="qa-dock qa-hidden">
    <button id="qa-follow-toggle" class="qa-follow on">🔗 Theo dõi diễn giả ON</button>
    <input id="qa-question-input" maxlength="280" placeholder="Nhập câu hỏi của bạn" />
    <button id="qa-question-send">Gửi</button>
    <button id="qa-react-up">👍 <span id="qa-tally-up">0</span></button>
    <button id="qa-react-confused">🤔 <span id="qa-tally-confused">0</span></button>
  </div>

  <div id="qa-presenter-bar" class="qa-hidden">
    <span id="qa-conn-dot" class="qa-dot"></span>
    <a id="qa-console-link" href="/present/">🎛️ Bảng điều khiển diễn giả</a>
    <button id="qa-history-toggle">📋 Lịch sử câu hỏi (<span id="qa-history-count">0</span>)</button>
    <span class="qa-presenter-tally" aria-label="Tổng số lượt nhấn biểu tượng cảm xúc">
      👍 <span id="qa-presenter-tally-up">0</span>
      🤔 <span id="qa-presenter-tally-confused">0</span>
    </span>
  </div>

  <div id="qa-history-panel" class="qa-panel qa-hidden">
    <div class="qa-panel-head">
      <span>Lịch sử câu hỏi</span>
      <div>
        <button id="qa-history-clear">Xóa tất cả</button>
        <button id="qa-history-close">Đóng</button>
      </div>
    </div>
    <div id="qa-history-list"></div>
  </div>`;

  function mountRoot() {
    let root = document.getElementById('qa-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'qa-root';
      root.className = 'qa-hidden';
      root.innerHTML = QA_MARKUP;
      document.body.appendChild(root);
    }
    return root;
  }

  function initLiveQa() {
    mountRoot().classList.remove('qa-hidden');
    if (IS_PRESENTER) {
      document.getElementById('qa-presenter-bar').classList.remove('qa-hidden');
      claimDeck();
    } else {
      document.getElementById('qa-audience-dock').classList.remove('qa-hidden');
    }
    connectSse();
    setupSlideSync();
    setupAudienceUI();
    setupPresenterUI();
  }

  function api(path, body) {
    const headers = { 'Content-Type': 'application/json' };
    return fetch(path, { method: 'POST', headers, body: JSON.stringify(body || {}) });
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function currentSlide() {
    try { return (window.Reveal && Reveal.getIndices) ? (Reveal.getIndices().h || 0) : 0; }
    catch { return 0; }
  }

  function goToSlide(h) {
    if (!window.Reveal) return;
    if (Reveal.isReady && Reveal.isReady()) Reveal.slide(h);
    else Reveal.on('ready', () => Reveal.slide(h));
  }

  // Ngay cả khi diễn giả mở trực tiếp /<deck>/?present mà không qua bảng điều khiển, vẫn cập nhật
  // "bộ slide hiện tại" của phiên thành bộ này. Địa chỉ có thể chứa hash như #/5 nên cần đợi Reveal.js
  // sẵn sàng ở đúng slide đó rồi mới báo để khán giả đồng bộ đúng vị trí thay vì về slide 0.
  function claimDeck() {
    if (!DECK) return;
    const send = () => api('/qa/deck', { deck: DECK, h: currentSlide() });
    if (!window.Reveal) return void send();
    if (Reveal.isReady && Reveal.isReady()) send();
    else Reveal.on('ready', send);
  }

  // Cốt lõi của phiên hợp nhất: khi diễn giả chuyển sang bộ slide khác, khán giả đang theo dõi cũng tự chuyển theo.
  // Câu hỏi và biểu tượng cảm xúc được quản lý tập trung trên máy chủ nên mạch tương tác không bị ngắt.
  let navigating = false;
  function followDeck(deck, h) {
    if (navigating || IS_PRESENTER || !following) return false;
    if (!deck || !DECK || deck === DECK) return false;
    navigating = true;
    sessionStorage.setItem('qa_following', '1');
    const url = new URL('../' + deck + '/', location.href);
    if (h) url.hash = '/' + h;
    location.replace(url.toString());
    return true;
  }

  function getNickname() {
    try { return JSON.parse(localStorage.getItem('qa_nickname') || 'null'); } catch { return null; }
  }
  function setNickname(name) {
    localStorage.setItem('qa_nickname', JSON.stringify(name));
  }

  let es;
  function connectSse() {
    es = new EventSource('/qa/events?role=' + (IS_PRESENTER ? 'presenter' : 'audience'));
    const dot = document.getElementById('qa-conn-dot');
    es.onopen = () => dot && dot.classList.add('on');
    es.onerror = () => dot && dot.classList.remove('on');

    es.addEventListener('snapshot', (e) => {
      const st = JSON.parse(e.data);
      liveDeck = st.deck || null;
      liveSlide = st.slide || 0;
      setTally(st.reactions);
      history = (st.questions || []).slice();
      renderHistory();
      if (followDeck(liveDeck, liveSlide)) return;
      if (!IS_PRESENTER && following && liveDeck === DECK) goToSlide(liveSlide);
    });

    es.addEventListener('slide', (e) => {
      const { deck, h } = JSON.parse(e.data);
      liveDeck = deck || null;
      liveSlide = h;
      if (IS_PRESENTER) return;
      if (followDeck(liveDeck, liveSlide)) return;
      if (following && (!liveDeck || liveDeck === DECK)) goToSlide(h);
      updateFollowUI();
    });

    es.addEventListener('question', (e) => {
      const q = JSON.parse(e.data);
      history.push(q);
      renderHistory();
      showNote(q);
    });

    es.addEventListener('show', (e) => showNote(JSON.parse(e.data), true));

    // Khi diễn giả bấm × để đóng thì ẩn đồng loạt trên mọi màn hình; khi kéo giữ lại thì chỉ tắt tự động biến mất.
    es.addEventListener('hide', (e) => dismissNote(JSON.parse(e.data).id));
    es.addEventListener('keep', (e) => keepNote(JSON.parse(e.data).id));

    es.addEventListener('vote', (e) => {
      const { id, votes } = JSON.parse(e.data);
      const el = document.querySelector('.qa-note[data-id="' + id + '"] .qa-vote-count');
      if (el) el.textContent = votes;
      const hq = history.find((q) => q.id === id);
      if (hq) { hq.votes = votes; renderHistory(); }
    });

    es.addEventListener('react', (e) => {
      const d = JSON.parse(e.data);
      setTally(d.total);
      spawnFloat(d.kind);
    });

    es.addEventListener('reactions', (e) => setTally(JSON.parse(e.data)));

    es.addEventListener('clear', () => {
      document.getElementById('qa-note-layer').innerHTML = '';
      for (const entry of noteTimers.values()) clearTimeout(entry.timer);
      noteTimers.clear();
      shownIds.clear();
      history = [];
      renderHistory();
    });
  }

  function setupSlideSync() {
    if (!window.Reveal) return;
    if (IS_PRESENTER) {
      Reveal.on('slidechanged', (e) => { api('/qa/slide', { deck: DECK, h: e.indexh }); });
    } else {
      Reveal.on('slidechanged', (e) => {
        if (following && liveDeck === DECK && e.indexh !== liveSlide) { setFollowing(false); }
      });
      const btn = document.getElementById('qa-follow-toggle');
      btn.onclick = () => {
        setFollowing(!following);
        if (following && !followDeck(liveDeck, liveSlide)) goToSlide(liveSlide);
      };
    }
  }

  function setFollowing(on) {
    following = on;
    sessionStorage.setItem('qa_following', on ? '1' : '0');
    updateFollowUI();
  }

  function updateFollowUI() {
    const btn = document.getElementById('qa-follow-toggle');
    if (!btn) return;
    btn.classList.toggle('on', following);
    btn.textContent = following ? '🔗 Theo dõi diễn giả ON' : '🔓 Tự do khám phá OFF';
  }
  function showNote(q, force) {
    if (!force && shownIds.has(q.id)) return;
    shownIds.add(q.id);
    const layer = document.getElementById('qa-note-layer');
    const existing = layer.querySelector('.qa-note[data-id="' + q.id + '"]');
    if (existing) existing.remove();
    const note = document.createElement('div');
    note.className = 'qa-note';
    note.dataset.id = q.id;
    note.style.background = QA_COLORS[q.id % QA_COLORS.length];
    const pos = edgePosition();
    note.style.left = pos.left + 'vw';
    note.style.top = pos.top + 'vh';
    note.style.setProperty('--rot', (Math.random() * 8 - 4).toFixed(1) + 'deg');
    note.innerHTML =
      (IS_PRESENTER ? '<button class="qa-note-close" type="button" aria-label="Đóng câu hỏi">×</button>' : '') +
      '<div class="qa-note-name">' + esc(q.name) + '</div>' +
      '<div class="qa-note-text">' + esc(q.text) + '</div>' +
      '<button class="qa-vote">👍 <span class="qa-vote-count">' + (q.votes || 0) + '</span></button>';
    note.querySelector('.qa-vote').onclick = () => api('/qa/questions/vote', { id: q.id });
    const dismiss = () => {
      if (note.dataset.dismissed === '1') return;
      note.dataset.dismissed = '1';
      noteTimers.delete(q.id);
      note.classList.add('qa-leaving');
      setTimeout(() => note.remove(), 500);
    };
    const close = note.querySelector('.qa-note-close');
    // Câu hỏi bị đóng trên màn hình diễn giả cũng sẽ ẩn khỏi màn hình khán giả.
    if (close) close.onclick = () => { dismissNote(q.id); api('/qa/questions/hide', { id: q.id }); };
    layer.appendChild(note);
    const autoDismiss = setTimeout(dismiss, 14000);
    noteTimers.set(q.id, { timer: autoDismiss, dismiss });
    // Câu hỏi được diễn giả kéo di chuyển nghĩa là đang thảo luận nên cũng ghim giữ trên màn hình khán giả.
    if (IS_PRESENTER) makeDraggable(note, () => { keepNote(q.id); api('/qa/questions/keep', { id: q.id }); });
  }
  function dismissNote(id) {
    const entry = noteTimers.get(id);
    if (!entry) return;
    clearTimeout(entry.timer);
    entry.dismiss();
  }
  function keepNote(id) {
    const entry = noteTimers.get(id);
    if (!entry) return;
    clearTimeout(entry.timer);
  }

  // Đặt ngẫu nhiên gần các cạnh (trên/phải/dưới/trái) thay vì giữa màn hình
  function edgePosition() {
    const edge = Math.floor(Math.random() * 4);
    if (edge === 0) return { left: 3 + Math.random() * 70, top: 3 + Math.random() * 9 };   // cạnh trên
    if (edge === 1) return { left: 60 + Math.random() * 18, top: 6 + Math.random() * 58 };  // cạnh phải
    if (edge === 2) return { left: 3 + Math.random() * 70, top: 60 + Math.random() * 20 };  // cạnh dưới
    return { left: 2 + Math.random() * 7, top: 6 + Math.random() * 58 };                    // cạnh trái
  }
  // Cho phép diễn giả kéo thả để đổi vị trí giấy nhớ câu hỏi
  function makeDraggable(note, onDragStart) {
    note.classList.add('qa-draggable');
    note.addEventListener('pointerdown', (e) => {
      // Không coi thao tác nhấn nút đóng/bình chọn là kéo thả
      if (e.target.closest('.qa-note-close, .qa-vote')) return;
      if (note.dataset.dismissed === '1') return;
      e.preventDefault();
      if (onDragStart) onDragStart(); // tắt tự động biến mất khi đang di chuyển
      const rect = note.getBoundingClientRect();
      const offsetX = e.clientX - rect.left;
      const offsetY = e.clientY - rect.top;
      note.classList.add('qa-dragging');
      note.setPointerCapture(e.pointerId);
      const onMove = (ev) => {
        const maxLeft = window.innerWidth - rect.width;
        const maxTop = window.innerHeight - rect.height;
        const left = Math.max(0, Math.min(ev.clientX - offsetX, maxLeft));
        const top = Math.max(0, Math.min(ev.clientY - offsetY, maxTop));
        note.style.left = left + 'px';
        note.style.top = top + 'px';
      };
      const onUp = (ev) => {
        note.classList.remove('qa-dragging');
        note.removeEventListener('pointermove', onMove);
        note.removeEventListener('pointerup', onUp);
        try { note.releasePointerCapture(ev.pointerId); } catch (_) {}
      };
      note.addEventListener('pointermove', onMove);
      note.addEventListener('pointerup', onUp);
    });
  }
  function renderHistory() {
    const countEl = document.getElementById('qa-history-count');
    if (countEl) countEl.textContent = history.length;
    const list = document.getElementById('qa-history-list');
    if (!list) return;
    const sorted = history.slice().sort((a, b) => b.votes - a.votes || a.ts - b.ts);
    list.innerHTML = sorted.map((q) =>
      '<div class="qa-history-item">' +
        '<div class="qa-history-meta"><span>' + esc(q.name) + '</span><span>👍 ' + (q.votes || 0) + '</span></div>' +
        '<div class="qa-history-text">' + esc(q.text) + '</div>' +
      '</div>'
    ).join('') || '<div class="qa-history-empty">Chưa có câu hỏi nào.</div>';
  }
  function setTally(r) {
    if (!r) return;
    const up = document.getElementById('qa-tally-up');
    const conf = document.getElementById('qa-tally-confused');
    const presenterUp = document.getElementById('qa-presenter-tally-up');
    const presenterConf = document.getElementById('qa-presenter-tally-confused');
    if (up) up.textContent = r.up || 0;
    if (conf) conf.textContent = r.confused || 0;
    if (presenterUp) presenterUp.textContent = r.up || 0;
    if (presenterConf) presenterConf.textContent = r.confused || 0;
  }
  function spawnFloat(kind) {
    const layer = document.getElementById('qa-float-layer');
    const el = document.createElement('div');
    el.className = 'qa-float';
    el.textContent = kind === 'confused' ? '🤔' : '👍';
    el.style.left = (10 + Math.random() * 80) + 'vw';
    layer.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }
  function setupAudienceUI() {
    if (IS_PRESENTER) return;

    const nick = getNickname();
    if (!nick) {
      document.getElementById('qa-nick-modal').classList.remove('qa-hidden');
      document.getElementById('qa-nick-go').onclick = () => {
        const v = document.getElementById('qa-nick-input').value.trim().slice(0, 24) || 'Ẩn danh';
        setNickname(v);
        document.getElementById('qa-nick-modal').classList.add('qa-hidden');
      };
    }

    const input = document.getElementById('qa-question-input');
    const send = () => {
      const text = input.value.trim();
      if (!text) return;
      api('/qa/questions', { text, name: getNickname() || 'Ẩn danh' });
      input.value = '';
    };
    document.getElementById('qa-question-send').onclick = send;
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229) return;
      send();
    });

    document.getElementById('qa-react-up').onclick = () => api('/qa/react', { kind: 'up' });
    document.getElementById('qa-react-confused').onclick = () => api('/qa/react', { kind: 'confused' });

    updateFollowUI();
  }
  function setupPresenterUI() {
    if (!IS_PRESENTER) return;
    document.getElementById('qa-history-toggle').onclick = () => {
      document.getElementById('qa-history-panel').classList.toggle('qa-hidden');
    };
    document.getElementById('qa-history-close').onclick = () => {
      document.getElementById('qa-history-panel').classList.add('qa-hidden');
    };
    document.getElementById('qa-history-clear').onclick = () => {
      if (confirm('Xóa toàn bộ câu hỏi trên màn hình và trong lịch sử?')) api('/qa/clear');
    };
  }
})();
