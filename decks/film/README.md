# Vibe Coding — Phim ngắn 10 phút (`film/`)

Đây là bài thuyết trình 10 phút trình chiếu toàn bộ bằng hình ảnh chuyển động tràn màn hình ở mỗi cảnh.
Engine, shader, cảnh quay, câu chữ và âm thanh đều được viết mới hoàn toàn. Hình thức "hình ảnh chuyển động tràn màn hình + tiến triển theo từng nhịp (beat)"
được lấy cảm hứng từ artifact công khai trên claude.ai có tên ‘The Last Boring Slide’, và đã ghi nhận điều đó ở cảnh cuối cùng.

## Chạy · Build

```sh
node build.mjs                      # → index.html (tệp đơn nhúng toàn bộ script và font, khoảng 3.7MB)
node build.mjs --out /tmp/a.html    # Build ra vị trí khác
```

Chỉ cần mở `index.html` bằng trình duyệt (phiên bản mới nhất của Chrome · Edge · Safari · Firefox, cần WebGL 2).
Khi mở lần đầu sẽ thấy thanh tải khoảng 1–3 giây để biên dịch trước toàn bộ shader của các cảnh.
Trong quá trình phát triển, có thể mở `src/index.html` bằng server tĩnh (không cần build). Ví dụ: `npx serve src`

## Điều khiển

| Phím | Thao tác |
|---|---|
| → · Space · Click | Nhịp tiếp theo |
| ← · Click bên trái màn hình · Chuột phải | Nhịp trước (hoạt ảnh sẽ tua ngược lại) |
| N | Ghi chú diễn giả + thời gian đã trôi qua |
| W | Cửa sổ diễn giả — ghi chú, nội dung tiếp theo, thời gian trên màn hình thứ hai (cần cho phép popup) |
| O · Esc | Xem tổng quan (thumbnail) |
| F | Toàn màn hình |
| M | Tắt tiếng |
| B | Bật/tắt nhạc nền |
| P | Bật/tắt hiển thị tiến trình (số ở góc dưới phải · thanh ở cạnh dưới) |
| A | Tự động chuyển |
| . | Tạm tắt màn hình |
| Home · End | Về đầu · Đến cuối |
| ? | Trợ giúp |

Vị trí được lưu trên URL dưới dạng `#/cảnh/nhịp`, nên khi tải lại trang vẫn bắt đầu từ đúng chỗ đó.
Thêm `?q=0.7` vào cuối URL để cố định độ phân giải render (mặc định tự động điều chỉnh theo thời gian khung hình: 1 → 0.85 → 0.72 → 0.6 → 0.5).

## Các cảnh

| # | Cảnh | Hình ảnh | Số nhịp |
|---|---|---|---|
| 1 | Bắt đầu từ một dòng | Cửa sổ Prompt bằng kính trước tinh vân → khi gửi, chữ tan thành 9.000 hạt ánh sáng rồi tụ lại thành tiêu đề "Vibe Coding" | 2 |
| 2 | Bậc thang trừu tượng | Trên biển mây hoàng hôn, các cột đá (Mã máy → Assembly → FORTRAN·C → Python·JS) trồi lên, cột "Ngôn ngữ tự nhiên" cuối cùng là khối kính phát sáng | 2 |
| 3 | Vibe Coding là gì | Câu định nghĩa → vòng sáng quay quanh 4 điểm: Nói · Tạo · Chạy · Kiểm tra, sao chổi ngày càng nhanh hơn | 3 |
| 4 | Khi thử nghiệm trở nên miễn phí | Studio sáng sủa: chăm chút một nguyên mẫu → bức tường 45 phương án → chọn một phương án vào khung chọn | 3 |
| 5 | Agent | Một Terminal có log đang chạy → bức tường Terminal → kết quả hội tụ thành tia sáng về phía người đứng trước tường | 3 |
| 6 | Nên dùng vào việc gì | Các tấm thẻ trên giấy dưới nắng cửa sổ → sắp xếp lại theo trục "chi phí phải trả khi sai" | 3 |
| 7 | Sai số nhỏ tích tụ dần | Sa mạc muối ban đêm: con đường đỏ đi không kiểm tra sẽ lệch hướng, còn con đường xanh đi qua các điểm kiểm tra (Test · Chạy thử · Code Review) sẽ chạm tới cột sáng | 2 |
| 8 | Bốn thói quen | Trên tờ giấy có bóng lá rung rinh, dấu tích bằng mực vẽ tay | 2 |
| 9 | Dịch chuyển trọng tâm | Chiếc cân đồng dưới ánh đèn sân khấu: việc tay chân (gõ phím · cú pháp · code lặp lại) tan thành bụi và cán cân nghiêng về phía phán đoán · thiết kế · kiểm chứng · gu thẩm mỹ | 2 |
| 10 | Kết thúc | Prompt đã tạo ra bài thuyết trình này → các cảnh trước tuôn ra như cuộn phim → bình minh trên biển mây, "Bạn có câu hỏi nào không?" | 2 |

