#!/usr/bin/env node
/*
 * Đăng nhập chỉ đọc GA4 — chỉ chạy một lần. Xuất token nhận được khi đăng nhập bằng tài khoản Google cá nhân
 * ra stdout dưới dạng JSON authorized_user (thông báo hướng dẫn ra stderr). Đưa thẳng vào Secret:
 *
 *   node scripts/ga4-auth.js ~/Downloads/client_secret_….json | gh secret set GA4_CREDENTIALS
 *
 * Tham số là file JSON OAuth client (loại: Desktop app) tải từ Cloud Console.
 * Đăng nhập trên trình duyệt → quay về cổng tạm (127.0.0.1) trên máy này theo cơ chế loopback, và có dùng PKCE.
 */
const fs = require('fs');
const http = require('http');
const crypto = require('crypto');
const { execFile } = require('child_process');
const { SCOPE } = require('./build-stats.js');

const log = (...a) => console.error(...a);

const file = process.argv[2];
if (!file) {
  log('Cách dùng: node scripts/ga4-auth.js <OAuth client JSON> | gh secret set GA4_CREDENTIALS');
  process.exit(1);
}
const conf = JSON.parse(fs.readFileSync(file, 'utf8'));
const client = conf.installed || conf.web || conf;
if (!client.client_id || !client.client_secret) {
  log('Không phải file JSON OAuth client (thiếu client_id / client_secret). Hãy kiểm tra loại ứng dụng có phải "Desktop app" không.');
  process.exit(1);
}

const verifier = crypto.randomBytes(32).toString('base64url');
const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
const state = crypto.randomBytes(16).toString('hex');

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  if (url.pathname !== '/') { res.writeHead(404).end(); return; }
  const code = url.searchParams.get('code');
  const fail = (msg) => {
    res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' }).end(msg);
    log(msg); server.close(); process.exitCode = 1;
  };
  if (url.searchParams.get('state') !== state) return fail('state không khớp. Hãy chạy lại.');
  if (!code) return fail(`Đăng nhập đã bị hủy: ${url.searchParams.get('error') || 'Không rõ nguyên nhân'}`);

  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code', code, code_verifier: verifier,
      client_id: client.client_id, client_secret: client.client_secret, redirect_uri: redirect,
    }),
  });
  const tok = await r.json();
  if (!r.ok || !tok.refresh_token) return fail(`Trao đổi token thất bại: ${JSON.stringify(tok)}`);

  res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' }).end('Đã hoàn tất. Bạn có thể đóng cửa sổ này.');
  process.stdout.write(JSON.stringify({
    type: 'authorized_user', client_id: client.client_id, client_secret: client.client_secret, refresh_token: tok.refresh_token,
  }) + '\n');
  log('Đã nhận token.');
  server.close();
});

let redirect;
server.listen(0, '127.0.0.1', () => {
  redirect = `http://127.0.0.1:${server.address().port}`;
  const auth = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
    client_id: client.client_id, redirect_uri: redirect, response_type: 'code', scope: SCOPE,
    access_type: 'offline', prompt: 'consent', state, code_challenge: challenge, code_challenge_method: 'S256',
  });
  log('Hãy đăng nhập trên trình duyệt bằng tài khoản Google có quyền truy cập GA4.');
  log('Nếu cửa sổ không tự mở, hãy mở trực tiếp địa chỉ này:\n' + auth);
  const opener = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'explorer' : 'xdg-open';
  execFile(opener, [auth], () => {});
});
