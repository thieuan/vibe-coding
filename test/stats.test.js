// Phần chuyển đổi phản hồi GA4 thành số liệu dùng cho trang chủ — kiểm tra xem có bị đếm trùng khi cộng gộp người dùng theo dimension không.
const { test } = require('node:test');
const assert = require('node:assert');
const { parse, requests, firstDayRequest, parseFirstDay } = require('../scripts/build-stats.js');

const row = (dims, vals) => ({ dimensionValues: dims.map((value) => ({ value })), metricValues: vals.map((value) => ({ value: String(value) })) });

test('tổng người dùng và lượt xem lấy từ báo cáo đầu, khách quay lại lấy từ dòng returning', () => {
  const stats = parse([
    { rows: [row([], [2015, 20295])] },
    { rows: [row(['new'], [1500]), row(['returning'], [557])] },
  ]);
  assert.deepStrictEqual(stats, { visitors: 2015, pageviews: 20295, returning: 557 });
});

test('trả về 0 nếu không có dữ liệu', () => {
  assert.deepStrictEqual(parse([{}, {}]), { visitors: 0, pageviews: 0, returning: 0 });
});

test('cả hai báo cáo đều từ ngày bắt đầu đến hôm nay', () => {
  for (const r of requests('2026-10-30')) assert.deepStrictEqual(r.dateRanges, [{ startDate: '2026-10-30', endDate: 'today' }]);
});

test('ngày ghi nhận đầu tiên: lấy dòng đầu tiên theo thứ tự ngày tăng dần ở dạng YYYY-MM-DD', () => {
  const r = firstDayRequest();
  assert.strictEqual(r.limit, 1);
  assert.deepStrictEqual(r.orderBys, [{ dimension: { dimensionName: 'date' } }]);
  assert.strictEqual(parseFirstDay({ rows: [row(['20260714'], [12])] }), '2026-07-14');
  assert.strictEqual(parseFirstDay({}), null);
});
