---
name: office-drm
description: Quy tắc bắt buộc khi đọc hoặc chỉnh sửa tệp Excel (.xlsx) / PowerPoint (.pptx) / Word (.docx) nội bộ. Luôn tuân thủ quy tắc này trước khi thao tác với tài liệu Office trong môi trường DRM (mã hóa tài liệu). Áp dụng cho mọi tác vụ tệp Office như "mở Excel", "sửa PPT", "tài liệu Word".
---

# Nguyên tắc bất di bất dịch khi xử lý tài liệu Office nội bộ (DRM)

Tài liệu Office nội bộ công ty được mã hóa bằng DRM. Đối với các thư viện parse trực tiếp từng byte của tệp,
những tệp này trông giống như **dữ liệu mã hóa bị hỏng**. Ngược lại, **bản thân ứng dụng Excel/PowerPoint/Word
có quyền giải mã DRM**, nên chỉ cần tự động hóa ứng dụng (COM) để đọc và ghi.
Đây không phải là cách lách luật mà là đường dẫn chính thức có cấp quyền.

## Nguyên tắc bất di bất dịch (Không có ngoại lệ)

1. **.xlsx có sẵn** → Chỉ sử dụng `xlwings` hoặc `win32com`.
   - **Cấm** parse tệp trực tiếp bằng `pandas.read_excel()`, `openpyxl.load_workbook()`, v.v. (dữ liệu bị hỏng/lỗi).
2. **.pptx / .docx có sẵn** → Chỉ sử dụng `win32com`.
   - **Cấm** mở tệp nội bộ có sẵn bằng `python-pptx`, `python-docx`.
3. **Tạo tệp mới** thì tự do — `openpyxl`, `python-pptx`, `python-docx`, `matplotlib`, v.v. đều dùng được.
   (Vì DRM được áp dụng theo chính sách sau khi lưu, nên việc tạo mới vẫn dùng được thư viện chuẩn.)
4. Khi hoàn thành công việc, **bắt buộc phải đóng ứng dụng** (`app.quit()` / `Application.Quit()`).
   Nếu không, tệp sẽ bị giữ khóa khiến người tiếp theo không mở được.
5. Trước khi chỉnh sửa, hãy tạo **bản sao lưu**, và ghi log vị trí đã sửa (địa chỉ ô/số slide).
6. **Cấm** mọi nỗ lực gỡ bỏ DRM hoặc chuyển đổi định dạng để phá bỏ bảo vệ. Nếu không làm được thì báo cáo cho người phụ trách.

## Mẫu code cơ bản

```python
# Excel (khuyên dùng xlwings)
import xlwings as xw
app = xw.App(visible=False)
try:
    wb = app.books.open(r"C:\work\so_cai_nang_suat.xlsx")   # Excel tự giải mã DRM
    val = wb.sheets["Hàng tuần"].range("A1").expand().value
    wb.save()
    wb.close()
finally:
    app.quit()                                              # Bắt buộc mở khóa
```

```python
# PowerPoint / Word (win32com)
import win32com.client
ppt = win32com.client.Dispatch("PowerPoint.Application")
pres = ppt.Presentations.Open(r"C:\work\bao_cao_tuan.pptx", WithWindow=False)
# ... Chỉnh sửa ...
pres.Save(); pres.Close(); ppt.Quit()
```

## Lưu ý về hiệu năng

- Không đọc từng ô một bằng vòng lặp — hãy đọc một lần bằng `range(...).expand().value` (nhanh hơn trên 100 lần).
- Lời gọi COM khá chậm nên hãy giảm thiểu việc gọi lặp lại và xử lý dữ liệu ở phía Python.

## Bảo mật

- Chỉ xử lý nội dung tài liệu nội bộ trong môi trường AI được công ty phê duyệt. Cấm gửi ra dịch vụ bên ngoài.