## Cấu trúc

```
src/index.html          Khung màn hình và thứ tự script
src/style.css           Style cho ghi chú · xem tổng quan · trợ giúp · màn hình tải, font
src/engine/
  util.js               Toán học · easing · số ngẫu nhiên · màu sắc
  glsl.js               Đoạn shader dùng chung (hash, value/gradient noise, fbm, voronoi, hàm khoảng cách, AgX/ACES tone mapping)
  gfx.js                Pipeline WebGL2: HDR target → bloom → tone mapping & chỉnh màu → grain & dither
  text.js               Chữ glyph atlas: hiệu ứng nổi lên, làm mờ, máy đánh chữ, phân tán riêng từng ký tự, đổ bóng, đặt trong 3D
  shapes.js             Hình khối hàm khoảng cách (hình chữ nhật bo góc, hình tròn, đường thẳng, cung tròn, khung chọn) và panel canvas
  deck.js               Vòng đời cảnh, đồng hồ nhịp (tua ngược), chuyển cảnh, HUD, đầu vào, ghi chú · cửa sổ diễn giả · tổng quan, biên dịch trước, độ phân giải thích ứng
  transitions.js        12 shader chuyển cảnh: fade dissolve zoom wipe iris slide blinds pixels ripple flash dip glitch
src/audio.js            Tổng hợp Web Audio: nhạc nền ambient stereo (độ sáng và mật độ thay đổi theo mood của cảnh) + 22 hiệu ứng âm thanh
src/scenes/NN-*.js      10 cảnh
src/vendor/three.min.js three.js r159 (MIT)
src/fonts/              Pretendard Variable, Geist Mono (cả hai đều SIL OFL)
tools/                  Công cụ kiểm thử chụp ảnh dừng cảnh bằng Chrome headless
```

### Thứ tự vẽ hình (một khung hình)

1. Cảnh vẽ tuyến tính HDR vào `hdr` (số thực nửa chính xác · MSAA) — raymarching shader pass, three.js 3D, hạt, v.v.
2. Bloom (6 bước downsample/upsample) → AgX hoặc ACES tone mapping → tương phản · bão hòa · lift · gain · vignette · quang sai màu → LDR (sRGB).
3. Lớp phủ của cảnh (`ctx.overlay`: chữ · hình khối · panel) được đặt sắc nét lên trên. Màu sắc hiển thị đúng nguyên giá trị thiết kế.
4. Nếu đang chuyển cảnh, hình hoàn chỉnh của hai cảnh được trộn bằng shader chuyển cảnh.
5. Thêm film grain và dither rồi xuất ra màn hình, sau đó vẽ HUD.

## Cách viết cảnh

```js
Deck.scene({
  id: "loop", title: "Vibe Coding là gì", bg: "#07080d", ink: "#ffffff", mood: 0.5, transition: "iris",
  beats: [{ dur: 3, note: "Ghi chú diễn giả" }, { dur: 4, note: "..." }],
  create(ctx) {
    const title = ctx.text("Nói ra, và tạo ra", { size: 96, weight: 300, tracking: -0.03 });
    const bg = ctx.pass(`${ctx.glsl.noise} void main(){ o = vec4(vec3(fbm(vUv*4.+uTime*.1))*.2, 1.); }`);
    return {
      render(s, hdr) {
        bg.u.uTime.value = s.time; bg.render(hdr);            // Nền HDR
        title.at(120, 180).show(s.p(0, 0.2, 1.2), { style: "rise" });
        s.cue("in", s.at(0) > 0.3, "chime", { note: 76 });    // Phát một lần ngay khoảnh khắc điều kiện đúng
        return { bloom: 0.5, exposure: 1, vignette: 0.3, grain: 0.04 };
      },
    };
  },
});
```

- Hình vẽ phải là hàm thuần túy chỉ phụ thuộc vào thời gian. Nhờ vậy việc quay lại (tua ngược), thumbnail và biên dịch trước mới tự động khớp.
  - `s.at(k)`: số giây đã trôi qua sau khi nhịp thứ k bắt đầu (-1 nếu chưa tới). Khi tua ngược, giá trị này giảm dần ngược lại.
  - `s.p(k, delay, dur, ease)`: tiến độ 0→1. `s.time`: thời gian cảnh (dùng cho hoạt ảnh nền). `s.mouse`: con trỏ làm mượt (-1..1).
  - `beats[k].dur`: thời điểm kết thúc hoạt ảnh của nhịp đó (mốc cho tua ngược · tự động chuyển).
