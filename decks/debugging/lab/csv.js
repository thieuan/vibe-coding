// Trình hỗ trợ nhỏ chuyển văn bản CSV thành bảng (mảng các ô theo từng dòng).
// Dòng đầu tiên là tiêu đề nên bỏ qua.
function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  return lines.slice(1).map(function (line) {
    return line.split(',');
  });
}

// Chuyển chuỗi kiểu "980" thành số
function toNumber(value) {
  return parseInt(value, 10);
}
