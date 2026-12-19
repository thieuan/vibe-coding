---
name: rtl-helper
description: Tóm tắt cổng/tham số module của Verilog RTL, tạo khung testbench tự kiểm tra (self-checking) và kiểm tra coding rule nội bộ. Dùng khi có yêu cầu "tóm tắt cổng", "tạo testbench", "kiểm tra lint", "tạo tài liệu RTL".
---

# Trợ lý RTL / Verilog

RTL là văn bản thuần túy nên không bị ràng buộc về cách xử lý tệp. Trọng tâm của skill này là **phân tích · tài liệu hóa · boilerplate**,
và không thực hiện phán đoán về tổng hợp (synthesis) hay timing.

## Những việc có thể làm

### 1. Tóm tắt cổng/tham số module
- Trích xuất tham số, cổng (hướng/độ rộng/tên) từ khối `module ... endmodule` thành bảng Markdown.
- Xử lý cả hai kiểu khai báo cổng ANSI/non-ANSI. Nếu có nhánh `ifdef` thì ghi rõ theo từng nhánh.
- Bảng đầu ra ở định dạng có thể dán trực tiếp vào tài liệu đặc tả (skill spec-doc).

### 2. Tạo khung testbench tự kiểm tra (self-checking)
- Bao gồm: tạo clk/rst_n, instance DUT (tự động nối cổng), `$dumpfile/$dumpvars`,
  timeout watchdog, bộ đếm PASS/FAIL và `$fatal`/`$finish`.
- Phần nội dung kịch bản để lại slot comment `// TODO: scenario` — **thiết kế kịch bản là việc của kỹ sư**.
- Tên tệp: `tb_<module>.v`. Nếu tệp đã tồn tại thì không ghi đè mà lưu thành `_v2`.

### 3. Kiểm tra coding rule nội bộ
Kiểm tra tĩnh theo các rule trong `references/lint_rules.md` và báo cáo vi phạm theo định dạng `tệp:dòng — rule — mô tả`.

## Kiểm chứng

- Nếu máy có cài `iverilog`, biên dịch tệp vừa tạo/sửa để kiểm tra cú pháp:
  `iverilog -g2012 -o /dev/null tb_x.v x.v` — nếu lỗi thì tự sửa và thử lại.
- Nếu không có iverilog, phải nêu rõ trạng thái "chưa kiểm chứng cú pháp" khi bàn giao.

## Không được làm

- Không tự ý kết luận về khả năng tổng hợp (synthesizability)/timing/CDC — đây là phạm vi của công cụ EDA và kỹ sư thiết kế.
- Không tự ý "cải tiến" logic hoạt động của RTL có sẵn. Chỉ dừng lại ở việc phân tích và tạo mã theo yêu cầu.
