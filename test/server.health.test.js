const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const server = require('../server.js');

let port;
before(async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  port = server.address().port;
});
after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test('GET /qa/health returns ok', async () => {
  const res = await fetch(`http://localhost:${port}/qa/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.ok('lan' in body);       // Bảng điều khiển dùng để tạo liên kết LAN cho khán giả
  assert.ok(Array.isArray(body.decks));
});

test('GET / serves the landing page', async () => {
  const res = await fetch(`http://localhost:${port}/`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/html/);
  const text = await res.text();
  assert.match(text, /<!DOCTYPE html>/i);
  assert.match(text, /decks\/intro\//);
});

test('GET /decks/intro/ serves the intro deck', async () => {
  const res = await fetch(`http://localhost:${port}/decks/intro/`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/html/);
  const text = await res.text();
  assert.match(text, /Vibe Coding là gì/);
});

test('unknown route returns 404', async () => {
  const res = await fetch(`http://localhost:${port}/nope`);
  assert.equal(res.status, 404);
});

// Nếu chuyển khán giả vào sớm về trang chủ (/), trang chủ không có script Q&A
// nên dù buổi thuyết trình bắt đầu cũng không theo kịp mà bị đứng yên. Cần trả về màn hình chờ để tự động chuyển tiếp.
test('GET /live before the presentation starts serves the waiting room, not the hub', async () => {
  const res = await fetch(`http://localhost:${port}/live`, { redirect: 'manual' });
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/html/);
  const text = await res.text();
  assert.match(text, /Buổi thuyết trình sắp bắt đầu/);
  assert.match(text, /qa\/events/); // Mở SSE để tự động chuyển trang ngay khi chọn deck
});

test('the waiting room and presenter console are not listed as seminar decks', async () => {
  const body = await (await fetch(`http://localhost:${port}/qa/health`)).json();
  assert.ok(!body.decks.includes('live'));
  assert.ok(!body.decks.includes('present'));
});
