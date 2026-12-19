---
name: drm-excel
description: Đọc hoặc điền giá trị vào tệp Excel nội bộ có bảo mật DRM (sổ cái năng suất, bảng quản lý, v.v.). Dùng khi thao tác với xlsx nội bộ có sẵn như "sổ cái năng suất", "tổng hợp Excel", "điền vào Excel", "đọc sheet". Tiền đề là tuân thủ quy tắc của office-drm.
---

# Đọc/ghi sổ cái Excel có DRM

Các tệp xlsx nội bộ có sẵn **chỉ được truy cập thông qua ứng dụng Excel bằng xlwings** (nguyên tắc bất di bất dịch của skill `office-drm`).
Nếu mở trực tiếp bằng pandas/openpyxl sẽ bị lỗi vì là dữ liệu mã hóa DRM.

## Quy trình

1. **Sao lưu trước**: Tạo bản sao `ten_goc_bak_MMDD.xlsx` (dùng shutil.copy — sao chép ở cấp độ tệp thì OK).
2. Mở bằng xlwings:
   ```python
   import xlwings as xw
   app = xw.App(visible=False)
   try:
       wb = app.books.open(path)          # Excel tự giải mã DRM
       sht = wb.sheets["Hàng tuần"]
       data = sht.range("A1").expand().value   # Đọc khối lượng lớn trong một lần
       # ... Xử lý trong Python ...
       sht.range("B14").value = new_row        # Ghi cũng theo từng khối
       wb.save()
       wb.close()
   finally:
       app.quit()                          # Mở khóa — bắt buộc kể cả khi có ngoại lệ
   ```
3. **In ra log** địa chỉ ô đã sửa và giá trị trước→sau, sau đó yêu cầu người dùng xác nhận.

## Giải pháp thay thế win32com (khi không có xlwings)

```python
import win32com.client
xl = win32com.client.Dispatch("Excel.Application")
xl.Visible = False
wb = xl.Workbooks.Open(path)
val = wb.Worksheets("Hàng tuần").Range("A1").CurrentRegion.Value
wb.Save(); wb.Close(); xl.Quit()
```

## Ghi chú bẫy thường gặp (mồ hôi và nước mắt của người đi trước)

- Nếu quên `app.quit()`, tiến trình Excel ẩn sẽ khóa tệp → Bắt buộc dùng `try/finally`.
- Cấm lặp từng ô một — giao tiếp qua lại COM rất chậm nên 1.000 ô sẽ mất vài phút. Hãy xử lý theo khối.
- Ô ngày tháng trả về kiểu datetime. Không so sánh bằng chuỗi mà so sánh bằng `.date()`.
- Nếu ghi giá trị vào khối ô đã gộp (merged cells), chỉ ô trên cùng bên trái được cập nhật — cần xác định chính xác địa chỉ vùng gộp của biểu mẫu sổ cái.

## Không được làm

- Cấm tìm cách gỡ bỏ DRM hoặc chuyển đổi sang định dạng khác để phá bỏ bảo vệ.
- Không ghi đè giá trị lên các ô công thức của sổ cái (phải bảo toàn công thức).
