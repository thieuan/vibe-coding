# Agent Skills mẫu thực tế ngành bán dẫn

Bộ sưu tập kỹ năng mẫu thực tế ngành bán dẫn trong chuyên đề `agent-skills/` (Truyền lại bí quyết cho AI — CLAUDE.md · Agent Skills).
Mỗi thư mục là một skill, thực chất chỉ gồm `SKILL.md` (sổ tay nghiệp vụ) + phụ lục tùy chọn `references/`.

## Cài đặt

Sao chép thư mục skill bạn muốn vào bên dưới `.claude/skills/` của dự án (thư mục làm việc) của bạn:

```
du_an_cua_toi/
└─ .claude/
   └─ skills/
      ├─ office-drm/
      ├─ csv-report/
      └─ ...
```

Prompt kiểm tra cài đặt:

> Hãy hiển thị danh sách các skill hiện có thể sử dụng.

Nếu thấy `csv-report` trong danh sách là đã sẵn sàng. Tiêu chí hoàn thành nhiệm vụ thực hành 1: khi tạo báo cáo từ `sample_data/`
sẽ gộp 36 dòng (12+12+12), 4 trường hợp FAIL (toàn bộ là ETCH-07, độ đồng đều vượt quá 3.0%). Ở nhiệm vụ 2, khi đổi giới hạn trên của độ đồng đều trong `csv-report/references/spec_table.md`
thành 3.5 thì sẽ còn 2 trường hợp FAIL (làm xong nhớ đổi lại về 3.0).

## Danh sách Skill

| Skill | Công việc thực hiện | Công cụ cốt lõi |
| --- | --- | --- |
| `office-drm` | Nguyên tắc bất di bất dịch khi xử lý tài liệu Office nội bộ (DRM) — quy tắc chung cho các skill khác | xlwings · win32com |
| `csv-report` | Gộp CSV đo lường chuẩn → Báo cáo năng suất hằng ngày (HTML) | pandas (tệp mới = tự do) |
| `drm-excel` | Đọc/ghi sổ cái Excel có DRM | xlwings (kèm giải pháp thay thế win32com) |
| `weekly-ppt` | Nhân bản và cập nhật PPT báo cáo tuần | win32com |
| `spec-doc` | Sửa đổi tài liệu đặc tả quy trình Word + lịch sử sửa đổi | win32com |
| `gds-inspect` | Thống kê và kiểm tra layout GDS/OASIS | klayout (pya) |
| `rtl-helper` | Tóm tắt cổng Verilog · Tạo TB · Kiểm tra rule nội bộ | Văn bản · iverilog (tùy chọn) |
| `tcad-sweep` | Tạo sweep input deck TCAD + trích xuất & tóm tắt I-V | Deck văn bản · CSV |
| `slide-deck` | Tạo slide thuyết trình (HTML/reveal.js) — kèm template tham chiếu | reveal.js (tham khảo chuyên đề `making-slides/`) |

## Dữ liệu thực hành

`sample_data/` chứa dữ liệu giả lập để bạn thực hành mà không cần dữ liệu nội bộ công ty:
3 tệp CSV đo lường (2 thiết bị × ngày), một module Verilog mini, và log I-V kiểu TCAD.

## Lưu ý

- Các skill xlwings / win32com (pywin32) **chỉ hoạt động thực tế trên máy tính có Windows + MS Office**.
- Tất cả giá trị spec, đường dẫn, con số trong ví dụ đều là giá trị giả định. Hãy sửa lại theo giá trị của nhóm bạn trước khi triển khai cho nhóm.
- Chỉ xử lý dữ liệu nội bộ công ty trong môi trường AI được công ty phê duyệt (tham khảo quy tắc bảo mật trong từng SKILL.md).
