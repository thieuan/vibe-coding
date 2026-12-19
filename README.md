# vibe-coding

Bộ slide hội thảo Vibe Coding (Reveal.js, mỗi thư mục một tệp `index.html` duy nhất, không cần build).

`index.html` ở thư mục gốc là trang tổng quan (hub) giới thiệu toàn bộ hội thảo, còn từng chuyên đề nằm trong thư mục theo chủ đề:

| Khu vực | Thư mục | Nội dung |
| --- | --- | --- |
| 00 Trải nghiệm nhanh | `use-cases/` | Vibe Coding làm được cả việc này — Hướng dẫn ứng dụng theo tình huống trong 5 phút (Quay số trúng thưởng · Excel → Dashboard thời gian thực · Báo cáo tuần cho trưởng nhóm · Tổng hợp hoạt động tuần cho lập trình viên · Bảng kê đơn theo tình huống). **Deck có lời dẫn (narration)** — xem phần "Lời dẫn" bên dưới |
| Lộ trình cốt lõi 1 | `setup/` | Tiết 0 — Cài đặt & Thao tác cơ bản (Thiết lập môi trường · Đăng nhập · Cuộc hội thoại đầu tiên · Esc · @ · Chế độ phân quyền · Lệnh · Chọn model · Top 5 xử lý sự cố) |
| Lộ trình cốt lõi 2 | `intro/` | Vibe Coding là gì? (Hội thảo nhập môn gốc — Tại sao · Là gì) |
| Lộ trình cốt lõi 3 | `workshop/` | Workshop thực hành Vibe Coding (Thực hành tùy chọn lộ trình 90 phút · 3 giờ · 8 giờ · 11 công thức công việc · Nhánh chuyên sâu — tài liệu hướng dẫn giảng viên xem `workshop/README.md`) |
| 01 Kiến thức cơ bản | `prompt/` | Cách giao việc cho AI — Prompt Engineering (Khung 3 yếu tố · 8 mẫu · Bản chuẩn về vòng lặp tinh chỉnh: công thức phản hồi · câu khôi phục theo triệu chứng) |
| 01 Kiến thức cơ bản | `ui-ux/` | Từ điển thuật ngữ UI/UX cho Vibe Coder (Tên thành phần · Nguyên lý bố cục · Bảng dữ liệu · UX Writing · Dark Mode · Kiểm tra trước khi hoàn thiện · Quiz đoán tên + Cheat sheet trực quan `ui-ux/cheatsheet.html`) |
| 01 Kiến thức cơ bản | `github/` | Git & GitHub tối thiểu cho Vibe Coding (Bản chuẩn về triển khai GitHub Pages) |
| 01 Kiến thức cơ bản | `debugging/` | Càng sửa càng rối — Debug cùng AI (Tái hiện · Giả thuyết · Mỗi lần một việc · Đơn thuốc cho lỗi thường gặp trong nội bộ · Tệp thực hành `debugging/lab/`) |
| 02 Đi sâu hơn | `context/` | Context — Bàn làm việc của AI Agent |
| 02 Đi sâu hơn | `knowledge/` | Cách dạy kiến thức cho LLM (LLM Wiki · RAG · Knowledge Graph · Ontology · 5 bài thực hành) |
| 02 Đi sâu hơn | `verification/` | Cách tin tưởng code AI viết — Kiểm chứng & Testing (Thang kiểm chứng · Cách tin tưởng số liệu phân tích · TDD · AI Review · Eval) |
| 02 Đi sâu hơn | `orchestration/` | Subagent & Orchestration (Cô lập Context · Fan-out song song · Pipeline · Workflow) |
| 02 Đi sâu hơn | `security/` | AI trong môi trường doanh nghiệp — Bảo mật & Quản trị (Bản chuẩn 3 cam kết bảo mật `#/promises` · Đường đi dữ liệu · Prompt Injection · Phân quyền · Thực hành chặn tệp nhạy cảm) |
| 03 Tự tay thực hành | `agent-skills/` | Truyền lại bí quyết cho AI — CLAUDE.md · Agent Skills (Bản chuẩn nâng cấp giải thích lặp lại thành tệp + ví dụ thực tế ngành bán dẫn, bộ skill mẫu `agent-skills/skills/`) |
| 03 Tự tay thực hành | `making-slides/` | Làm slide thuyết trình bằng Vibe Coding (Neo tham chiếu · Phản hồi theo tọa độ + triệu chứng · Tự kiểm tra — phần CLAUDE.md & Skills xem tại `agent-skills/`, kèm skill mẫu `slide-deck`) |
| 03 Tự tay thực hành | `automation/` | Để công cụ tự chạy — Kết nối · Lịch chạy · Chia sẻ nhóm |
| 03 Tự tay thực hành | `herdr/` | herdr — Điều khiển nhiều Agent cùng lúc trên một màn hình Terminal (space → tab · hiển thị trạng thái) |
| Ngoại truyện | `film/` | Vibe Coding — Phim ngắn 10 phút (Hình ảnh chuyển động theo từng cảnh · WebGL 2 · Mã nguồn `film/src/`, build bằng `node film/build.mjs`) |
| Ngoại truyện | `forChildren/` | Tự làm game của riêng mình (Trẻ em × Phụ huynh) |
| Ngoại truyện | `ai-map/` | Bản đồ ngành AI — 2026.11 (Chiến lược của từng phe — tách từ phụ lục deck nhập môn, cập nhật theo quý) |

