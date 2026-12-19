const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = process.env.PORT || 8080;
const INDEX_PATH = path.join(__dirname, 'index.html');
const DECKS_DIR = path.join(__dirname, 'decks');

// Quy ước mỗi thư mục một file index.html: thư mục con trong decks/ nào có index.html thì đó là một bộ slide hội thảo.
// Không hardcode danh sách bộ slide nên khi thêm thư mục hội thảo mới, hệ thống tự hoạt động mà không cần sửa route.
function listDecks() {
  if (!fs.existsSync(DECKS_DIR)) return [];
  return fs.readdirSync(DECKS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
    .filter((d) => fs.existsSync(path.join(DECKS_DIR, d.name, 'index.html')))
    .map((d) => d.name)
    .sort();
}

function isDeck(name) {
  return typeof name === 'string' && listDecks().includes(name);
}

// GET /decks/<deck> hoặc /decks/<deck>/ → decks/<deck>/index.html
function serveDeck(req, res, url) {
  if (req.method !== 'GET') return false;
  const m = /^\/decks\/([A-Za-z0-9][A-Za-z0-9_-]*)\/?$/.exec(url);
  if (!m) return false;
  const filePath = path.join(DECKS_DIR, m[1], 'index.html');
  if (!filePath.startsWith(DECKS_DIR + path.sep)) return false;
  if (!fs.existsSync(filePath)) return false;
  serveFile(res, filePath);
  return true;
}

// Nền tảng trình chiếu hợp nhất: mỗi máy chủ chỉ chạy một buổi thuyết trình tại một thời điểm.
// Khi đổi bộ slide, câu hỏi, bình chọn và biểu cảm vẫn được giữ nguyên, khán giả tự động theo sang bộ slide diễn giả mở.
// (Nếu tách phòng theo từng bộ slide thì luồng hỏi đáp sẽ bị đứt mỗi lần chuyển slide giữa buổi.)
const session = {
  deck: null,            // Tên thư mục bộ slide đang trình chiếu (null nếu chưa bắt đầu)
  slide: 0,
  questions: [],
  reactions: { up: 0, confused: 0 },
  nextQuestionId: 1,
  clients: new Set(),
};

// Màn hình diễn giả và bảng điều khiển cũng dùng chung SSE, nên "số khán giả" chỉ đếm kết nối có role=audience.
function viewerCount() {
  let n = 0;
  for (const res of session.clients) if (res.qaRole === 'audience') n++;
  return n;
}

function snapshot() {
  return {
    deck: session.deck,
    slide: session.slide,
    questions: session.questions,
    reactions: session.reactions,
    viewers: viewerCount(),
  };
}

// Xuất ra để bộ test có thể tái sử dụng máy chủ và đặt lại trạng thái.
function resetSession() {
  session.deck = null;
  session.slide = 0;
  session.questions = [];
  session.reactions = { up: 0, confused: 0 };
  session.nextQuestionId = 1;
}

function broadcast(event, data, role) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of session.clients) {
    if (role && res.qaRole !== role) continue;
    try { res.write(payload); } catch { session.clients.delete(res); }
  }
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    let settled = false;
    req.on('data', (chunk) => {
      if (settled) return;
      data += chunk;
      if (data.length > 1e6) {
        settled = true;
        req.destroy();
        resolve({});
      }
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      try { resolve(data ? JSON.parse(data) : {}); }
      catch { resolve({}); }
    });
  });
}

function sendJson(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function serveFile(res, filePath) {
  fs.readFile(filePath, (err, content) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(content);
  });
}

const STATIC_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.mp3': 'audio/mpeg',
};

// Vì trang tĩnh (GitHub Pages) phục vụ nguyên cả kho lưu trữ, máy chủ phát triển cục bộ cũng
// chuyển các yêu cầu GET ngoài các route trên sang đọc file tĩnh trong kho lưu trữ để đồng nhất.
// Chặn file/thư mục ẩn (.git, .claude, v.v.) và hành vi thoát khỏi thư mục gốc.
function serveStatic(req, res, url) {
  if (req.method !== 'GET') return false;
  const decoded = decodeURIComponent(url);
  if (decoded.split('/').some((seg) => seg.startsWith('.'))) return false;
  const filePath = path.join(__dirname, decoded);
  if (!filePath.startsWith(__dirname + path.sep)) return false;
  const ext = path.extname(filePath).toLowerCase();
  const type = STATIC_TYPES[ext];
  if (!type) return false;
  fs.readFile(filePath, (err, content) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    // Safari chỉ phát <audio> qua yêu cầu Range — trả về nội dung từng phần cho file mp3 thuyết minh (use-cases/audio)
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (range && (range[1] || range[2])) {
      const size = content.length;
      let start = range[1] ? Number(range[1]) : size - Number(range[2]);
      let end = range[1] && range[2] ? Number(range[2]) : size - 1;
      start = Math.max(0, start); end = Math.min(size - 1, end);
      if (start > end) { res.writeHead(416, { 'Content-Range': `bytes */${size}` }); return res.end(); }
      res.writeHead(206, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 });
      return res.end(content.subarray(start, end + 1));
    }
    res.writeHead(200, { 'Content-Type': type, 'Accept-Ranges': 'bytes' });
    res.end(content);
  });
  return true;
}

