# Git & GitHub tối thiểu cho Vibe Coding

Slide hội thảo Git & GitHub dành cho nhân sự không chuyên lập trình (Reveal.js, tệp đơn `index.html`).
**Không cần học thuộc lòng 0 lệnh nào** — toàn bộ cách sử dụng đều học qua **Prompt (giao việc bằng lời nói)** với các nền tảng Agent như Claude Code, OpenCode, còn lệnh thủ công chỉ giới thiệu nhỏ để tham khảo.

## Nội dung chính

| Chương | Nội dung | Hình thức |
| --- | --- | --- |
| CH 1 · Git, vừa đủ dùng | Tại sao cần quản lý phiên bản (bi kịch đặt tên tệp), điểm lưu (save point) của Vibe Coding, 6 khái niệm (Repository · Commit · Branch · Push · Pull · PR), Git vs GitHub | Lý thuyết |
| CH 2 · GitHub nội bộ | **Sự khác biệt giữa github.com và GitHub Enterprise nội bộ**, quy tắc 3 giây xác định nơi đưa lên, Thực hành 0–5 (Cấu hình → Commit đầu tiên → Push → Vòng lặp hằng ngày → Khôi phục → Branch/PR), đơn thuốc theo tình huống | Lý thuyết + Thực hành |
| CH 3 · Triển khai Web App của tôi | Khái niệm GitHub Pages, **chỉ dùng cách triển khai theo branch** (giả định môi trường nội bộ khó dùng Actions), Thực hành 6 (ứng dụng tĩnh) · Thực hành 7 (SPA cần build), sáu nguyên nhân khiến triển khai bị lỗi | Lý thuyết + Thực hành |
| Phụ lục | 3 cam kết bảo mật chung của chuỗi bài + thêm 1 quy tắc của deck này, Cheat sheet Prompt | — |

Tổng cộng 25 slide (một số được thu gọn trong chế độ cốt lõi), thời lượng khoảng 90 phút (Lý thuyết 30% + Thực hành 70%).
Deck này là **bản chuẩn về triển khai GitHub Pages** trong chuỗi bài — các deck khác chỉ tóm tắt triển khai trong 1 slide + gắn liên kết tới deck này.
Mỗi slide thực hành đều có đủ **Nội dung học · Tiêu chí hoàn thành (kiểm tra bằng mắt) · Khi bị kẹt**.

## ⚙️ Tùy biến theo công ty của bạn (Hướng dẫn tái sử dụng)

Địa chỉ GitHub nội bộ và tên công ty trong slide không bị hard-code mà dùng **biến**.
Chỉ cần sửa khối cấu hình ở đầu `index.html` (ngay dưới `<body>`) là toàn bộ slide sẽ tự cập nhật:

```js
window.SEMINAR_CONFIG = {
  COMPANY_NAME: 'Công ty chúng ta',     // Tên công ty hiển thị
  GHE_DOMAIN:   'github.company.net',  // Domain GitHub Enterprise nội bộ
  PAGES_HOST:   'pages.company.net',   // Host GitHub Pages nội bộ
};
```

Cũng có thể **ghi đè ngay bằng tham số URL** mà không cần sửa tệp (hữu ích vào ngày thuyết trình):

```
index.html?ghe=github.acme.net&pages=pages.acme.net&company=ACME
```

Danh sách kiểm tra trước buổi thuyết trình:

- [ ] Sửa `SEMINAR_CONFIG` theo giá trị của công ty (hoặc chuẩn bị tham số URL)
- [ ] Kiểm tra phương thức xác thực GitHub nội bộ (PAT / SSH / Credential Manager) — minh họa ở Thực hành 2
- [ ] Kiểm tra trên GHE nội bộ xem **tính năng Pages đã bật chưa** và định dạng URL của Pages — tiền đề cho Thực hành 6–7
- [ ] Thông báo đồ chuẩn bị cho người tham dự: cài đặt nền tảng Agent + đăng nhập GitHub nội bộ + thư mục thực hành

## Chạy và trình chiếu

- **Xem tĩnh**: Mở `index.html` bằng trình duyệt hoặc host tĩnh (GitHub Pages, v.v.) thì chỉ chạy phần slide.
- **Trình chiếu thực tế (kèm Live Q&A)**: Chạy từ thư mục gốc của repository

  ```bash
  npm run dev
  # Diễn giả:  http://localhost:8080/github/?present
  # Khán giả:  http://localhost:8080/github/
  ```

  Câu hỏi và phản hồi được nối liền trong một phiên thuyết trình duy nhất — chuyển sang deck khác cũng không bị ngắt (xem README ở thư mục gốc).

## Cheat sheet Prompt (bản phát cho học viên)

Tổng hợp các Prompt dùng trong bài thực hành. Dưới đây hãy thay `github.company.net` bằng domain GitHub nội bộ của công ty bạn.