**Lộ trình cốt lõi chỉ có ba phần**: `setup/` (40 phút) → `intro/` (60 phút) → `workshop/` (90 phút · 3 giờ · 8 giờ). Có thể xem `use-cases/` (5 phút) để trải nghiệm nhanh trước khi bắt đầu.
Các deck chuyên sâu không phải giáo trình bắt buộc học tuần tự, mà là **đơn thuốc theo triệu chứng** để mở xem khi gặp vướng mắc trong công việc —
mục "Khi gặp vướng mắc — Tìm theo triệu chứng" trên trang hub sẽ dẫn thẳng từ triệu chứng → deck tương ứng, và "Tóm tắt trong 1 trang" cô đọng toàn bộ chuỗi bài thành 9 dòng.

**Quy tắc bản chuẩn (Single Source of Truth)**: Khi cùng một khái niệm xuất hiện ở nhiều deck, chỉ trình bày chi tiết tại deck bản chuẩn, các deck khác chỉ tóm tắt 1 trang + gắn liên kết —
Vòng lặp tinh chỉnh → `prompt/` · CLAUDE.md & Skills → `agent-skills/` · Triển khai Pages → `github/` · Lệnh, chế độ phân quyền, model → `setup/` ·
Debug → `debugging/` · Kết nối & chạy định kỳ → `automation/` · Cam kết bảo mật → `security/`.

**Những nơi cần sửa đồng bộ khi thay đổi danh sách**: `assets/decks.js` (danh sách nguồn duy nhất — bảng điều khiển diễn giả và thẻ OG đều đọc từ đây) · `index.html` ở thư mục gốc (thẻ bài · bảng màu · dữ liệu có cấu trúc) ·
`npm run sitemap` (tạo lại `sitemap.xml` từ `decks.js` và ngày git) · bảng `OG` trong `assets/og-deck.html` → `npm run og` · bảng này.

### Template dùng chung — Thanh công cụ và Giao diện (`assets/deck.js` · `assets/deck.css` · `assets/theme.js`)

Menu ở góc trên bên phải chỉ được tạo tại một nơi là `deck.js`. Thứ tự luôn là **Mục lục · Trang chủ chuỗi bài · Giao diện · Toàn màn hình**,
còn kiểu dáng của số trang, mũi tên và thanh tiến trình nằm trong `deck.css`. Không viết lại các nút hay style tương tự trong HTML của từng deck (`npm test` sẽ kiểm tra việc này).

```html
  …sau thẻ <style> cuối cùng…
  <link rel="stylesheet" href="../assets/deck.css">
  <script src="../assets/theme.js"></script>
</head>
…
<script src="../vendor/reveal/reveal.js"></script>
<script src="../assets/core.js"></script>   <!-- Chỉ với deck có sử dụng -->
<script src="../assets/deck.js"></script>   <!-- Trước Reveal.initialize() -->
```

