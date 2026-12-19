# Thiết kế Giấy nhớ Câu hỏi Trực tiếp (Live Q&A)

## Mục tiêu

Bổ sung tính năng hỏi đáp và phản hồi theo thời gian thực vào `index.html` (slide tệp đơn Reveal.js).

- **Trên GitHub Pages** (host tĩnh): vẫn hoạt động thuần túy như slide bình thường như hiện tại. Vì không có backend nên tính năng Q&A được tắt hoàn toàn, không làm thay đổi bất kỳ hành vi nào sẵn có.
- **Khi trình chiếu thực tế**: diễn giả chạy một web server tạm thời trên máy cục bộ bằng `npm run dev`, rồi mở chính tệp `index.html` đó qua server này thì các tính năng gửi câu hỏi, bình chọn, phản hồi và đồng bộ slide sẽ hoạt động theo thời gian thực. Sau khi kết thúc buổi thuyết trình, chỉ cần tắt server là xong (không lưu trữ bền vững).

Một tệp `index.html` duy nhất phục vụ cả hai chế độ. Không tạo bước build riêng hay tệp tách nhánh.

## Ngoài phạm vi (Out of scope)

- Kiểm duyệt câu hỏi (duyệt trước) — nút "Xóa tất cả" của diễn giả là đủ.
- Lưu trữ bền vững (DB, ghi tệp) — lưu trong bộ nhớ (in-memory) là đủ. Kết thúc buổi thuyết trình = xóa trạng thái.
- Hoạt động thời gian thực trên GitHub Pages (cloud backend) — đã chốt trong bước brainstorming là chỉ chạy cục bộ.
- Tạo mã QR — diễn giả chia sẻ trực tiếp LAN URL được in ra trên console.
- Đồng bộ slide theo chiều dọc (vertical stack) — deck hiện tại có 52 section đều nằm ngang (flat) nên chỉ cần đồng bộ `indexh` (đã xác nhận, không có `<section>` lồng nhau).

## Kiến trúc

```
                 ┌───────────────────────────┐
 GitHub Pages ──▶│  index.html (Tĩnh)         │  /qa/health thất bại → Tắt lớp Q&A
                 └───────────────────────────┘

                 ┌───────────────────────────┐      ┌─────────────────────┐
 npm run dev ───▶│  server.js (Node http)     │◀────▶│ index.html (Kết nối SSE)│
                 │  - Phục vụ tĩnh (/)        │      │  Chế độ diễn giả / khán giả│
                 │  - /qa/* REST + SSE        │      └─────────────────────┘
                 │  - state trong bộ nhớ      │
                 └───────────────────────────┘
```

## Server (`server.js`)

Chỉ dùng module `http` tích hợp sẵn của Node, 0 dependency. Tuân theo cách tiếp cận zero-dependency giống dự án tham chiếu (`vibe-coding-live-slides`).

### Biến môi trường

| Biến | Mặc định | Mô tả |
|---|---|---|
| `PORT` | `8080` | Cổng server |
| `PRESENT_KEY` | `change-me` | Khóa xác thực diễn giả |

### Trạng thái trong bộ nhớ

```js
const state = {
  slide: 0,                            // indexh hiện tại (diễn giả cập nhật)
  questions: [],                       // { id, text, name, ts, votes }
  reactions: { up: 0, confused: 0 },   // Bộ đếm tích lũy
};
let nextQuestionId = 1;
```

### Các route

| Method | Đường dẫn | Xác thực | Mô tả |
|---|---|---|---|
| GET | `/` | - | Phục vụ `index.html` |
| GET | `/qa/health` | - | `{ ok: true }` — dùng để client phát hiện backend |
| GET | `/qa/events` | - | Luồng SSE. Ngay khi kết nối gửi `event: snapshot` kèm toàn bộ `state` |
| POST | `/qa/questions` | - | body `{ text, name }` → đăng câu hỏi, phát `event: question` |
| POST | `/qa/questions/vote` | - | body `{ id }` → tăng số bình chọn +1, phát `event: vote` |
| POST | `/qa/react` | - | body `{ kind: 'up'|'confused' }` → tăng bộ đếm +1, phát `event: react` |
| POST | `/qa/slide` | Khóa diễn giả | body `{ h }` → cập nhật `state.slide`, phát `event: slide` |
| POST | `/qa/clear` | Khóa diễn giả | Xóa toàn bộ câu hỏi, phát `event: clear` |

Xác thực diễn giả: khớp một trong hai: query `?key=<PRESENT_KEY>` hoặc header `x-present-key`, nếu không trả về 403.

### Kiểm tra đầu vào (cùng mức với dự án tham chiếu)

- `text`: sau khi trim tối đa 280 ký tự, chuỗi rỗng trả về 400.
- `name`: sau khi trim tối đa 24 ký tự, nếu trống đặt là `'Ẩn danh'`.
- Nếu request body vượt quá 1MB thì ngắt kết nối (flood guard).
- `kind` nếu không phải `'confused'` thì đều xử lý là `'up'`.

### Log khi khởi động

Khi server khởi động, in ra console nội dung sau:

```
Live Q&A running:
  Diễn giả: http://localhost:8080/?present=change-me
  Khán giả: http://localhost:8080/          (Cùng Wi-Fi: http://<LAN-IP>:8080/)
```

Tìm địa chỉ IPv4 non-internal đầu tiên bằng `os.networkInterfaces()` để hiển thị LAN IP.

## Client (khối thêm vào `index.html`)

Thêm một khối `<style>` + `<script>` ngay trước `</body>`. Không chỉnh sửa markup/style/script của các slide hiện có.

### Phát hiện backend

