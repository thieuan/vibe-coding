const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const server = require('../server.js');

// Nền tảng thuyết trình hợp nhất: server chỉ chạy một phiên duy nhất tại một thời điểm.
// Dù đổi deck thì câu hỏi, bình chọn, biểu cảm vẫn nối tiếp trong một phiên, và khán giả đi theo deck đang trình bày.

let port;
before(async () => { await new Promise((r) => server.listen(0, r)); port = server.address().port; });
// Vì SSE là kết nối mở lâu, nếu test thất bại để sót stream thì close() sẽ đợi mãi.
after(async () => { server.closeAllConnections(); await new Promise((r) => server.close(r)); });

function sseReader(res) {
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  return {
    async next() {
      for (;;) {
        while (!buffer.includes('\n\n')) {
          const { value, done } = await reader.read();
          if (done) return null;
          buffer += decoder.decode(value, { stream: true });
        }
        const idx = buffer.indexOf('\n\n');
        const chunk = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 2);
        const eventMatch = chunk.match(/^event: (.+)$/m);
        if (!eventMatch) continue;
        const dataMatch = chunk.match(/^data: (.+)$/m);
        return { event: eventMatch[1], data: dataMatch ? JSON.parse(dataMatch[1]) : null };
      }
    },
    // Mỗi khi có người đăng ký khác kết nối hoặc ngắt kết nối thì sự kiện presence xen vào, nên chỉ lọc đọc sự kiện đang chờ.
    async nextOf(name) {
      for (;;) {
        const evt = await this.next();
        if (!evt) return null;
        if (evt.event === name) return evt;
      }
    },
    close() { return reader.cancel().catch(() => {}); },
  };
}

async function sessionState() {
  return (await fetch(`http://localhost:${port}/qa/session`)).json();
}

// Chờ đến khi kết nối SSE bị ngắt ở test trước được server dọn dẹp xong.
async function waitForViewers(n) {
  for (let i = 0; i < 100; i++) {
    if ((await sessionState()).viewers === n) return;
    await new Promise((r) => setTimeout(r, 20));
  }
  assert.equal((await sessionState()).viewers, n);
}

function post(path, body) {
  return fetch(`http://localhost:${port}${path}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}),
  });
}

test('GET /decks/workshop/ serves the workshop deck', async () => {
  const res = await fetch(`http://localhost:${port}/decks/workshop/`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/html/);
  const text = await res.text();
  assert.match(text, /<!DOCTYPE html>/i);
  assert.match(text, /Workshop/); // workshop deck, not the root deck
});

test('GET /decks/github/ serves the git & github deck', async () => {
  const res = await fetch(`http://localhost:${port}/decks/github/`);
  assert.equal(res.status, 200);
  const text = await res.text();
  assert.match(text, /<!DOCTYPE html>/i);
  assert.match(text, /SEMINAR_CONFIG/); // company-configurable domain block present
});

test('every deck loads the one shared Q&A client instead of its own copy', async () => {
  for (const deck of server.listDecks()) {
    const text = await (await fetch(`http://localhost:${port}/decks/${deck}/`)).text();
    assert.match(text, /<script src="\.\.\/\.\.\/assets\/qa\.js" defer><\/script>/, `${deck} must load assets/qa.js`);
    assert.doesNotMatch(text, /QA_ROOM/, `${deck} must not carry a per-deck room`);
    assert.doesNotMatch(text, /new EventSource/, `${deck} must not inline its own Q&A client`);
  }
});

test('GET /present/ serves the unified presenter console but is not itself a deck', async () => {
  const res = await fetch(`http://localhost:${port}/present/`);
  assert.equal(res.status, 200);
  const text = await res.text();
  assert.match(text, /Bảng điều khiển diễn giả/);
  assert.ok(!server.listDecks().includes('present'));
});

test('GET /qa/health advertises the deck list for the console', async () => {
  const body = await (await fetch(`http://localhost:${port}/qa/health`)).json();
  assert.equal(body.ok, true);
  assert.ok(Array.isArray(body.decks));
  assert.ok(body.decks.includes('workshop'));
  assert.ok(!body.decks.includes('present'));
});

test('POST /qa/deck switches the live deck and rejects unknown decks', async () => {
  const ok = await post('/qa/deck', { deck: 'context' });
  assert.equal(ok.status, 200);
  assert.deepEqual(await ok.json(), { deck: 'context', h: 0 });

  const bad = await post('/qa/deck', { deck: '../etc' });
  assert.equal(bad.status, 400);

  const snap = await (await fetch(`http://localhost:${port}/qa/session`)).json();
  assert.equal(snap.deck, 'context'); // the rejected switch left the session alone
});

test('GET /live redirects to the deck currently being presented', async () => {
  await post('/qa/deck', { deck: 'security' });
  const res = await fetch(`http://localhost:${port}/live`, { redirect: 'manual' });
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), '/decks/security/');
});

