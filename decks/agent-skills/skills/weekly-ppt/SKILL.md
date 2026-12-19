---
name: weekly-ppt
description: Nhân bản và cập nhật PPT báo cáo tuần dựa trên tệp tuần trước. Dùng khi có yêu cầu "báo cáo tuần", "slide weekly", "PPT hằng tuần". Với pptx nội bộ có sẵn chỉ sử dụng win32com (quy tắc office-drm).
---

# Tự động cập nhật PPT báo cáo tuần

Không thiết kế lại bằng code — **sao chép tệp tuần trước và chỉ thay thế giá trị**.
Định dạng của nhóm được bảo toàn 100%, và chỉ mở tệp pptx nội bộ có sẵn bằng win32com.

## Quy trình

1. Sao chép tệp tuần trước thành tên tệp tuần này: `bao_cao_tuan_W29.pptx → bao_cao_tuan_W30.pptx` (giữ nguyên bản gốc).
2. Mở bằng win32com:
   ```python
   import win32com.client
   ppt = win32com.client.Dispatch("PowerPoint.Application")
   pres = ppt.Presentations.Open(new_path, WithWindow=False)
   ```
3. **Slide 2 (Trang bìa/Header)**: Cập nhật số tuần và ngày tháng trong văn bản tiêu đề (`W29 (7/7~7/11)` → `W30 (…)`)
   ```python
   for shape in pres.Slides(2).Shapes:
       if shape.HasTextFrame and "W" in shape.TextFrame.TextRange.Text: ...
   ```
4. **Slide 3 (Bảng tổng hợp)**: Thay thế giá trị ô bằng số liệu tổng hợp tuần từ báo cáo hằng ngày mới nhất (đầu ra của csv-report).
   `shape.Table.Cell(r, c).Shape.TextFrame.TextRange.Text = value`
5. **Slide 4 (Biểu đồ xu hướng)**: Excel nhúng trong biểu đồ cũng phải cập nhật **thông qua COM** —
   ```python
   chart = pres.Slides(4).Shapes("Xu hướng năng suất").Chart
   wb = chart.ChartData.Workbook            # Excel mini nhúng bên trong (cấm parse trực tiếp)
   wb.Worksheets(1).Range("B10").Value = 94.1
   chart.Refresh()
   ```
6. Lưu rồi thoát: `pres.Save(); pres.Close(); ppt.Quit()` — Bắt buộc phải gọi Quit.

## Kiểm chứng (Bắt buộc)

- Kiểm tra đối chiếu xem tổng năng suất và số lượng lot trong bảng đã cập nhật có khớp với số liệu tổng hợp từ CSV nguồn hay không rồi báo cáo kết quả qua chat.
- Nếu có slide/shape nào không tìm thấy văn bản cần sửa, không tự ý bỏ qua mà phải báo cáo thành danh sách.

## Ghi chú bẫy thường gặp

- Bên trong biểu đồ PPT có ẩn một tệp Excel mini — chỉ truy cập thông qua `ChartData.Workbook`.
- Tìm shape theo tên (`Shapes("Xu hướng năng suất")`) an toàn hơn dùng chỉ số index. Nếu chưa có tên thì hãy đề xuất với người dùng đặt tên trước.
- Ô ghi chú đặc biệt và nhận xét để trống không điền — đó là phần việc của kỹ sư.