```js
fetch('/qa/health', { signal: AbortSignal.timeout(800) })
  .then(r => r.ok && r.json())
  .then(d => { if (d && d.ok) initLiveQa(); })
  .catch(() => {}); // GH Pages, file://, chưa chạy server, v.v. → không làm gì cả
```

Nếu `initLiveQa()` không được gọi thì các phần tử DOM liên quan đến Q&A hoàn toàn không được tạo — đảm bảo hoạt động giống 100% bản triển khai GH Pages.

### Phân biệt chế độ

Phân biệt diễn giả/khán giả dựa vào sự tồn tại của tham số query `?present=<key>`.

```js
const params = new URLSearchParams(location.search);
const PRESENT_KEY = params.get('present');
const IS_PRESENTER = !!PRESENT_KEY;
```

### Đồng bộ slide

- Diễn giả: `Reveal.on('slidechanged', e => postSlide(e.indexh))`.
- Khán giả: khi nhận sự kiện SSE `slide` → nếu `following` là true thì gọi `Reveal.slide(h)`.
- Trên UI khán giả có nút bật/tắt "🔗 Theo dõi diễn giả ON/OFF", mặc định là ON. Nếu khán giả tự chuyển slide bằng bàn phím hoặc vuốt (phát hiện qua `Reveal.on('slidechanged', ...)`) thì tự động chuyển `following = false` — để sự kiện `slide` tiếp theo từ diễn giả không kéo khán giả quay lại ngay khỏi màn hình họ vừa chuyển tới. Khi bật lại nút này, slide sẽ lập tức nhảy về slide hiện tại của diễn giả.

### Giấy nhớ câu hỏi (`.qa-note`)

- Khi có câu hỏi mới được gửi/nhận, thẻ giấy nhớ xuất hiện ở vị trí ngẫu nhiên trên màn hình, xoay nhẹ, và mờ dần rồi biến mất sau 14 giây.
- Màu sắc xoay vòng theo `id` câu hỏi dựa trên các biến theme hiện có (`--accent`, `--accent-2`, `--accent-3`, `--accent-4`).
- Trên thẻ hiển thị biệt danh, nội dung câu hỏi, nút bình chọn 👍 (kèm số lượt). Khi nhấn sẽ gọi `/qa/questions/vote`.
- Trên màn hình diễn giả có thêm bảng "Lịch sử câu hỏi" có thể bật/tắt: sắp xếp toàn bộ câu hỏi theo số lượt bình chọn, kèm nút "Xóa tất cả" (hiện hộp thoại xác nhận rồi gọi `/qa/clear`).

### Phản hồi (👍/🤔)

- Hai nút ở thanh dock phía dưới màn hình khán giả. Khi nhấn gọi `/qa/react`.
- Trên mọi màn hình hiển thị hiệu ứng emoji bay từ dưới lên + huy hiệu bộ đếm tích lũy ở phía trên.

### Biệt danh

- Khi khán giả truy cập lần đầu, hiện modal nhập biệt danh (1 lần), lưu vào `localStorage['qa_nickname']`. Nếu bỏ qua thì dùng `'Ẩn danh'`.

### Kết nối lại SSE

- Trình duyệt tự động kết nối lại `EventSource` nên không cần logic riêng. Chỉ cần dùng `onopen`/`onerror` để hiển thị một chấm nhỏ báo trạng thái kết nối.

## Danh sách tệp thay đổi

| Tệp | Thay đổi |
|---|---|
| `server.js` | Tạo mới |
| `package.json` | Tạo mới — `scripts.dev = "node server.js"`, `scripts.start` là bí danh tương tự, không có dependency |
| `index.html` | Thêm khối Q&A ngay trước `</body>`, thêm 1 hook `Reveal.on('slidechanged', ...)` |
| `README.md` | Thêm mục hướng dẫn chạy "Chế độ thuyết trình cục bộ" |
| `.gitignore` | Nếu cần (hiện chưa có — vì trở thành dự án Node nên thêm dòng `node_modules/`. Dù không có dependency nên thực tế không tạo ra thư mục này, nhưng thêm để dự phòng cho sau này) |

## Kế hoạch kiểm thử

1. Khởi động `node server.js` rồi mở 2 tab trình duyệt: `http://localhost:8080/?present=change-me` (diễn giả), `http://localhost:8080/` (khán giả).
2. Ở tab khán giả gửi câu hỏi → kiểm tra giấy nhớ xuất hiện trên cả hai tab và được cập nhật vào bảng "Lịch sử câu hỏi" ở tab diễn giả.
3. Ở tab khán giả nhấn phản hồi 👍 → kiểm tra bộ đếm tăng và có hiệu ứng emoji.
4. Ở tab diễn giả chuyển slide bằng phím mũi tên → kiểm tra tab khán giả ở trạng thái đang theo dõi ON tự động chuyển theo.
5. Ở tab khán giả tự chuyển slide → kiểm tra tự động chuyển sang OFF, nhấn bật lại thì nhảy về đúng slide của diễn giả.
6. Mở trực tiếp tệp `index.html` không qua server (`file://`) → kiểm tra hoàn toàn không có UI nào liên quan đến Q&A xuất hiện (xác minh tương đương hành vi GH Pages).
7. Gọi POST `/qa/slide` không có khóa diễn giả → kiểm tra trả về 403.

## Nguyên tắc xử lý lỗi

- Client: việc phát hiện backend thất bại được xem là "chế độ tĩnh bình thường" chứ không phải ngoại lệ — không ghi log lỗi.
- Server: JSON body không hợp lệ được xử lý thành đối tượng rỗng rồi trả về 400 ở bước kiểm tra trường bắt buộc của từng route (cùng mẫu với dự án tham chiếu).