| Tình huống | Hãy nói với Agent như sau |
| --- | --- |
| Bắt đầu | Hãy biến thư mục này thành git repository và commit với nội dung "phiên bản đầu tiên" |
| Kết nối + Tải lên | Hãy kết nối địa chỉ này làm remote và push lên: `https://github.company.net/id-cua-toi/repo` |
| Lưu hằng ngày | Hãy commit các thay đổi đến hiện tại cho gọn gàng rồi push lên giúp tôi |
| Kiểm tra trạng thái | Hãy tóm tắt xem hiện tại có những thay đổi nào chưa commit |
| Khôi phục | Hãy bỏ toàn bộ thay đổi sau commit cuối cùng và quay về trạng thái của commit đó |
| Quay về quá khứ | Cho tôi xem danh sách các commit gần đây. Tôi muốn quay lại phiên bản chạy ổn chiều hôm qua |
| Lấy về | Hãy kéo nội dung mới nhất từ remote repository về (pull) |
| Nhân bản | Hãy clone repository này giúp tôi: `https://github.company.net/team/repo` |
| Branch | Với tính năng mới, hãy tạo branch feature/○○ rồi làm việc trên đó |
| PR | Làm xong rồi. Hãy push lên và tạo Pull Request vào main giúp tôi. Điền luôn phần mô tả nhé |
| Xung đột | Bị xung đột (conflict) rồi. Hãy xử lý an toàn giúp tôi. Chỗ nào khó quyết định thì hỏi lại tôi |
| Triển khai (tĩnh) | Tôi sẽ đưa app này lên GitHub Pages (cách branch). Kiểm tra lỗi đường dẫn, sửa rồi commit và push giúp tôi |
| Triển khai (SPA) | Hãy cấu hình base path thành `/ten-repo/`, rồi push kết quả build (dist) lên branch gh-pages |
| Cập nhật triển khai | Hãy triển khai lại với nội dung đã sửa |
| SPA 404 | Trên Pages bấm tải lại trang bị lỗi 404. Hãy đổi sang hash routing hoặc áp dụng cách xử lý 404.html |
| Bảo mật | Trước khi commit, hãy kiểm tra xem có bị lọt secret (key, mật khẩu) không |
| Học hỏi | Hãy giải thích thao tác git bạn vừa làm theo cách dễ hiểu cho người mới bắt đầu |

## GitHub Pages — Tóm tắt cách triển khai theo branch

Giả định môi trường nội bộ khó dùng GitHub Actions, chỉ sử dụng cách **Deploy from a branch**.

**Ứng dụng tĩnh (trường hợp `index.html` nằm ở thư mục gốc của repository)**

1. Repository → `Settings` → `Pages`
2. Source: **Deploy from a branch**
3. Branch: `main` + `/(root)` → **Save**
4. Sau 1–2 phút, truy cập URL hiển thị

**SPA (ứng dụng cần build như React/Vite, v.v.)**

1. Cấu hình base path thành `/ten-repo/` (giao cho Agent làm)
2. Push kết quả build (`dist`) lên branch `gh-pages`
   (Thủ công: `npm run build && npx gh-pages -d dist`)
3. Trong phần cài đặt Pages, đổi Branch thành `gh-pages` + `/(root)`

**Khi triển khai bị lỗi — Nguyên nhân thường rơi vào một trong sáu trường hợp sau**

| Triệu chứng | Nguyên nhân · Cách xử lý |
| --- | --- |
| Truy cập địa chỉ bị 404 | Tệp đầu vào không phải `index.html`, hoặc branch/thư mục mà Pages đang trỏ tới bị sai |
| Màn hình trắng trơn · Mất style | Đường dẫn tuyệt đối như `/style.css` → đổi thành `./style.css` (app chạy dưới `/ten-repo/`). Nếu dùng Vite thì đặt `base: '/ten-repo/'` |
| Tải lại trang bị 404 (SPA) | Sao chép `index.html` thành `404.html` hoặc dùng hash routing |
| Không thấy thư mục bắt đầu bằng `_` | Tạo tệp `.nojekyll` rỗng ở thư mục gốc |
| Đã sửa nhưng vẫn như cũ | Chờ 1–2 phút để cập nhật + tải lại cứng `Ctrl+Shift+R` |
| Đồng nghiệp không mở được (nội bộ) | Pages nội bộ tuân theo quyền truy cập repository — mời vào hoặc chuyển sang Internal |

**Quy tắc URL**

- github.com: `https://id.github.io/ten-repo/` (tài khoản miễn phí chỉ dùng được ở repository Public — công khai toàn thế giới)
- GHE nội bộ: `https://pages.<domain-noi-bo>/id/ten-repo/`
  (Tùy cấu hình công ty mà có thể có dạng `https://<domain-noi-bo>/pages/id/ten-repo/`)

## Cam kết bảo mật (chung cho toàn chuỗi bài)

1. Bí mật công ty và dữ liệu thật chỉ dùng trên công cụ được công ty phê duyệt — nếu phân vân thì không đưa vào.
2. Không để lại API key hay mật khẩu trong code, hội thoại hay commit — nếu đã lọt thì phải cấp lại key mới chứ không chỉ xóa.
3. Chính sách của công ty luôn được ưu tiên cao hơn tài liệu này.

Chi tiết xem tại [`../security/`](../security/).

**Thêm một lưu ý riêng cho deck này**: Đưa `.env` và các tệp key vào `.gitignore` ngay trước commit đầu tiên, và luôn nhớ rằng Public repository và Pages là "đăng tải công khai" — kiểm tra kỹ xem có thông tin khách hàng hay số liệu chưa công bố trước khi đưa lên.