function lanAddress() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) return net.address;
    }
  }
  return null;
}

const server = http.createServer(async (req, res) => {
  const url = req.url.split('?')[0];

  if (url === '/' && req.method === 'GET') return serveFile(res, INDEX_PATH);

  // Chỉ cần chia sẻ duy nhất liên kết này cho khán giả.
  // Nếu buổi thuyết trình đang diễn ra thì chuyển thẳng sang bộ slide đó; nếu chưa bắt đầu thì mở màn hình chờ.
  // Trước đây truy cập sớm bị chuyển về trang chủ (/), nhưng trang chủ không có script hỏi đáp nên khán giả
  // không tự chuyển theo khi buổi thuyết trình bắt đầu. Màn hình chờ giữ kết nối SSE và tự động chuyển trang.
  if ((url === '/present' || url === '/present/') && req.method === 'GET') {
    return serveFile(res, path.join(__dirname, 'present', 'index.html'));
  }

  if ((url === '/live' || url === '/live/') && req.method === 'GET') {
    if (session.deck) {
      res.writeHead(302, { Location: `/decks/${session.deck}/` });
      return res.end();
    }
    return serveFile(res, path.join(__dirname, 'live', 'index.html'));
  }

  if (url === '/qa/health' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, lan: lanAddress(), decks: listDecks() });
  }

  // Cho phép nhận toàn bộ trạng thái hiện tại trong một lần gọi (dùng khi không có SSE hoặc lần render đầu của bảng điều khiển).
  if (url === '/qa/session' && req.method === 'GET') return sendJson(res, 200, snapshot());

  if (serveDeck(req, res, url)) return;

  // Khi bảng điều khiển diễn giả bấm "Bắt đầu trình chiếu", bộ slide hiện tại của phiên được cập nhật
  // và khán giả đang theo dõi sẽ tự chuyển sang bộ slide đó. Câu hỏi và biểu cảm vẫn được giữ nguyên.
  if (url === '/qa/deck' && req.method === 'POST') {
    const body = await readBody(req);
    const deck = (body.deck || '').toString();
    if (!isDeck(deck)) return sendJson(res, 400, { error: 'unknown deck' });
    session.deck = deck;
    session.slide = Math.max(0, Number(body.h) || 0);
    broadcast('slide', { deck: session.deck, h: session.slide });
    return sendJson(res, 200, { deck: session.deck, h: session.slide });
  }

  if (url === '/qa/questions' && req.method === 'POST') {
    const body = await readBody(req);
    const text = (body.text || '').toString().trim().slice(0, 280);
    if (!text) return sendJson(res, 400, { error: 'empty' });
    const name = (body.name || '').toString().trim().slice(0, 24) || 'Ẩn danh';
    const q = { id: session.nextQuestionId++, text, name, ts: Date.now(), votes: 0, deck: session.deck };
    session.questions.push(q);
    broadcast('question', q);
    return sendJson(res, 201, q);
  }

  if (url === '/qa/questions/vote' && req.method === 'POST') {
    const body = await readBody(req);
    const q = session.questions.find((x) => x.id === Number(body.id));
    if (!q) return sendJson(res, 404, { error: 'not found' });
    q.votes++;
    broadcast('vote', { id: q.id, votes: q.votes });
    return sendJson(res, 200, { id: q.id, votes: q.votes });
  }

  // Chọn lại một câu hỏi cũ từ bảng điều khiển để hiển thị lại lên màn hình trình chiếu (gọi lại ghi chú đã ẩn).
  if (url === '/qa/questions/show' && req.method === 'POST') {
    const body = await readBody(req);
    const q = session.questions.find((x) => x.id === Number(body.id));
    if (!q) return sendJson(res, 404, { error: 'not found' });
    broadcast('show', q);
    return sendJson(res, 200, q);
  }

  // Màn hình diễn giả quyết định khi nào ẩn và khi nào giữ lại ghi chú. Trước đây mỗi màn hình
  // tự chạy bộ đếm 14 giây riêng, nên diễn giả bấm × đóng mà màn hình khán giả vẫn còn hiện,
  // ngược lại câu hỏi diễn giả đã ghim giữ thì bên khán giả lại tự biến mất.
  if ((url === '/qa/questions/hide' || url === '/qa/questions/keep') && req.method === 'POST') {
    const body = await readBody(req);
    const q = session.questions.find((x) => x.id === Number(body.id));
    if (!q) return sendJson(res, 404, { error: 'not found' });
    broadcast(url.endsWith('/hide') ? 'hide' : 'keep', { id: q.id });
    return sendJson(res, 200, { id: q.id });
  }

  if (url === '/qa/react' && req.method === 'POST') {
    const body = await readBody(req);
    const kind = body.kind === 'confused' ? 'confused' : 'up';
    session.reactions[kind]++;
    broadcast('react', { kind, count: session.reactions[kind], total: session.reactions });
    return sendJson(res, 200, session.reactions);
  }

  if (url === '/qa/reactions/reset' && req.method === 'POST') {
    session.reactions = { up: 0, confused: 0 };
    broadcast('reactions', session.reactions);
    return sendJson(res, 200, session.reactions);
  }

  // Chỉ nhận lệnh chuyển slide từ 'bộ slide đang trình chiếu'. Việc đổi bộ slide chỉ thực hiện qua /qa/deck.
  // Trước đây endpoint này cũng ghi đè session.deck, nên chỉ cần bấm phím mũi tên ở một tab ?present cũ
  // chưa kịp đóng là phiên bị kéo ngược về bộ slide cũ và kéo toàn bộ khán giả đi nhầm tài liệu.
  if (url === '/qa/slide' && req.method === 'POST') {
    const body = await readBody(req);
    if (!session.deck && isDeck(body.deck)) session.deck = body.deck; // Diễn giả đầu tiên
    if (isDeck(body.deck) && body.deck !== session.deck) {
      return sendJson(res, 409, { error: 'stale deck', deck: session.deck, h: session.slide });
    }
    session.slide = Math.max(0, Number(body.h) || 0);
    broadcast('slide', { deck: session.deck, h: session.slide });
    return sendJson(res, 200, { deck: session.deck, h: session.slide });
  }

  if (url === '/qa/clear' && req.method === 'POST') {
    session.questions = [];
    broadcast('clear', {});
    return sendJson(res, 200, { ok: true });
  }

  if (url === '/qa/events' && req.method === 'GET') {
    const role = new URL(req.url, 'http://x').searchParams.get('role');
    res.qaRole = role === 'presenter' || role === 'console' ? role : 'audience';
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
    });
    res.write('retry: 3000\n\n');
    session.clients.add(res);
    res.write(`event: snapshot\ndata: ${JSON.stringify(snapshot())}\n\n`);
    broadcast('presence', { viewers: viewerCount() }, 'console'); // Chỉ bảng điều khiển diễn giả cần số lượng khán giả
    const hb = setInterval(() => {
      try { res.write(': ping\n\n'); } catch { drop(); }
    }, 15000);
    let dropped = false;
    function drop() {
      if (dropped) return;
      dropped = true;
      session.clients.delete(res);
      clearInterval(hb);
      broadcast('presence', { viewers: viewerCount() }, 'console'); // Chỉ bảng điều khiển diễn giả cần số lượng khán giả
    }
    req.on('close', drop);
    return;
  }

  if (serveStatic(req, res, url)) return;

  res.writeHead(404);
  res.end('Not found');
});

if (require.main === module) {
  server.listen(PORT, () => {
    const lan = lanAddress();
    const base = lan ? `http://${lan}:${PORT}` : `http://localhost:${PORT}`;
    console.log('Nền tảng trình chiếu hợp nhất đã khởi động:');
    console.log(`  Bảng điều khiển diễn giả: http://localhost:${PORT}/present/   ← chỉ cần mở liên kết này`);
    console.log(`  Liên kết khán giả:        ${base}/live`);
    console.log(`  Danh sách hội thảo:       http://localhost:${PORT}/`);
    console.log(`  (${listDecks().length} bộ slide: ${listDecks().join(', ')})`);
  });
}

module.exports = server;
module.exports.resetSession = resetSession;
module.exports.listDecks = listDecks;