- **Nút riêng của từng deck** được viết trong `<template id="deckTools">`. Nút sẽ gắn vào bên trái mục lục nên vị trí các nút dùng chung không bị thay đổi.
  Nếu thêm `data-menu`, nút sẽ thu gọn vào menu `⋯` (ví dụ: `intro/`).
- **Sáng/Tối (Light/Dark)**: Chuyển đổi bằng nút bấm hoặc phím `T`. Mặc định là chế độ tối, lựa chọn (`localStorage.vibe-theme`) được giữ xuyên suốt mọi deck.
  `?theme=light` · `?theme=dark` chỉ áp dụng cho màn hình hiện tại và không lưu lại. Diễn giả và khán giả tự chọn chế độ riêng.
- **Chỉ cần viết một bộ màu cho chế độ tối.** Ở chế độ sáng, `theme.js` sẽ tự chuyển đổi màu trong `<style>`, `style=""` và SVG sao cho phù hợp với chữ, nền, viền và bóng đổ.
  Ở chế độ tối thì không đụng vào bản gốc. Chỉ dùng các cách dưới đây khi chuyển đổi tự động chưa đủ:

  | Tình huống | Cách xử lý |
  | --- | --- |
  | CSS của màn hình ví dụ không được đổi màu | Bọc trong `/* @keep-colors */` … `/* @end-keep */` |
  | `style=""` · màu SVG bên trong | Gắn `data-keep-colors` vào phần tử, nếu nhiều thì dùng `<html data-keep-in=".uic, .demo">` |
  | Màu khác chỉ áp dụng ở chế độ sáng | `html[data-theme="light"] .foo { … }` (không bị chuyển đổi) |
  | Canvas nền trong suốt | `class="theme-invert"`. Muốn tự chọn màu thì dùng `VibeTheme.get()` và sự kiện `vibe:theme` |
  | CSS nhúng qua thẻ link như `assets/*.css` | Không tự động chuyển đổi nên phải viết trực tiếp màu cho chế độ sáng |
  | Deck vốn có nền sáng (`forChildren/`) | `<style data-theme-skip>` + tự viết quy tắc chế độ sáng (bầu trời đêm → bầu trời ngày) |

- **Cỡ chữ nội dung**: Các slide ít chữ dùng `<section style="--fit: 1.2">` để chỉ phóng to phần nội dung (cỡ tiêu đề giữ nguyên ở mọi slide). Chỉ áp dụng cho slide được bọc bởi `.vfill`.
  Nếu chỉnh sửa slide làm nội dung bị tràn, hãy giảm giá trị hoặc xóa thuộc tính này.
- `film/` là video WebGL thiết kế cho màn hình tối nên không dùng thanh công cụ và giao diện chung.

### Chỉ xem phần cốt lõi (`assets/core.js` · `assets/core.css`)

Giải pháp cho vấn đề deck quá dài khiến người xem ngại đọc. Không xóa slide mà chỉ thu gọn lại.

- Các slide lý thuyết nền tảng, ví dụ, tham khảo gắn `<section data-depth="extra">` — sẽ được ẩn ở chế độ cốt lõi.
- **Tóm tắt 3 phút** ngay sau slide đầu tiên gắn `<section class="tldr" data-depth="summary">` — 3 dòng kết luận + Prompt dùng ngay + hướng dẫn mở rộng lại. Chỉ hiện ở chế độ cốt lõi.
- Trên trang công khai và `file://`, mặc định là **chế độ cốt lõi**, có nút chuyển ở góc dưới bên trái để mở toàn bộ (lựa chọn lưu vào `localStorage.vibe-depth` và quay lại đúng slide đang xem).
- Khi trình chiếu thực tế (chạy qua `server.js`), `?present`, hoặc in (`?print-pdf`), **luôn ở chế độ toàn bộ** — số thứ tự slide giữa diễn giả và khán giả phải khớp nhau để việc theo dõi không bị lệch. Muốn ép chọn chế độ thì dùng `?core` / `?full`.
- Cách gắn vào deck: thêm `<link rel="stylesheet" href="../assets/core.css">` trong `<head>`, và `<script src="../assets/core.js"></script>` ngay sau `reveal.js` (trước `Reveal.initialize`).
- Các deck áp dụng: prompt · ui-ux · github · debugging · context · knowledge · verification · orchestration · security · agent-skills · making-slides · automation · herdr · ai-map. (`setup`, `intro`, `workshop`, `forChildren` là các deck theo dõi xuyên suốt từ đầu đến cuối nên không thu gọn.)

