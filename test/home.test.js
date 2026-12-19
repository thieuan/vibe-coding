// Characterization test cho trang chủ (index.html) và nguồn dữ liệu assets/decks.js.
// Khóa cấu trúc 4 Level, danh sách 20 bộ slide, phím tắt và thứ tự nạp theme.js trước khi refactor.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/decks.js'), 'utf8'), sandbox);
const DECKS = sandbox.window.SEMINAR_DECKS;

test('assets/decks.js defines 20 unique decks with valid level metadata', () => {
  assert.equal(DECKS.length, 20);
  const ids = new Set(DECKS.map((d) => d.id));
  assert.equal(ids.size, 20);
  const validLevels = new Set([0, 1, 2, 3, 'extra']);
  for (const d of DECKS) {
    assert.ok(validLevels.has(d.level), `deck ${d.id} has invalid level: ${d.level}`);
    assert.ok(d.title && d.track && d.emoji && d.desc, `deck ${d.id} missing required fields`);
  }
});

test('index.html keeps inline <style> before theme.js in <head>', () => {
  const head = html.split('</head>')[0];
  const themePos = head.indexOf('src="assets/theme.js"');
  assert.ok(themePos > 0, 'index.html missing assets/theme.js');
  assert.ok(themePos > head.lastIndexOf('</style>'), 'assets/theme.js must come after the last <style>');
});

test('index.html renders all 20 decks inside matching level panels', () => {
  const panelsSection = html.split('id="lv-panels"')[1].split('</section>')[0];
  const panelRe = /data-lv-panel="([^"]+)"[^>]*>([\s\S]*?)(?=<div class="lv-panel"|$)/g;
  const found = new Map();
  let m;
  while ((m = panelRe.exec(panelsSection))) {
    const panelName = m[1];
    const hrefRe = /class="card lv-card[^"]*"\s+href="decks\/([^/"]+)\/"/g;
    let hm;
    while ((hm = hrefRe.exec(m[2]))) {
      assert.ok(!found.has(hm[1]), `duplicate deck card: ${hm[1]}`);
      found.set(hm[1], panelName);
    }
  }
  assert.equal(found.size, 20);
  for (const d of DECKS) {
    const expectedPanel = d.level === 'extra' ? 'extra' : `lv${d.level}`;
    assert.equal(found.get(d.id), expectedPanel, `deck ${d.id} expected in ${expectedPanel}`);
  }
});

test('index.html preserves required DOM hooks and 12 keyboard shortcuts', () => {
  for (const id of ['levels', 'path', 'board', 'lv-panels', 'palette', 'term', 'fx', 'title-fx', 'visit-stats', 'present-entry', 'motion-toggle']) {
    assert.ok(html.includes(`id="${id}"`), `missing required DOM hook #${id}`);
  }
  const panelsSection = html.split('id="lv-panels"')[1].split('</section>')[0];
  const keys = [...panelsSection.matchAll(/data-key="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(keys.sort(), ['-', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '='].sort());
});

test('index.html loads decks.js and deck.js before home.js (no duplicated deck list in JS)', () => {
  const decksPos = html.indexOf('src="assets/decks.js"');
  const deckPos = html.indexOf('src="assets/deck.js"');
  const homePos = html.indexOf('src="assets/home.js"');
  assert.ok(decksPos > 0 && deckPos > 0 && homePos > 0, 'missing external script tags');
  assert.ok(decksPos < homePos && deckPos < homePos, 'decks.js and deck.js must load before home.js');
  const homeJs = fs.readFileSync(path.join(ROOT, 'assets/home.js'), 'utf8');
  assert.ok(homeJs.includes('window.SEMINAR_DECKS'), 'home.js must read deck commands from window.SEMINAR_DECKS');
});
