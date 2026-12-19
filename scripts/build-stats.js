#!/usr/bin/env node
/*
 * Trình tạo thống kê truy cập — `npm run stats`. GitHub Actions (.github/workflows/stats.yml) chạy hàng ngày.
 * Lấy số liệu trong khoảng thời gian tổng hợp từ GA4 Data API và ghi vào assets/stats.json. Trang chủ chỉ đọc file này
 * (GitHub Pages là hosting tĩnh nên không thể gọi trực tiếp GA4 từ trình duyệt, và cũng không thể lộ key).
 *
 * Biến môi trường
 *   GA4_PROPERTY_ID   ID thuộc tính dạng số (không phải Measurement ID G-…). Nằm trong Quản trị GA4 → Cài đặt thuộc tính.
 *   GA4_CREDENTIALS   Toàn bộ nội dung JSON xác thực. Một trong hai loại:
 *                     - authorized_user: token nhận được khi đăng nhập bằng tài khoản Google cá nhân (do `npm run stats:auth` tạo)
 *                     - service_account: key tài khoản dịch vụ (phải thêm tài khoản đó làm "Người xem" trong thuộc tính)
 *   GA4_START_DATE    Ngày bắt đầu tổng hợp YYYY-MM-DD (tùy chọn). Nếu bỏ trống sẽ đếm từ ngày đầu tiên có dữ liệu trên GA4.
 *
 * Chỉ dùng fetch · crypto tích hợp sẵn của Node, không cần package ngoài.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const OUT = path.join(__dirname, '..', 'assets', 'stats.json');
const SCOPE = 'https://www.googleapis.com/auth/analytics.readonly';

const b64url = (v) => Buffer.from(v).toString('base64url');

const TOKEN_URI = 'https://oauth2.googleapis.com/token';

async function token(params) {
  const res = await fetch(TOKEN_URI, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params),
  });
  if (!res.ok) throw new Error(`Cấp token thất bại ${res.status}: ${await res.text()}`);
  return (await res.json()).access_token;
}

async function accessToken(cred) {
  if (cred.type === 'authorized_user') {
    return token({ grant_type: 'refresh_token', client_id: cred.client_id, client_secret: cred.client_secret, refresh_token: cred.refresh_token });
  }
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const body = b64url(JSON.stringify({
    iss: cred.client_email, scope: SCOPE, aud: TOKEN_URI, iat: now, exp: now + 3600,
  }));
  const sig = crypto.createSign('RSA-SHA256').update(`${head}.${body}`).sign(cred.private_key).toString('base64url');
  return token({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${body}.${sig}` });
}

// Khách ghé thăm = totalUsers, lượt xem trang = screenPageViews, khách quay lại = activeUsers khi newVsReturning=returning.
// Số người dùng sẽ bị trùng lặp nếu cộng gộp theo dimension nên tách thành hai báo cáo riêng.
function requests(start) {
  const dateRanges = [{ startDate: start, endDate: 'today' }];
  return [
    { dateRanges, metrics: [{ name: 'totalUsers' }, { name: 'screenPageViews' }] },
    { dateRanges, dimensions: [{ name: 'newVsReturning' }], metrics: [{ name: 'activeUsers' }] },
  ];
}

function parse(reports) {
  const num = (row, i) => Number(row?.metricValues?.[i]?.value || 0);
  const total = reports[0].rows?.[0];
  const returning = (reports[1].rows || []).find((r) => r.dimensionValues?.[0]?.value === 'returning');
  return { visitors: num(total, 0), pageviews: num(total, 1), returning: num(returning, 0) };
}

// Ngày sớm nhất mà GA4 Data API chấp nhận. Ngày chưa có dữ liệu sẽ không có dòng nào, nên dòng đầu tiên chính là ngày ghi nhận đầu tiên.
const EARLIEST = '2015-08-14';
function firstDayRequest() {
  return {
    dateRanges: [{ startDate: EARLIEST, endDate: 'today' }],
    dimensions: [{ name: 'date' }],
    metrics: [{ name: 'screenPageViews' }],
    orderBys: [{ dimension: { dimensionName: 'date' } }],
    limit: 1,
  };
}
function parseFirstDay(report) {
  const d = report.rows?.[0]?.dimensionValues?.[0]?.value; // YYYYMMDD
  return d ? `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}` : null;
}

function todayKST() {
  return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
}

async function main() {
  const property = process.env.GA4_PROPERTY_ID;
  const raw = process.env.GA4_CREDENTIALS;
  if (!property || !raw) throw new Error('Hãy thiết lập GA4_PROPERTY_ID và GA4_CREDENTIALS.');

  const access = await accessToken(JSON.parse(raw));
  const api = async (method, body) => {
    const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${property}:${method}`, {
      method: 'POST',
      headers: { authorization: `Bearer ${access}`, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`Yêu cầu GA4 thất bại ${res.status}: ${await res.text()}`);
    return res.json();
  };

  const start = process.env.GA4_START_DATE || parseFirstDay(await api('runReport', firstDayRequest()));
  if (!start) throw new Error('Chưa có dữ liệu ghi nhận trên GA4.');
  const stats = { from: start, to: todayKST(), ...parse((await api('batchRunReports', { requests: requests(start) })).reports) };

  fs.writeFileSync(OUT, JSON.stringify(stats, null, 2) + '\n');
  console.log(`Đã cập nhật assets/stats.json: ${JSON.stringify(stats)}`);
}

if (require.main === module) {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}

module.exports = { parse, requests, firstDayRequest, parseFirstDay, SCOPE };
