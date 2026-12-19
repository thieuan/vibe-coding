---
name: tcad-sweep
description: Tạo sweep tham số (split) cho input deck mô phỏng TCAD, đưa vào hàng đợi thực thi, trích xuất I-V từ log kết quả và tóm tắt Vth/SS. Dùng khi có yêu cầu "chạy split", "tạo sweep", "trích xuất Vth", "tổng hợp kết quả TCAD".
---

# Sweep tham số TCAD & Thu hoạch kết quả

Giữ nguyên trình mô phỏng (như Sentaurus), tự động hóa phần **trước và sau** nó — tạo deck và tổng hợp kết quả.
Vì input deck là tệp văn bản nên không có ràng buộc khi xử lý.

## Quy trình

### 1. Tạo deck sweep
- Sử dụng `template.cmd` có đặt các placeholder như `{tox}`, `{nd}` trên deck chuẩn (template đã được kiểm chứng).
- Điều kiện sweep **chỉ quản lý tại một nơi duy nhất là `sweep_plan.csv`** (cột = tham số, dòng = split).
- Sao chép template và chỉ thay thế các placeholder. **Tuyệt đối không chỉnh sửa các dòng mô hình vật lý/mesh**
  — không thay đổi bất cứ thứ gì ngoài giá trị tham số là ranh giới an toàn của skill này.
- Tên deck/thư mục đầu ra = tổ hợp điều kiện: `tox12_nd5e17/` (dấu thập phân có thể dùng `p`: `tox1p2` cũng được chấp nhận, thống nhất ký hiệu theo nhóm).

### 2. Đưa vào hàng đợi thực thi
- Lệnh submit lên cluster và quy tắc license tham khảo `references/cluster.md` (khác nhau theo từng nhóm).
- Trước khi submit, báo cáo số lượng split × thời gian dự kiến và xin xác nhận (tránh lãng phí license).

### 3. Thu hoạch kết quả
- Trích xuất chuỗi `Vg, Id` từ đầu ra của mỗi split và lưu thành **CSV chuẩn**:
  `cột = VG_V, ID_A` / tên tệp = tổ hợp điều kiện (`iv_tox12_nd5e17.csv`).
  Định dạng này sẽ được skill csv-report tiếp nhận trực tiếp.
- Các split không hội tụ (convergence failure) không được trộn vào kết quả mà phải báo cáo thành danh sách riêng.

### 4. Tóm tắt
- Tạo bảng Vth, SS (mV/dec), Ion/Ioff cho từng split.
- **Thống nhất phương pháp trích xuất Vth theo phương pháp dòng không đổi (constant current)**: giá trị Vg tại `Id = 100 nA × W/L`.
  (Nếu mỗi người/split dùng cách trích xuất khác nhau sẽ không thể so sánh — nếu muốn dùng phương pháp khác thì phải ghi rõ phương pháp trong bảng.)
- Biểu đồ so sánh đường cong: thang log Id-Vg, phân biệt màu theo từng split, đánh dấu nét đứt tại vị trí Vth.

## Kiểm chứng

- Số lượng deck đã tạo = số dòng của `sweep_plan.csv`.
- Nếu sau khi thay thế vẫn còn sót placeholder (`{`) trong deck thì dừng lại và báo cáo.
- Nếu Id của I-V trích xuất ra thoát khỏi vùng tăng đơn điệu và dao động bất thường thì gắn cờ nghi ngờ không hội tụ.

## Không được làm

- Không tự ý điều chỉnh tham số mô hình vật lý để "khớp hơn" — việc hiệu chỉnh (calibration) thuộc về người phụ trách.
- Không lặng lẽ loại bỏ các trường hợp không hội tụ rồi tính trung bình (bắt buộc phải báo cáo).
