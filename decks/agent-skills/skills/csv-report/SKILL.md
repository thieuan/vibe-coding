---
name: csv-report
description: Gộp các tệp CSV đo lường chuẩn xuất ra từ thiết bị để tạo báo cáo năng suất hằng ngày (HTML). Dùng khi có yêu cầu "báo cáo đo lường", "tổng hợp CSV", "thống kê năng suất", "báo cáo hằng ngày".
---

# Tạo báo cáo đo lường hằng ngày

Gộp, đánh giá và trực quan hóa các tệp **CSV đo lường định dạng chuẩn** do thiết bị xuất ra thành một trang báo cáo HTML duy nhất.

## Định dạng đầu vào (Chuẩn)

- Vị trí: `*.csv` trong thư mục được chỉ định (nếu người dùng không cung cấp thư mục thì hãy hỏi)
- **3 dòng đầu tiên là header của thiết bị** → Bắt buộc phải bỏ qua bằng `skiprows=3`
- Các cột: `DATE, TOOL_ID, LOT_ID, WAFER_ID, STEP, THK_A, UNIF_PCT`
  - `THK_A`: Độ dày, đơn vị Å (Angstrom) — không chuyển đổi đơn vị
  - `UNIF_PCT`: Độ đồng đều %

## Quy trình

1. Đọc toàn bộ CSV trong thư mục đích (`skiprows=3`, ưu tiên encoding `utf-8-sig`, nếu lỗi thì dùng `cp949`).
2. Chuẩn hóa: thống nhất `LOT_ID` thành chữ in hoa, thống nhất `DATE` thành `YYYY-MM-DD`.
3. Đánh giá spec: thêm cột PASS/FAIL dựa theo spec từng STEP trong `references/spec_table.md`.
4. Tổng hợp: năng suất theo STEP×TOOL, danh sách lot FAIL, xu hướng độ dày (trung bình theo ngày ±3σ).
5. Kết quả đầu ra: `report_YYMMDD.html` — **vì là tạo tệp mới nên tự do chọn thư viện**
   (khuyên dùng pandas + matplotlib, biểu đồ gồm 1 biểu đồ xu hướng + 1 biểu đồ cột năng suất).
6. Nếu có TOOL nào xấu đi 3 ngày liên tiếp, hiển thị nổi bật với ⚠️ ở đầu báo cáo.

## Kiểm chứng (Bắt buộc — nếu không đạt phải dừng lại và báo cáo)

- Tổng số dòng sau khi gộp = tổng số dòng của từng tệp cộng lại.
- Nếu `THK_A` có giá trị âm/0, tách các dòng đó sang mục "Dữ liệu bất thường" trong báo cáo.
- Nếu xuất hiện STEP không có trong bảng spec, không tự ý phán đoán mà phải hỏi lại người dùng.

## Không được làm

- Cấm sửa đổi tệp CSV gốc (chỉ đọc).
- Khi chuyển kết quả sang Excel nội bộ, không dùng skill này mà phải tuân theo quy tắc của skill `drm-excel`.
