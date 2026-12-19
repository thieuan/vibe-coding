---
name: spec-doc
description: Sửa đổi tham số trong tài liệu đặc tả quy trình Word (.docx) và ghi lại lịch sử sửa đổi. Dùng khi có yêu cầu "cập nhật tài liệu đặc tả", "phản ánh vào tài liệu spec", "sửa đổi tài liệu đặc tả". Với docx nội bộ có sẵn chỉ sử dụng win32com (quy tắc office-drm).
---

# Sửa đổi tài liệu đặc tả quy trình

Tích hợp sẵn quy định quản lý tài liệu (lịch sử sửa đổi, đánh dấu rà soát, lưu sau khi phê duyệt) vào bên trong quy trình.
Chỉ mở tệp docx nội bộ có sẵn bằng win32com.

## Quy trình

1. Sao chép bản gốc → làm việc trên `..._revN+1_draft.docx` (bảo toàn bản gốc, suy luận số rev từ tên tệp/bảng lịch sử).
2. Mở bằng win32com:
   ```python
   import win32com.client
   word = win32com.client.Dispatch("Word.Application")
   word.Visible = False
   doc = word.Documents.Open(draft_path)
   ```
3. Tham số cần thay đổi phải thay thế **theo tọa độ ô trong bảng tương ứng, không dùng tìm/thay thế toàn bộ tài liệu**
   (cùng một con số có thể xuất hiện ở ngữ cảnh khác — tránh thay thế nhầm):
   ```python
   tbl = doc.Tables(2)                      # Bảng "Điều kiện quy trình"
   tbl.Cell(4, 3).Range.Text = "455 Å"
   ```
4. **Đánh dấu tô sáng** vào câu/ô đã thay đổi (dành cho người rà soát):
   `tbl.Cell(4,3).Range.HighlightColorIndex = 7  # Màu vàng`
5. Thêm dòng vào bảng 'Lịch sử sửa đổi': Ngày / Hạng mục sửa đổi / Lý do / Người lập.
6. **Dừng lại trước khi lưu**: Báo cáo danh sách các vị trí đã thay đổi (bảng · ô · giá trị trước→sau) qua chat,
   chỉ khi người dùng phê duyệt mới chạy `doc.Save()` → `doc.Close(); word.Quit()`.

## Kiểm chứng

- Kiểm tra xem số ô đã thay thế = số hạng mục được yêu cầu thay đổi hay không.
- Kiểm tra xem số rev cuối cùng trong bảng lịch sử sửa đổi có liên tục không (nếu bị nhảy số thì báo cáo).

## Không được làm

- Không lưu khi chưa có sự phê duyệt của người dùng (Bước 6 là cổng kiểm soát).
- Không viết lại câu mô tả làm thay đổi ý nghĩa kỹ thuật trong nội dung chính — chỉ dừng ở việc thay giá trị và ghi lịch sử.
