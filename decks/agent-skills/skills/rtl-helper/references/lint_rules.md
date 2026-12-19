# Coding Rule Verilog nội bộ (Trích đoạn thực hành — hãy thay bằng rule của nhóm bạn)

| ID Rule | Nội dung | Cơ sở |
| --- | --- | --- |
| R01 | Khối always tổ hợp chỉ dùng `always @(*)` (cấm liệt kê thủ công danh sách nhạy) | Sai lệch mô phỏng-tổng hợp nếu thiếu |
| R02 | Trong khối tổ hợp phải gán giá trị ở mọi nhánh (cấm thiếu else) | Ngăn ngừa suy diễn latch |
| R03 | Khối tuần tự dùng non-blocking (`<=`), khối tổ hợp dùng blocking (`=`) | Ngăn ngừa race condition |
| R04 | Khớp độ rộng bit ở hai vế phép gán (cấm mở rộng/cắt ngầm định) | Lỗi cắt bit (truncation) |
| R05 | Reset là bất đồng bộ assert / đồng bộ deassert, đặt tên là `rst_n` | Quy ước của nhóm |
| R06 | Mỗi module chỉ 1 miền clk, crossing chỉ qua module có tiền tố `sync_` | Quản lý CDC |
