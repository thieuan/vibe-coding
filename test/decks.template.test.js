// Kiểm tra xem tất cả các deck có sử dụng template dùng chung (thanh công cụ · giao diện) theo cùng một cách hay không.
// Nếu mỗi deck tự sao chép menu riêng thì nhãn và vị trí sẽ lại trở nên lộn xộn.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/decks.js'), 'utf8'), sandbox);
// film là video WebGL nên không dùng template reveal
const DECKS = sandbox.window.SEMINAR_DECKS.map((d) => d.id).filter((id) => id !== 'film');
const read = (id) => fs.readFileSync(path.join(ROOT, 'decks', id, 'index.html'), 'utf8');

test('every deck loads the shared toolbar before Reveal starts', () => {
  for (const id of DECKS) {
    const html = read(id);
    const at = (s) => html.indexOf(s);
    assert.ok(at('href="../../assets/deck.css"') > 0, `${id}: thiếu assets/deck.css`);
    const deck = at('src="../../assets/deck.js"');
    assert.ok(deck > at('vendor/reveal/reveal.js"'), `${id}: deck.js phải đứng sau reveal.js`);
    // Trong mã ví dụ của nội dung cũng có Reveal.initialize(), nên chỉ kiểm tra lời gọi sau script thực tế
    assert.ok(deck < html.indexOf('Reveal.initialize(', at('vendor/reveal/reveal.js"')), `${id}: deck.js phải đứng trước Reveal.initialize`);
    const core = at('src="../../assets/core.js"');
    if (core > 0) assert.ok(deck > core, `${id}: deck.js phải đứng sau core.js để tạo mục lục sau khi đã loại bỏ các slide ẩn`);
  }
});

test('theme.js comes after the last <style> in <head>', () => {
  for (const id of DECKS) {
    const head = read(id).split('</head>')[0];
    const theme = head.indexOf('src="../../assets/theme.js"');
    assert.ok(theme > 0, `${id}: thiếu theme.js trong <head>`);
    assert.ok(theme > head.lastIndexOf('</style>'), `${id}: theme.js đang đứng trước <style> cuối cùng`);
  }
});

test('no deck brings back its own toolbar', () => {
  for (const id of DECKS) {
    const html = read(id);
    for (const own of [/id="(?:tocSelect|fullscreenBtn|homeBtn|themeBtn)"/, /class="(?:dl|book)-toolbar"/, /^\s*\.dl-(?:toolbar|btn)\b[^{]*\{/m]) {
      assert.doesNotMatch(html, own, `${id}: đã định nghĩa lại thanh công cụ dùng chung bên trong deck (${own})`);
    }
  }
});

test('@keep-colors blocks are closed', () => {
  const pages = DECKS.map((id) => [id, read(id)]);
  pages.push(['cheatsheet', fs.readFileSync(path.join(ROOT, 'decks/ui-ux/cheatsheet.html'), 'utf8')]);
  for (const [id, html] of pages) {
    const marks = html.match(/@keep-colors|@end-keep/g) || [];
    marks.forEach((m, i) => assert.strictEqual(m, i % 2 ? '@end-keep' : '@keep-colors', `${id}: cặp chú thích bảo vệ màu không khớp`));
    assert.strictEqual(marks.length % 2, 0, `${id}: thiếu @end-keep`);
  }
});