### Màn hình đầu tiên — Cảnh Build (Root `index.html`)

Phần hero trình diễn trực tiếp "khoảnh khắc một dòng Prompt biến thành trang web". Chuyển động chỉ diễn ra một lần khi dựng cảnh và khi có tương tác chạm, dựng xong sẽ đứng yên.

- **Cảnh Build** (1 lần ở lượt truy cập đầu tiên mỗi phiên): Terminal ở giữa màn hình gõ Prompt theo đúng từng bước bộ gõ IME,
  ngay khoảnh khắc `● Write(index.html)`, hàng nghìn hạt ánh sáng tuôn ra từ Terminal và lắp ghép thành tiêu đề khổng lồ "Vibe Coding".
  Các lời gọi công cụ `Update` tiếp theo gõ nhịp để dựng tiếp phụ đề, câu dẫn và nút bấm. Nhấn phím bất kỳ, click hoặc cuộn chuột sẽ bỏ qua ngay để hiện trạng thái hoàn chỉnh.
- Xem lại: Nhấn `↻ Build lại` ở phần hero, chọn "Xem lại cảnh build" trong bảng lệnh, hoặc thêm `?intro`. Nếu truy cập bằng hash (`#board`, v.v.) thì không phát cảnh này.
- Ở trạng thái bình thường, tiêu đề là chữ DOM thật. Chỉ vùng con trỏ đi qua mới tan thành hạt rồi tụ lại (hiệu ứng thấu kính), click/chạm sẽ nổ tung rồi gom lại,
  và khi cuộn chuột ra khỏi hero, chữ hóa thành hạt bay tản lên trên. Cứ 50 hạt lại có 1 ký tự code như `{ } < / ;`.
- Máy cấu hình thấp: Nếu ít nhân CPU hoặc RAM thấp sẽ giảm số lượng hạt; nếu khung hình khi bay bị chậm sẽ chỉ vẽ một nửa. Chọn "Tắt hoạt ảnh" sẽ chỉ hiển thị màn hình tĩnh hoàn chỉnh.
- Font của tiêu đề và phụ đề là tập con vài KB chỉ trích xuất các ký tự dùng cho hero từ Pretendard Variable (`assets/home-fonts.css`, kèm JetBrains Mono).
  **Nếu sửa nội dung chữ hero (phần tử `data-display`) thì phải tạo lại tệp font này** — nếu không, các ký tự thiếu sẽ bị lẫn font hệ thống:

  ```bash
  pip install fonttools brotli
  python3 scripts/build-home-fonts.py
  ```

Trang web công khai: **https://vibe-coding.thieuan.com/**

Custom domain của GitHub Pages được ghi trong tệp `CNAME` ở thư mục gốc. Vì trang được phục vụ từ root của domain nên không thêm tiền tố `/vibe-coding/` vào URL.

## Chạy và trình chiếu