- Chữ: `ctx.text(str, { size, weight, family: "sans"|"mono", color, align, valign, leading, tracking, maxWidth, shadow })`
  → `.at(x, y)`, `.show(p, { style: "rise"|"blur"|"fade"|"type"|"pop"|"drop"|"scatter"|"track", stagger, out, by: "glyph"|"word"|"line" })`,
  `.animate((chữ, o) => { o.dy = …; o.alpha = …; o.blur = …; })`, `.caret(n)`, `.points(n)` (điểm bên trong hình dạng chữ, dùng cho hạt), `.in3D(scale)`.
- Hình khối: `ctx.shape("rect"|"circle"|"line"|"arc"|"select", { fill, stroke, line, radius, shadow, glow })` → `.rect()/.center()/.circle()/.path()/.arc()/.alpha()`.
  Khung chọn `"select"` dùng `.around(text)`, `.appear(p)`.
- Panel: `ctx.panel(w, h, { draw(ctx2d, w, h, ...) })` → `.redraw(key, ...)` (chỉ vẽ lại khi key thay đổi), `.place(x, y)`.
- 3D: vẽ cảnh three.js bằng `ctx.draw(scene, camera, hdr)`, và gắn chữ vào vị trí 3D bằng `ctx.project(vec3, camera)`.
  `ctx.env(scene)` là bản đồ môi trường PMREM (để phản chiếu kim loại), `ctx.target({ scale })` là render target riêng cho cảnh (raymarching nặng nên để độ phân giải 0.5–0.75).
- Hiệu ứng âm thanh: `s.cue(key, điềuKiện, tên, tùyChọn)`, `s.ticks(key, số, tên)`. Tên: key tick click tock pop blip chime glass ding shimmer thud stamp impact bass buzz hum rise riser sweep whoosh send swell.
  Âm thanh được bật khi có thao tác nhấn phím hoặc click đầu tiên (chính sách của trình duyệt).

Để thêm cảnh mới, tạo tệp trong `src/scenes/` và thêm một dòng `<script>` vào `src/index.html`.

## Công cụ kiểm thử

```sh
node tools/shoot.mjs --out shots/a "stairs:2:999" "loop:3:1.2" --trans loop:0.5 --perf loop:3
```

Mở `index.html` bằng Chrome headless (đường dẫn mặc định trên macOS, nếu khác thì đặt `CHROME=đường_dẫn`) và chụp màn hình dừng lại tại cảnh · nhịp · thời điểm mong muốn.
Có thể đổi tỷ lệ khung hình như `--w 1440 --h 1080` để kiểm tra xem có chỗ nào bị cắt xén không.

## Những điều cần kiểm tra trước khi thuyết trình

- Chi tiết "tháng 2 năm 2025, cái tên do Andrej Karpathy đặt" ở cảnh 3 và năm ra đời các ngôn ngữ ở cảnh 2 là các dữ kiện phổ biến.
  Ngoài ra không đưa thêm các khẳng định dạng số liệu. Nếu muốn đưa dữ liệu thực tế (ví dụ: trường hợp của nhóm mình), hãy sửa câu chữ trong cảnh tương ứng.
- Ghi chú (N · W) là bản nháp kịch bản thuyết trình. Hãy chỉnh lại theo giọng văn của riêng bạn.
- Hãy lướt thử từ đầu đến cuối một lần trên máy tính dùng để thuyết trình. Nếu hiệu năng đồ họa thấp, độ phân giải sẽ tự động giảm xuống (có thể cố định bằng `?q=`).

## Trong repository này

- Mã nguồn nằm ở `src/`, bản phát hành là `index.html` đã build. Nếu sửa `src`, hãy chạy `node build.mjs` để tạo lại `index.html` và commit cùng nhau.
- Vì không phải deck Reveal.js nên không áp dụng đồng bộ hóa bảng điều khiển diễn giả (`/present/`) và chế độ "Chỉ xem phần cốt lõi". Ghi chú diễn giả sử dụng tính năng riêng (N · W).
- Thư mục làm việc ban đầu: `boring-slide/vibe/` (`original/` chứa deck gốc và `src/` ở thư mục gốc là của tác giả nguyên bản nên không đưa vào repository này).
