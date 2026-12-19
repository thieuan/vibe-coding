#!/usr/bin/env node
/*
 * Trình tạo sitemap.xml — `npm run sitemap`.
 * Đọc danh sách từ assets/decks.js (nguồn duy nhất), điền lastmod bằng ngày commit git cuối cùng của từng file trang
 * (nếu có thay đổi chưa commit thì dùng ngày hôm nay). Chạy lại sau khi thêm hoặc sửa deck.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const ORIGIN = 'https://vibe-coding.thieuan.com';

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/decks.js'), 'utf8'), ctx);
const decks = ctx.window.SEMINAR_DECKS;

// [Đường dẫn URL, file gốc, priority]
const PRIORITY = { intro: '0.9', forChildren: '0.7', 'ai-map': '0.7', herdr: '0.7' };
const pages = [['/', 'index.html', '1.0']];
for (const d of decks) {
  pages.push([`/decks/${d.id}/`, `decks/${d.id}/index.html`, PRIORITY[d.id] || '0.8']);
  if (d.id === 'ui-ux') pages.push(['/decks/ui-ux/cheatsheet.html', 'decks/ui-ux/cheatsheet.html', '0.7']);
}

const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
function lastmod(file) {
  try {
    const dirty = execFileSync('git', ['status', '--porcelain', '--', file], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    if (dirty) return today;
    const d = execFileSync('git', ['log', '-1', '--format=%cs', '--', file], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return d || today;
  } catch {
    return today;
  }
}

const body = pages.map(([loc, file, priority]) => {
  if (!fs.existsSync(path.join(ROOT, file))) throw new Error(`sitemap: không tìm thấy ${file}`);
  return `  <url>
    <loc>${ORIGIN}${loc}</loc>
    <lastmod>${lastmod(file)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${priority}</priority>
  </url>`;
}).join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), xml);
console.log(`sitemap.xml — ${pages.length} URLs`);