- **Xem tĩnh (GitHub Pages)**: Host trực tiếp repository dưới dạng tĩnh. Chỉ chạy phần slide, không có tính năng hỏi đáp/phản hồi.
- **Trình chiếu thực tế (Nền tảng trình chiếu tích hợp)**:

  ```bash
  npm run dev        # http://localhost:8080
  # Đổi cổng: PORT=9000 npm run dev
  ```

  Diễn giả chỉ cần **mở một URL duy nhất**:

  | Vai trò | Địa chỉ | Chức năng |
  | --- | --- | --- |
  | Diễn giả | `http://localhost:8080/present/` | Chọn bài thuyết trình · Bảng câu hỏi · Thống kê phản hồi · Hướng dẫn link cho khán giả |
  | Khán giả | `http://<IP-diễn-giả>:8080/live` | Tự động kết nối vào bài đang trình chiếu · Màn hình chờ nếu chưa bắt đầu |

  Khi diễn giả nhấn **`Bắt đầu trình chiếu →`** trên thẻ bài trong bảng điều khiển, deck đó sẽ mở ở chế độ `?present`,
  và màn hình khán giả đang theo dõi cũng tự động chuyển sang cùng deck đó. Ngay cả khi chuyển sang bài khác giữa buổi,
  **câu hỏi, bình chọn và emoji vẫn tiếp tục nối liền trong một phiên duy nhất** (không bị chia phòng theo từng deck).

  **Diễn giả chỉ dùng một tab duy nhất.** Bảng điều khiển ↔ màn hình diễn giả chuyển qua lại trên cùng một tab — nhấn thẻ trên bảng điều khiển
  sẽ chuyển thẳng sang deck, nhấn `🎛️ Bảng điều khiển diễn giả` trên thanh diễn giả sẽ quay lại bảng điều khiển.
  Khi quay lại deck đang trình chiếu, hệ thống sẽ trở về đúng slide đang xem chứ không quay về trang đầu.
  Lý do không mở tab mới là vì nếu còn sót tab `?present` của một deck đã kết thúc, chỉ cần vô tình nhấn phím mũi tên ở tab đó là cả phiên sẽ bị kéo ngược về deck cũ và kéo toàn bộ khán giả theo.

  Link cho khán giả chỉ cần duy nhất `/live`, nên mỗi lần đổi bài không cần đọc lại địa chỉ mới.
  Nút `Sao chép` trong bảng điều khiển sẽ sao chép nguyên địa chỉ LAN có thể truy cập từ cùng mạng Wi-Fi.
  Khán giả vào trước khi bắt đầu sẽ đợi ở màn hình chờ, và ngay khi diễn giả mở deck đầu tiên
  thì màn hình khán giả tự động chuyển theo — có thể gửi link trước giờ bắt đầu.

  Có thể mở trực tiếp từng deck riêng lẻ — `/<thư-mục>/?present` (diễn giả) · `/<thư-mục>/` (khán giả).
  Thư mục bài thuyết trình mới (có tệp `index.html` ở cấp cao nhất) sẽ được định tuyến tự động mà không cần sửa code server,
  và thêm một dòng vào `assets/decks.js` là sẽ hiện trong danh sách của bảng điều khiển diễn giả.

  `?present` chỉ dùng để phân biệt giao diện chứ không có mật khẩu riêng — vì đằng nào cũng lộ trên URL nên đã bỏ mật khẩu để tránh cảm giác bảo vệ giả.

  Khi kết thúc buổi thuyết trình, tắt server (Ctrl+C) thì toàn bộ lịch sử câu hỏi/phản hồi sẽ biến mất (không lưu trữ bền vững).

### Cấu trúc Live Q&A

| Tệp | Vai trò |
| --- | --- |
| `server.js` | Phiên trực tiếp duy nhất (deck hiện tại · slide · câu hỏi · phản hồi) và phát SSE |
| `assets/qa.js` | Client Q&A dùng chung cho mọi deck — việc nhận diện `?present` cũng chỉ thực hiện tại đây |
| `assets/qa.css` | Style cho giấy nhớ (sticky note) · thanh dock · thanh diễn giả |
| `assets/decks.js` | Danh sách bài thuyết trình mà bảng điều khiển diễn giả đọc |
| `present/index.html` | Bảng điều khiển diễn giả hợp nhất |

Ở phía deck, chỉ cần thêm hai dòng sau là có ngay Live Q&A:

```html
<link rel="stylesheet" href="../assets/qa.css">
<script src="../assets/qa.js" defer></script>
```

## Lời dẫn (`use-cases/`)

Deck `use-cases/` phát giọng đọc nữ tông phát thanh viên (Gemini TTS, giọng `Kore`) mỗi khi chuyển trang,
và ngay khoảnh khắc mỗi câu bắt đầu, hiệu ứng gắn với câu đó sẽ kích hoạt.

- **Bản gốc kịch bản là ghi chú diễn giả.** Mỗi thẻ `<p>` trong `<aside class="notes">` của từng slide là một câu (một nhịp),
  và khi nhịp N bắt đầu, phần tử `data-b="N"` nhận class `.on`, còn `data-x="N"` nhận class `.gone`. Nếu tách hoặc gộp câu thì nhớ chỉnh lại số `data-b` cho khớp.