test('questions and reactions survive a deck switch — one session, not one per deck', async () => {
  await post('/qa/deck', { deck: 'intro' });
  await post('/qa/questions', { text: 'Câu hỏi gửi từ intro' });
  await post('/qa/react', { kind: 'up' });

  await post('/qa/deck', { deck: 'workshop' });
  await post('/qa/questions', { text: 'Câu hỏi gửi từ workshop' });

  const snap = await (await fetch(`http://localhost:${port}/qa/session`)).json();
  const texts = snap.questions.map((q) => q.text);
  assert.ok(texts.includes('Câu hỏi gửi từ intro'));
  assert.ok(texts.includes('Câu hỏi gửi từ workshop'));
  assert.ok(snap.reactions.up >= 1);
  assert.equal(snap.deck, 'workshop');
});

test('a slide broadcast carries the deck so audiences on another deck can follow', async () => {
  await post('/qa/deck', { deck: 'knowledge' }); // Chỉ chuyển deck qua /qa/deck
  const res = await fetch(`http://localhost:${port}/qa/events`);
  const stream = sseReader(res);
  await stream.next(); // snapshot

  await post('/qa/slide', { deck: 'knowledge', h: 4 });

  const evt = await stream.nextOf('slide');
  assert.deepEqual(evt.data, { deck: 'knowledge', h: 4 });
  await stream.close();
});

// Vì diễn giả thường mở song song bảng điều khiển và ?present, sau khi chuyển deck rất dễ còn sót tab ?present cũ.
// Nếu chỉ bấm phím mũi tên ở tab đó mà phiên bị quay ngược lại thì toàn bộ khán giả sẽ bị kéo theo.
test('a slide POST from a deck that is no longer live is ignored', async () => {
  await post('/qa/deck', { deck: 'security', h: 2 });

  const stale = await post('/qa/slide', { deck: 'context', h: 9 });
  assert.equal(stale.status, 409);

  const snap = await sessionState();
  assert.equal(snap.deck, 'security');
  assert.equal(snap.slide, 2);

  // Chấp nhận bình thường các thao tác chuyển slide đến từ deck đang trình bày
  const ok = await post('/qa/slide', { deck: 'security', h: 3 });
  assert.equal(ok.status, 200);
  assert.equal((await sessionState()).slide, 3);
});

test('viewers counts only audience connections, not the presenter or the console', async () => {
  await waitForViewers(0);

  const consoleStream = sseReader(await fetch(`http://localhost:${port}/qa/events?role=console`));
  const presenterStream = sseReader(await fetch(`http://localhost:${port}/qa/events?role=presenter`));
  const audienceStream = sseReader(await fetch(`http://localhost:${port}/qa/events?role=audience`));
  try {
    // Đã nhận được snapshot của từng bên nghĩa là server đã đăng ký kết nối đó rồi.
    for (const s of [consoleStream, presenterStream, audienceStream]) {
      assert.equal((await s.nextOf('snapshot')).event, 'snapshot');
    }
    assert.equal((await sessionState()).viewers, 1); // Chỉ tính 1 khán giả
  } finally {
    await Promise.all([audienceStream.close(), presenterStream.close(), consoleStream.close()]);
  }
});

test('POST /qa/questions/show re-broadcasts an existing question', async () => {
  const q = await (await post('/qa/questions', { text: 'Câu hỏi sẽ hiển thị lại' })).json();

  const res = await fetch(`http://localhost:${port}/qa/events`);
  const stream = sseReader(res);
  await stream.next(); // snapshot

  const shown = await post('/qa/questions/show', { id: q.id });
  assert.equal(shown.status, 200);

  const evt = await stream.nextOf('show');
  assert.equal(evt.data.text, 'Câu hỏi sẽ hiển thị lại');
  await stream.close();

  const missing = await post('/qa/questions/show', { id: 999999 });
  assert.equal(missing.status, 404);
});

// Chuẩn mực để hạ xuống hay ghim lại ghi chú là màn hình diễn giả. Trước đây mỗi màn hình tự chạy timer 14 giây riêng,
// nên dù diễn giả bấm × đóng thì trên màn hình khán giả vẫn còn nguyên.
test('POST /qa/questions/hide and /keep tell every screen to follow the presenter', async () => {
  const q = await (await post('/qa/questions', { text: 'Câu hỏi sẽ ẩn rồi ghim' })).json();

  const stream = sseReader(await fetch(`http://localhost:${port}/qa/events`));
  await stream.nextOf('snapshot');

  const kept = await post('/qa/questions/keep', { id: q.id });
  assert.equal(kept.status, 200);
  assert.deepEqual((await stream.nextOf('keep')).data, { id: q.id });

  const hidden = await post('/qa/questions/hide', { id: q.id });
  assert.equal(hidden.status, 200);
  assert.deepEqual((await stream.nextOf('hide')).data, { id: q.id });

  await stream.close();

  for (const path of ['/qa/questions/hide', '/qa/questions/keep']) {
    assert.equal((await post(path, { id: 999999 })).status, 404);
  }
});

test('POST /qa/reactions/reset zeroes the tallies', async () => {
  await post('/qa/react', { kind: 'confused' });
  const res = await post('/qa/reactions/reset');
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { up: 0, confused: 0 });
});
