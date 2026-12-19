---
name: slide-deck
description: Tạo slide thuyết trình (HTML/reveal.js). Dùng khi có yêu cầu "slide", "tài liệu thuyết trình", "tài liệu chuyên đề", "tạo deck", "bài trình chiếu". Nếu cần PPT chuẩn nội bộ công ty thì không dùng skill này mà dùng nhóm weekly-ppt (win32com).
---

# Tạo slide thuyết trình (reveal.js một tệp HTML duy nhất)

Tạo slide thuyết trình bằng **một tệp `index.html` duy nhất không cần build** (reveal.js).
Không thiết kế theo cảm tính — tệp `template.html` đi kèm chính là tiêu chuẩn chất lượng thực tế.

## Quy trình

1. **Bắt đầu bằng cách sao chép template.** Sao chép `template.html` trong thư mục skill này
   thành `<thư_mục_thuyết_trình>/index.html` rồi chỉ thay thế phần nội dung.
   Vì các design token, component, animation và cấu hình Reveal đã có sẵn,
   không viết lại style từ đầu.
2. **Thống nhất mục lục trước.** Xác nhận chủ đề, khán giả và thời lượng thuyết trình,
   trình bày danh sách slide (mỗi tiêu đề một dòng) để được phê duyệt trước khi tiến hành.
   Cú pháp bố cục: Tiêu đề → Hook (đồng cảm/vấn đề) → Nội dung chính (theo cấp độ/từng bước) → Tóm tắt (3 dòng) → Q&A.
3. **Điền nội dung.** Tái sử dụng các component của template (`card`, `chip`, `pill`, `quote`,
   `flow`, `prompt-card`, `pre.code`, `grid-2/3`, `autoshow`).
4. **Tự kiểm chứng.** Trước khi báo cáo hoàn thành, hãy mở bằng trình duyệt (nếu được thì dùng Playwright)
   để kiểm tra toàn bộ slide: tràn chữ, đè phần tử, độ tương phản thấp, liên kết hỏng.
   Tự sửa lỗi trước khi báo cáo, và chỉ báo cáo những gì đã thực sự kiểm tra.

## Quy tắc slide (Phải có thể kiểm tra rạch ròi)

- Nội dung chính mỗi slide **không quá 6 dòng**. Nếu vượt quá thì tách sang slide mới.
- Tiêu đề **chỉ một dòng**. Chỉ nhấn mạnh từ khóa cốt lõi bằng `.grad` (gradient).
- Tối đa 6 card mỗi slide, tối đa 6 dòng mỗi bảng — tính theo màn hình trình chiếu (1280×800).
- Cuối mỗi `<section>`, thêm `<aside class="notes">` ghi chú diễn giả từ 1~3 câu.

## Design Token (Giống với template.html — không thay đổi)

| Token | Giá trị | Công dụng |
| --- | --- | --- |
| `--bg-0` | `#06080F` | Màu nền |
| `--accent` | `#9B82FF` | Tím — Nhấn mạnh chính |
| `--accent-2` | `#2BEAD0` | Xanh ngọc — Tích cực/Code |
| `--accent-3` | `#FF7A95` | Hồng — Cảnh báo/Vấn đề |
| `--accent-4` | `#FFD46B` | Vàng — Lưu ý/Phụ trợ |

Nếu được yêu cầu dùng màu nhận diện thương hiệu (CI) của công ty, chỉ thay đổi giá trị token trong `:root` và giữ nguyên các quy tắc còn lại.

## Không được làm

- Cấm thêm màu mới ngoài bảng màu. Cấm dùng light theme.
- Cấm dùng CDN font bên ngoài — giữ nguyên stack font hệ thống (dùng Pretendard nếu máy có cài).
- reveal.js trong template tạm thời trỏ tới CDN cho tiện. **Với bản chốt để thuyết trình, hãy tải reveal.js
  về cục bộ (`vendor/`) và thay thế liên kết CDN** — để dự phòng cho hội trường không có mạng.
- Cấm đưa vào công cụ build (như đóng gói npm) — giữ nguyên một tệp HTML duy nhất.
- Cấm báo cáo "Đã hoàn thành" khi chưa kiểm chứng.