- Nếu chỉ muốn sửa cách phát âm: `<p data-say="pi-pi-ti">PPT</p>` — phụ đề hiện nguyên văn, còn giọng đọc đọc theo `data-say`.
- Sau khi sửa kịch bản thì tạo lại âm thanh. Chỉ gửi yêu cầu cho các câu đã thay đổi và tự xóa các tệp mp3 không còn dùng:

  ```bash
  python3 scripts/build-narration.py use-cases --dry   # Chỉ xem danh sách sẽ tạo
  python3 scripts/build-narration.py use-cases         # Tạo → use-cases/audio/*.mp3 + manifest.js
  ```

  API key được tìm theo thứ tự biến môi trường `GEMINI_API_KEY` → `.env` ở gốc → `../bookcast/.env` (không commit). Khoảng cách giữa các yêu cầu là 12 giây.
- Câu đã sửa nhưng chưa tạo lại âm thanh sẽ không phát tiếng mà hiển thị phụ đề theo thời lượng ước tính từ số ký tự — deck không bị lỗi.
- Phát lại: Ở màn hình đầu tiên chọn **▶ Phát cùng lời dẫn** (âm thanh + tự động chuyển trang) hoặc **Xem không tiếng** (dùng khi thuyết trình, chỉ tự động chạy hiệu ứng).
  Phím tắt: `M` bật/tắt tiếng · `A` tự động chuyển trang · `C` phụ đề · `R` phát lại slide này.

## Ảnh xem trước liên kết (OG)

Trang hub dùng `og-image.png` ở thư mục gốc (bản gốc `assets/og-image.html`), còn mỗi bài thuyết trình dùng `og/<thư-mục>.png` (1200×630).
Thẻ bài thuyết trình được vẽ bằng một template duy nhất (`assets/og-deck.html?id=<thư-mục>`), lấy track, emoji và mô tả từ `assets/decks.js`,
còn tiêu đề lớn, tagline và câu Terminal lấy từ bảng `OG` trong template. Sau khi sửa, hãy chụp lại và tăng `?v=` ở thẻ `og:image` của deck tương ứng:

```bash
npm run og                    # Toàn bộ → og/*.png (Chrome cục bộ + macOS sips)
npm run og -- intro ui-ux     # Chỉ một số deck
```

## Kiểm thử

```bash
npm test
```

## Giấy phép

Các slide, tài liệu, mã ví dụ và hình ảnh trong repository này được phân phối theo giấy phép
[**CC BY-NC 4.0**](https://creativecommons.org/licenses/by-nc/4.0/deed.vi)
(Ghi công - Phi thương mại 4.0 Quốc tế). Xem toàn văn tại [`LICENSE`](LICENSE).

| | |
| --- | --- |
| ✅ Chia sẻ | Tự do sao chép, phân phối, trình bày, chia sẻ — dưới mọi phương tiện và định dạng |
| ✅ Chỉnh sửa | Tự do remix, chỉnh sửa, chuyển thể — thoải mái tùy biến cho phù hợp với hội thảo nội bộ |
| ⚠️ Ghi công | Ghi rõ tác giả, URL nguồn, giấy phép, và nêu rõ nếu có chỉnh sửa |
| 🚫 Phi thương mại | Không được dùng cho mục đích thương mại (khóa học trả phí, sản phẩm giáo dục trả phí, xuất bản thương mại, v.v.) |

Được phép sử dụng cho **đào tạo không thu phí** như nhóm học tập nội bộ hay hội thảo phòng ban.
Nếu muốn sử dụng cho mục đích thương mại, vui lòng liên hệ qua [Issues](https://github.com/geniuskey/vibe-coding/issues).

Ví dụ ghi nguồn:

> "Slide hội thảo Vibe Coding" của geniuskey (https://github.com/geniuskey/vibe-coding),
> [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) — đã chỉnh sửa một phần

### Thành phần bên thứ ba

Các thành phần dưới đây tuân theo giấy phép gốc tương ứng và không chịu sự điều chỉnh của CC BY-NC 4.0.

| Đường dẫn | Thành phần | Giấy phép |
| --- | --- | --- |
| `vendor/reveal/` | reveal.js 5.1.0 | MIT |
| `vendor/fonts/` | Pretendard, JetBrains Mono | SIL Open Font License 1.1 |
| `assets/home-fonts.css` | Tập con của hai font trên (chỉ dùng cho trang chủ) | SIL Open Font License 1.1 |
