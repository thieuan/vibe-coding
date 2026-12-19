# Workshop thực hành Vibe Coding — Tài liệu hướng dẫn dành cho giảng viên

Đây là tài liệu hướng dẫn vận hành dành cho **người điều phối** `workshop/index.html`.
Slide chứa thông tin cho học viên, còn tài liệu này chứa thông tin cho giảng viên và trợ giảng.
(Ghi chú diễn giả (phím `S`) của từng slide có lời dẫn cho từng phần — tài liệu này là kế hoạch vận hành đặt trên nền đó.)

## Vì sao bộ slide này được thiết kế như vậy

Phiên bản đầu tiên có cấu trúc đi lần lượt **25 bài thực hành trong 8 giờ**. Khi triển khai thực tế,
học viên mất hứng thú từ bài thứ 3~4 và chuyển sang tự làm chủ đề riêng trong thời gian còn lại.
Nguyên nhân không phải ở độ khó hay khối lượng, mà là **sự đơn điệu về hình thức**:

| Vấn đề của bản đầu | Giải pháp hiện tại |
| --- | --- |
| Toàn bộ 25 bài đều là "copy prompt → dán → xem kết quả" — từ bài thứ 4 trở đi không còn gì mới để học | Xoay vòng **5 hình thức thực hành** (Sprint · Giải cứu · Điền khuyết · Đấu Boss · Tự kiểm chứng). Chỉ phần mở đầu làm nóng tay (khởi động · S-1 · S-2) dùng cùng một hình thức, sau đó không lặp lại liên tiếp |
| Luôn cung cấp prompt hoàn chỉnh → kết quả là cả ngày **luyện viết prompt đúng 0 lần** | Phần đầu cung cấp sẵn (copy-paste OK), **càng về sau càng không cho**. Bước mô tả ở R-1 và bài B-1 chỉ cho khung sườn, phần gợi ý được gấp lại |
| Bài nào cũng thành công ngay lần đầu → không có cảm giác hồi hộp hay chinh phục | **Đấu Boss (BOSS)**: wafer có gài sẵn đáp án + bộ chấm điểm tự động ra điểm số. Điểm chỉ hiển thị trên màn hình từng người |
| Bài thực hành đầu tiên là đồ chơi như danh thiếp, vòng quay ăn trưa → phản ứng tốt nhưng hôm sau không dùng vào việc gì | Thay bằng **sản phẩm công việc** cùng độ khó: S-1 bộ chuyển đổi đơn vị (công cụ), S-2 ghi chú cuộc họp → biên bản cuộc họp (tài liệu). Bài khởi động cũng đổi thành tổng hợp thuật ngữ cho phần thực hành buổi chiều |
| 25 bài thực hành là 25 sản phẩm rời rạc — không có cảm giác tích lũy | Toàn bộ các bài trước được bố trí làm **bước đệm cho bài thực hành cuối**. 30 phút cuối tự tay làm một công cụ cho công việc của mình rồi kết thúc |
| Cố định 8 giờ — không thể dùng cho các buổi ngắn | **3 lộ trình** (90 phút / 3 giờ / 8 giờ). Mỗi bài thực hành đều có chip lộ trình gắn kèm |
| Bài thực hành cuối (Công cụ của tôi) chỉ có một prompt điền khuyết `○○` — phần trước rất tận tình nhưng đến cuối lại thành "tự xoay xở đi" | **Bậc thang MY TOOL**: 4 loại công cụ (Ⓐ~Ⓓ) × 3 bước prompt copy-paste theo từng loại (5·15·25 phút) + đáp án file luyện tập + checkpoint & thẻ thoát hiểm |
| 21 phụ lục — lẫn lộn giữa đồ chơi và bài trùng với phần chính nên khó chọn | Chắt lọc còn **11 công thức (Recipe)**. Đánh số theo mức độ tác động công việc, đặt bảng chọn (`#/ap-index`) ngay phía trước |

### Nguyên tắc thiết kế: Toàn bộ làm việc cá nhân

Với tiền đề là buổi thực hành nội bộ công ty, **không đưa vào các cơ chế bắt cặp hay ép thuyết trình.**
Cả năm hình thức đều làm một mình. Kiểm tra tiến độ và đặt câu hỏi được tiếp nhận qua **câu hỏi ẩn danh trên widget Q&A** —
rào cản tâm lý thấp hơn nhiều so với việc giơ tay hay gọi lần lượt phát biểu, đồng thời giảng viên cũng nhìn thấy ngay mọi người đang vướng ở đâu.
Phần chia sẻ cuối buổi cũng **chỉ dành cho người xung phong**, và nếu không ai giơ tay thì giảng viên sẽ đi dạo quanh lớp rồi chọn giới thiệu thay 2–3 sản phẩm ấn tượng trước khi kết thúc.

### Ranh giới với các bộ slide khác (quy tắc bản chuẩn)

Đây là bộ slide "tự tay làm thử" nên phần giải thích khái niệm chỉ để 1 slide tóm tắt + đường dẫn.

| Chủ đề | Trong bộ slide này | Chi tiết tại |
| --- | --- | --- |
| Cài đặt · đăng nhập · câu lệnh | 1 slide kiểm tra trước khi bắt đầu | `../setup/` (Tiết 0 — Cài đặt & Thao tác cơ bản) |
| Vòng lặp tinh chỉnh · câu lệnh khôi phục | Mỗi mục 1 slide: ôn vòng lặp · yêu cầu sửa · khôi phục 3 bước | `../prompt/` |
| Lặp lại cùng một lỗi · tái hiện · log | Đường dẫn trong slide khôi phục 3 bước | `../debugging/` |
| Kiểm chứng · kiểm thử | 1 slide thói quen kiểm chứng + thực hành V-1 | `../verification/` |
| CLAUDE.md · Agent Skills | 1 dòng gợi ý trong M-2 | `../agent-skills/` |
| Triển khai GitHub Pages | 1 slide thực hành nâng cao A-4 | `../github/` |
| Chạy theo lịch · kết nối · chia sẻ nhóm | Đường dẫn trong slide SHIP IT | `../automation/` |
| Cam kết bảo mật | 3 câu chung toàn series + **quy tắc riêng của workshop này: Hôm nay cấm dùng dữ liệu thật** | `../security/` |

## Tổng quan nhanh

| Hạng mục | Nội dung |
| --- | --- |
| Thời lượng | Chọn **90 phút · 3 giờ · 8 giờ** (mặc định 3 giờ) |
| Số slide | 63 slide (44 slide chính + 13 slide công thức + 6 slide nâng cao) |
| Đối tượng | Kỹ sư bán dẫn · nhân viên văn phòng, không cần kinh nghiệm lập trình |
| Học viên cần chuẩn bị | Laptop + đã cài đặt xong công cụ AI coding (xem phần chuẩn bị trước bên dưới) |
| Hình thức tổ chức | **Toàn bộ làm việc cá nhân.** 1 giảng viên + trợ giảng (khuyến nghị 1 trợ giảng / 8 học viên) |
| Dữ liệu thực hành | `workshop/data/` (bản phát hành `data.zip`) + phần đấu Boss `workshop/data/boss/` (không nén vào zip — tránh xem trước) |

## Chọn lộ trình

**Phải tuyên bố rõ lộ trình hôm nay trong 5 phút đầu tiên.** Chip lộ trình trên slide
(<code>⚡90</code> / <code>🔷3h</code> / <code>⬛8h</code>) cho biết bài thực hành nào nằm trong lộ trình đó.

| Lộ trình | Khi nào dùng | Cấu trúc |
| --- | --- | --- |
| ⚡ **90 phút Sprint** | Nối tiếp họp nhóm, seminar giờ trưa, trải nghiệm nhanh | Khởi động → S-1 Bộ chuyển đổi đơn vị (copy-paste) → R-1 Biểu đồ bị hỏng → Đấu Boss → Công cụ của tôi |
| 🔷 **3 giờ Tiêu chuẩn** | **Mặc định.** Đào tạo nội bộ có nửa ngày | Toàn bộ phần trên + S-2 Biên bản họp + B-1 Điền khuyết + V-1 Tự kiểm tra SPC + M-2 Đóng gói prompt |
| ⬛ **8 giờ Cả ngày** | Workshop chính thức | Toàn bộ bản tiêu chuẩn + xen 2 công thức giữa mỗi phần (tổng 6 công thức) + Nhánh nâng cao (A-1 → triển khai A-4) + Mini project (bậc thang M-1 lượt 2) |

**Cả ba lộ trình đều kết thúc bằng bài "Công cụ của tôi".** Dù thời lượng khác nhau, điểm đích vẫn giống nhau.

## Thời gian biểu

### 🔷 3 giờ Tiêu chuẩn (Mặc định)

| Thời điểm | Hình thức | Nội dung | Việc giảng viên cần làm |
| --- | --- | --- | --- |
| 0:00 | — | Tuyên bố lộ trình · Nhịp điệu · Ôn vòng lặp · Kiểm tra đầu giờ · 4 quy tắc · Cam kết bảo mật | **Kết thúc lúc 0:10.** Kiểm tra đến bước học viên nhìn thấy thư mục `data` |
| 0:10 | SPRINT | LAB 0 Khởi động — Tổng hợp thuật ngữ (5 phút) | Toàn bộ lớp nhận được phản hồi và thử "sửa tiếp nối" 1 lần |
| 0:15 | SPRINT | **LAB S-1 Bộ chuyển đổi đơn vị** (10 phút) | Bài dễ nhất hôm nay. Trợ giảng đi kiểm tra **cho đến khi màn hình tất cả mọi người hiện bộ chuyển đổi** |
| 0:25 | — | SKILL Cách nhờ AI sửa lại (5 phút) | Demo trực tiếp 2–3 yêu cầu sửa ngay trên bộ chuyển đổi vừa tạo |
| 0:30 | SPRINT | **LAB S-2 Ghi chú cuộc họp → Biên bản** (10 phút) | Cho đối chiếu với đáp án (3 action + lịch bảo trì "Chưa xác định") |
| 0:40 | — | Thời gian đệm 5 phút | Thời gian để người chậm ở 2 bài đầu bắt kịp |
| 0:45 | RESCUE | Khôi phục 3 bước (5 phút) → **LAB R-1 Biểu đồ yield bị hỏng** (15 phút) | Khen công khai người đầu tiên copy-paste lỗi thành công. Bước ② tự mô tả |
| 1:05 | BLANK | Data pack · KEY IDEA (3 phút) → **LAB B-1 CSV đo lường** — không cung cấp prompt (15 phút) | **Không viết hộ.** Mở nút gợi ý sau 5 phút |
| 1:20 | — | 4 thẻ mẫu + **Checkpoint** (5 phút) | Lướt qua câu hỏi ẩn danh và chỉ trả lời các câu hỏi chung |
| 1:25 | ☕ | Giải lao 15 phút | |
| 1:40 | BOSS | 🏆 **LAB D-1 Đấu Boss** (20 phút + chấm điểm 5 phút) | Điểm hiện trên màn hình từng người. Không xếp hạng hay trao giải. Ai đạt điểm tuyệt đối có thể demo nếu muốn |
| 2:05 | SELF-CHECK | Thói quen kiểm chứng · Chia nhỏ (5 phút) → **LAB V-1 SPC + Nhờ AI tự kiểm tra lại** (20 phút) | Nhấn mạnh prompt số ② (nhờ kiểm tra lại) |
| 2:30 | MY TOOL | **LAB M-1** ① Chọn loại (30 giây) → Bậc thang Ⓐ~Ⓓ 3 bước (25 phút) | Màn hình giảng viên để ở **M-1 ③ Checkpoint**. Báo giờ tại phút 5·15·25 (xem mục MY TOOL bên dưới) |
| 2:55 | MY TOOL | LAB M-2 Lưu prompt thành file (5 phút) + Tổng kết | Chỉ chia sẻ nếu có người xung phong. Không có thì giảng viên tự giới thiệu |

### ⚡ 90 phút Sprint

0:00 Mở đầu (10) → 0:10 LAB 0 (5) → 0:15 **LAB S-1 Bộ chuyển đổi đơn vị** (10) → 0:25 SKILL Cách nhờ AI sửa (5) →
0:30 **LAB R-1 Biểu đồ yield bị hỏng** (15) → 0:45 **LAB D-1 Đấu Boss** (20) →
1:05 **LAB M-1** Chọn loại (30 giây) + Bậc thang 3 bước (25) → 1:30 Tổng kết (chỉ chia sẻ nếu xung phong)

Bỏ qua S-2·B-1·V-1·M-2. Chỉ cần đi theo các bài thực hành có bật chip lộ trình <code>⚡90</code>.
Với M-2 (ghi chú prompt), giảng viên chỉ demo nhanh trong 1 phút cuối.

### ⬛ 8 giờ Cả ngày

Lấy bản 3 giờ Tiêu chuẩn làm khung xương, rồi **chèn thêm 2 công thức sau mỗi phần**. Trên slide thứ 6 (`TODAY · 8 giờ Cả ngày`, `#/day-8h`)
có cùng bảng này, và các liên kết trong bảng đi thẳng tới slide công thức tương ứng. (Tổng 8 giờ bao gồm ăn trưa — bắt đầu 09:00 thì kết thúc 17:00)

| Thời điểm | Phân loại | Nội dung | Ghi chú |
| --- | --- | --- | --- |
| 0:00 | Phần chính | Mở đầu · Quy tắc · LAB 0 | Giống bản 3 giờ |
| 0:15 | PART 1 | S-1 Bộ chuyển đổi đơn vị · S-2 Biên bản họp | |
| 0:45 | +Công thức | **③ Nháp báo cáo tuần · ⑧ Email tiếng Anh** (20 phút) | Nối tiếp S-2 (biên bản họp) sang tác vụ văn bản. Giữ độ khó copy-paste |
| 1:05 | ☕ | Giải lao 10 phút | |
| 1:15 | PART 2 | R-1 Biểu đồ hỏng · B-1 CSV đo lường · Thẻ mẫu | |
| 1:55 | +Công thức | **④ Văn bản → Bảng · ① Tóm tắt Excel** (25 phút) | Sau B-1 (CSV) nên nối tiếp mạch xử lý dữ liệu |
| 2:20 | 📍 | Checkpoint · Giải lao | Ngắt nhịp hình thức một lần |
| 2:30 | PART 3 | 🏆 D-1 Đấu Boss (25 phút) | |
| 2:55 | 🍱 | Ăn trưa 60 phút | |
| 3:55 | PART 3 | V-1 Tự kiểm tra SPC (25 phút) | |
| 4:20 | +Công thức | **⑨ Xu hướng lot · ⑥ Log → Bản tin sáng** (25 phút) | ⑨ nối dài V-1 (drift bên trong giới hạn), ⑥ làm bước đệm cho M-1 Ⓒ |
| 4:45 | ☕ | Giải lao 10 phút | |
| 4:55 | PART 4 | **M-1** Chọn loại + Bậc thang (40 phút) | Dài hơn bản tiêu chuẩn 15 phút — làm trọn vẹn đến STEP 3 (định dạng của tôi + kiểm tra lại) |
| 5:40 | PART 4 | M-2 Lưu prompt thành file (10 phút) | |
| 5:50 | Nâng cao | Nâng cao A-1 Dashboard tải file → A-4 Triển khai GitHub Pages (50 phút) | A-2 (SQLite) · A-3 (so sánh trước/sau) dành cho người làm nhanh |
| 6:40 | ☕ | Giải lao 10 phút | |
| 6:50 | MY TOOL | **Mini project 45 phút — Bậc thang M-1 lượt 2** | Hướng ① Nâng cấp công cụ hôm nay lên v2 / Hướng ② Làm thêm 1 loại khác. Công thức ①②⑩ là nguyên liệu ghép tính năng |
| 7:35 | — | Chia sẻ (xung phong) · SHIP IT · Tổng kết → 8:00 | |

Mọi công thức đều có sẵn prompt hoàn chỉnh · tiêu chí hoàn thành · mục xử lý khi kẹt, nên có thể tự chạy mà không cần giảng viên giải thích.
**Tuy nhiên, tuyệt đối không ghép 3 công thức trở lên liên tiếp** — đó chính là lý do khiến bản đầu tiên bị nhàm chán.
Bảng trên chỉ đặt 2 công thức mỗi khung giờ, và ở giữa luôn có bài thực hành chính hoặc checkpoint.
Người làm xong sớm có thể chuyển sang ②⑤⑦ ngoài khung — cốt lõi là không để nhịp hình thức của cả phòng bị đứt.

## Bí quyết điều phối theo từng hình thức thực hành

Mỗi hình thức đòi hỏi giảng viên làm những việc khác nhau. Đây là linh hồn của bộ slide nên không được làm nhòe ranh giới giữa các hình thức.
**Cả năm hình thức đều là làm việc cá nhân.** Tất cả các slide thực hành đều dùng chung một khung:
`Điều sẽ học` (dưới tiêu đề) · `✅ Tiêu chí hoàn thành — Kiểm tra bằng mắt` · `🚑 Khi bị kẹt`.

### ⚡ SPRINT — Có sẵn prompt, copy-paste
- Đưa sẵn prompt hoàn chỉnh, học viên chỉ cần copy và dán là ra kết quả. Mục tiêu là **tạo sự tự tin**.
- LAB 0 (Tổng hợp thuật ngữ) · S-1 (Bộ chuyển đổi đơn vị) · S-2 (Biên bản họp). Đây là đoạn cố tình hạ độ khó xuống đáy nên **không hối thúc tốc độ**.
- Thay vì làm đồ chơi, các bài được chọn đều là **thứ có thể dùng ngay ngày hôm sau**. Bảng thuật ngữ ở LAB 0 trở thành từ điển cho phần đấu Boss và SPC buổi chiều,
  còn bước ② ở S-1 (kiểm chứng bằng giá trị đã biết) là lần xuất hiện đầu tiên của thói quen kiểm chứng xuyên suốt cả ngày.
- Nếu chỉ một người bị rớt lại ở đoạn này thì cả ngày sẽ không theo kịp. Trợ giảng phải xác nhận màn hình của tất cả mọi người đều đã hiện kết quả.

### 🚑 RESCUE — Cứu thứ đang bị hỏng
- Trong `data/buggy_yield.html` có gài sẵn 3 lỗi:
  ① Lỗi chính tả `ctx.fillRects` → Console báo `TypeError: ctx.fillRects is not a function`, màn hình trắng tinh (giải quyết bằng copy-paste lỗi)
  ② Điều kiện màu cột và chú giải bị ngược nhau (trên 90% lại tô màu đỏ) ③ Tiêu đề bị sai thành 'Màn hình độ dày wafer' · trục y không có vạch chia.
- Chỉ cấp prompt cho lỗi ①; với ② và ③ thì **học viên tự nhìn màn hình và mô tả** ("Cái gì đang như thế này, đáng lẽ phải như thế kia"). Phần gợi ý được gấp lại.
- Luyện tập hoàn tác ở bước ③: cố tình bảo AI "đổi toàn bộ cột sang màu xám" rồi nói "chỉ hoàn tác phần vừa đổi giúp tôi". Khi biết có thể quay lại được, học viên sẽ bớt sợ.
- **Không được cắt bỏ bài này.** Cảm giác "hỏng cũng không đáng sợ" là một trong những thu hoạch thật sự của buổi học.

### ✍️ BLANK — Không cấp prompt (Quan trọng nhất)
- **Nếu trợ giảng viết prompt hộ thì bài thực hành này coi như thất bại.** Chỉ hỏi: "Câu bạn vừa viết đang thiếu thông tin gì nhỉ?"
- Kết quả ra sơ sài là **chuyện bình thường và đúng mục đích**. Mục tiêu là giúp học viên lần đầu tự quay vòng lặp sửa lỗi bằng chính câu chữ của mình.
- Sau khi bắt đầu 5 phút, giảng viên mở nút gợi ý (`▸ Nếu bị kẹt hơn 30 giây`) một lần cho cả lớp.
- Làm xong thì nối thẳng sang **4 thẻ mẫu**. Đây là slide để học viên tự chấm điểm xem "trong câu mình vừa viết có mấy thẻ trên".
- Không gọi lên thuyết trình. Nếu có prompt hay, **giảng viên đưa lên màn hình dưới dạng ẩn danh** để giới thiệu là đủ.

### 🏆 BOSS — Đấu Boss (Chấm điểm tự động)
- Màn hình học viên: `data/boss/boss.html` (bộ chấm điểm) + `data/boss/boss_wafermap.csv`
- Việc chấm điểm chỉ diễn ra trong trình duyệt và không gửi đi đâu cả. **Điểm chỉ hiện trên màn hình từng người nên
  không có áp lực bị so sánh với người khác.** Đáp án chỉ lưu dưới dạng hash FNV-1a nên xem mã nguồn cũng không lộ.
- Với người chưa nghĩ ra câu đầu tiên, có phần gợi ý khởi đầu (vẽ bản đồ + bảng) được gấp sẵn. Câu Q4 cho học viên nhìn bản đồ để tự chọn.
- Tiến hành: **15–20 phút làm + 5 phút chấm điểm.** Nếu có người đạt điểm tuyệt đối, *chỉ khi họ muốn* mới chiếu màn hình
  và nhờ chia sẻ một câu "bạn đã bắt đầu bằng câu lệnh nào". Không ép buộc.
- Nếu bị cháy giờ thì hạ chuẩn đạt xuống **chỉ bắt buộc Q1~Q3** (60 điểm là đạt).

<details>
<summary><b>Đáp án Đấu Boss (Chỉ dành cho giảng viên — Spoiler)</b></summary>

| Câu hỏi | Đáp án |
| --- | --- |
| Q1 Tổng số die | **437** |
| Q2 Yield (bin 1) | **87.0 %** (sai số cho phép ±0.2) |
| Q3 Bin lỗi nhiều nhất | **4** |
| Q4 Mẫu hình (Pattern) | **edge ring** (vòng lệch bất đối xứng về phía dưới bên trái) |
| Q5 Góc phần tư tệ nhất | **Q3 (dưới trái)** — tỷ lệ lỗi 26.5%, các góc còn lại khoảng 7~10% |

Phân bố bin: 1=380 · 2=5 · 3=7 · 4=32 · 7=13 (scratch chéo). Đã tính lại 5 mã hash vào ngày 2026-11-18 và xác nhận khớp hoàn toàn.

**Sẽ có người chọn `scratch` ở câu Q4.** Thực tế trong dữ liệu có chứa đường scratch chéo (bin 7) —
đây không phải sai hoàn toàn mà là **mẫu hình ít chiếm ưu thế hơn**. edge ring (bin 4) có 32 die, nhiều hơn 13 die của scratch,
và điều này cũng nối thẳng với đáp án Q3 (bin lỗi nhiều nhất = 4). Sau khi chấm điểm, chỉ ra mối liên kết này sẽ giúp
khắc sâu bài học "đếm rồi mới chọn".

Q5 được thiết kế có khoảng cách chênh lệch lớn nên không xảy ra tình trạng phân vân.
</details>

### 🔍 SELF-CHECK — Tự mình kiểm chứng
- Khi làm một mình, người dùng thường tin gần như tuyệt đối vào kết quả AI trả về. Vì vậy **biến việc kiểm chứng thành prompt chứ không dựa vào ý thức** —
  prompt số ② ("hãy tự kiểm tra lại kết quả của bạn và lập bảng dẫn chứng") là trọng tâm của bài này.
- Giảng viên đọc to dòng thứ ba trong tiêu chí hoàn thành ("Có thể giải thích được cách đếm 9 điểm liên tiếp") và để từng người tự xác nhận.
- Đáp án (spc.csv 60 điểm): 1 vi phạm Rule 1 (#24) + 1 đoạn vi phạm Rule 2 (9 điểm liên tiếp, #35~44, điểm thứ 9 là #43·#44 được đánh dấu vi phạm).
  Dù tính σ theo độ lệch chuẩn mẫu hay tổng thể thì kết quả vẫn như nhau. Lý do prompt cố định CL ở **giá trị mục tiêu 50.0** là vì
  nếu dùng trung bình dữ liệu (50.04) làm CL, các điểm sát CL sẽ làm dao động phán đoán chuỗi liên tiếp và làm lệch con số "2 trường hợp".
  Mục đích không phải là kiến thức SPC mà là thói quen kiểm chứng.

### 🧰 MY TOOL — Bài thực hành cuối, mỗi người một chủ đề (nhưng đường đã được trải sẵn)

Cấu trúc gồm **4 loại × bậc thang 3 bước theo từng loại**. Chủ đề mỗi người mỗi khác nhưng việc tay chân cần làm thì cụ thể như bài S-1.

**Bố cục slide (PART 4)**: ① Chọn loại (`#/m1-pick`) → Bậc thang Ⓐ~Ⓓ (`#/m1-a`~`#/m1-d`) → ③ Checkpoint · Thẻ thoát hiểm (`#/m1-check`) → M-2

| Loại | Chủ đề ví dụ (12 chủ đề) | Bài tương đồng | Ví dụ bậc thang | File luyện tập → Đáp án |
| --- | --- | --- | --- | --- |
| Ⓐ File → Báo cáo | Báo cáo yield tuần · Tổng hợp ghi chú thí nghiệm · So sánh 2 recipe | B-1 | Báo cáo yield tuần `report.html` | `yield.csv` → 80 dòng · Sản phẩm A/B · **Sản phẩm B từ tuần 06-22 yield ~92→~89%, trung bình bin4 ~4→~20** |
| Ⓑ Trình xem dữ liệu · Dashboard | Bảng chỉ số ngày · Nhắc lịch PM · Tình trạng đặt lịch thiết bị | D-1 | Bảng lịch PM `board.html` | `pm_assets.csv` → 12 máy · Với ngày mốc 2026-07-01 thì **quá hạn 3 máy (IMP-01 −17, WET-01 −9, PHOTO-02 −2)**, ETCH-02 còn 0 ngày |
| Ⓒ Trích xuất văn bản · Log | Tóm tắt alarm log · Ghi chú bàn giao ca · Rút trích hạn chót từ email | S-2 · R-1 | Bảng lỗi `log.html` | `tool.log` → 1.000 dòng · **ERROR 8 · WARN 30** · khung 02~04h có 3 lần PRESSURE_SENSOR_TIMEOUT |
| Ⓓ Máy tính · Công cụ phán đoán | Máy tính của nhóm · Bảng điều kiện DOE · Checklist kiểm tra | S-1 · V-1 | Bộ phán đoán spec `judge.html` | `specs/etch_spec.md` → 6 hạng mục · **Áp suất 60.0 PASS / 60.1 FAIL** · Quá 120 mTorr = dừng công đoạn (Bonus: mâu thuẫn với khóa liên động 100 mTorr trong safety_spec) |

**Bậc thang 3 bước** — Mọi loại đều theo cùng một nhịp. Học viên chỉ cần copy-paste lần lượt từng prompt và thay 1–2 chỗ `○○`.

| STEP | Thời gian | Prompt yêu cầu làm gì | Màn hình đạt yêu cầu |
| --- | --- | --- | --- |
| 1 | 0–5 phút | "Khoan hãy code" — lập kế hoạch v1 trong 25 phút gồm 3 dòng + dữ liệu giả để luyện + **cài 1 giá trị bất thường và báo vị trí** | Đã đồng ý với kế hoạch và biết vị trí giá trị cài sẵn |
| 2 | 5–15 phút | Làm v1 theo kế hoạch. Cố định 3 tính năng ①②③, **hiển thị số hàng/dòng đã đọc ở trên cùng màn hình** | Mở được trên trình duyệt và nhìn thấy giá trị đã cài |
| 3 | 15–25 phút | Đổi sang **định dạng thực tế của mình (chỉ tên cột · thứ tự · đơn vị, giá trị vẫn là giả)** — không có thì dùng file luyện tập → **bảng kiểm chứng** | Trong bảng kiểm chứng, giá trị kỳ vọng = thực tế |

**Checkpoint cho giảng viên** — Học viên tự vào slide loại công cụ của mình (link `Bậc thang →` trên thẻ), màn hình giảng viên giữ ở **slide M-1 ③ Checkpoint**.
Chip `🚪 Thẻ thoát hiểm khi bị kẹt` trên mỗi slide bậc thang đều trỏ về slide này.

- **Phút 0**: "Chọn một loại trong 30 giây. Chưa nghĩ ra thì cứ lấy nguyên ví dụ." Hết 30 giây thì cắt ngang.
- **Phút 5**: "Mọi người phải xong STEP 1 rồi nhé." Ai có kế hoạch dài hơn 4 dòng → "Rút gọn còn một nửa giúp tôi".
- **Phút 15**: "Có mở được trên trình duyệt chưa?" Chưa mở được thì dùng thẻ thoát hiểm 🎯 (thu hẹp phạm vi) · 📋 (copy-paste lỗi).
- **Phút 20**: Hô to "Còn 5 phút nữa, chạy được đến đâu chính là sản phẩm hôm nay của bạn".
- **Phút 25**: Chạy được đến STEP 2 là đạt. Chuyển ngay sang M-2 (lộ trình 8 giờ có thêm 15 phút).

Vai trò của trợ giảng là **ngăn những người cố làm cho hoàn chỉnh** và **chặn những người định gắn dữ liệu thật ở STEP 3**.
'Định dạng thực tế của tôi' chỉ là tiêu đề cột và cấu trúc, còn giá trị vẫn là dữ liệu giả từ đầu đến cuối (hôm nay cấm dữ liệu thật). Nếu chưa nghĩ ra định dạng thì cho chạy bằng file luyện tập —
có sẵn đáp án để kiểm chứng. Phải liên tục cho phép sự "chưa hoàn chỉnh là bình thường" thì không khí mới giữ được đến cuối buổi.

### M-2 — Lưu prompt thành file

Mặc định là **một file `PROMPTS.md`** dùng được trên mọi công cụ. Chỉ riêng người dùng Claude Code mới giới thiệu thêm 1 dòng:
"Nếu đặt nội dung tương tự vào `.claude/skills/<tên>/SKILL.md` thì có thể gọi lại bằng `/tên`", còn cách tạo thì dẫn sang `../agent-skills/`. (Slide 'Giới thiệu Skill' và phụ lục 'Tạo Skill của riêng tôi' ở bản đầu đã được gộp vào 1 slide này.)

## 11 Công thức (Phụ lục)

Slide `#/ap-index` có bảng để chọn. Số thứ tự được xếp theo **mức độ tác động tới công việc**.

| # | id | Công thức | Dữ liệu | Đáp án (cho giảng viên) |
| --- | --- | --- | --- | --- |
| ① | `ap-1` | Tự động tóm tắt Excel | `lot_summary.xlsx` | A7 16 lot 92.0%·37 lỗi / B3 19 lot 91.9%·59 / **C1 25 lot 90.0%·233** |
| ② | `ap-2` | Nhiều file CSV → Báo cáo tuần | `weekly/` | **Thứ Tư ETCH-02** hiệu suất vận hành 78.2% · 9 lỗi |
| ③ | `ap-3` | Ghi chú → Nháp báo cáo tuần | Trong prompt | Kiểm tra xem có bịa thêm thành tích không có trong ghi chú không |
| ④ | `ap-4` | Văn bản lộn xộn → Bảng | Trong prompt | 6 ID: ETCH-01·02, CVD-03·04, PHOTO-07·08 |
| ⑤ | `ap-5` | Hỏi đáp tài liệu — Dẫn chứng · Mâu thuẫn | `manual.txt` · `specs/` | 4 cảnh báo / etch §3 120 mTorr vs safety §3 100 mTorr. Điểm ẩn thứ hai: cvd §4 tham chiếu quy định "theo dõi 3 lot đầu" không có trong etch |
| ⑥ | `ap-6` | Log → Bản tin buổi sáng | `tool.log` | 1.000 dòng · INFO 962 · WARN 30 · ERROR 8 · PG-2 timeout lúc 02:14·03:02·03:47 |
| ⑦ | `ap-7` | Xử lý hàng loạt 100 file | AI tự tạo | Đã xử lý + cách ly = 100, giữ nguyên bản gốc |
| ⑧ | `ap-8` | Email tiếng Anh — Hỏi nhà cung cấp | Trong prompt | Đối chiếu tính chính xác về mặt sự việc giữa bản dịch và tình huống |
| ⑨ | `ap-9` | Xu hướng lot — Tìm drift | `trend.csv` | Trung bình ngày ~45.0 → **từ 07-08** thành 45.5·45.6·45.8 |
| ⑩ | `ap-10` | Máy tính công đoạn | — | 193·1.35·0.30 → R ≈ 42.9nm / 500÷100×1.2 = 6.0 phút |
| ⑪ | `ap-11` | Dàn ý thuyết trình → Slide | — | Chỉ thị sửa 1 lần ở bước mục lục (bản chuẩn: `../making-slides/`) |

Những mục đã lược bỏ từ 21 phụ lục bản đầu: game phản xạ · quiz mẫu lỗi · đồng hồ bấm giờ họp (đồ chơi), trình xem wafer map (trùng Đấu Boss), dashboard yield (trùng M-1 Ⓐ · nâng cao A-1),
parse log (trùng M-1 Ⓒ → gộp vào ⑥), hỏi đáp tài liệu + hỏi đáp spec (gộp thành ⑤), tự tạo skill (chuyển sang M-2 · agent-skills), bộ chuyển đổi đơn vị · biên bản họp (thăng hạng thành S-1 · S-2 phần chính).

## Nhánh nâng cao

| id | Thực hành | Dữ liệu | Đáp án |
| --- | --- | --- | --- |
| `adv-a1` | Dashboard Fab dạng tải file lên | `fab_runs.csv` | 823 run · **Tỷ lệ fail của PHOTO-02 là 14.8%** (tùy có tính abort hay không mà tỷ lệ fail toàn bộ là 5.2~6.6%) |
| — | Sổ thiết bị SQLite trong trình duyệt | `pm_assets.csv` | Với ngày mốc 2026-07-01 thì giống M-1 Ⓑ: 3 máy |
| — | So sánh wafer map trước/sau | `wafermap_A/B.csv` | Ở B có **21 die** lỗi mới, scratch chéo dưới trái, hồi phục 0 |
| `adv-a4` | Triển khai GitHub Pages | — | Rút gọn còn 1 slide. Bản chuẩn về các bước và bẫy xem tại `../github/` |

## Checklist chuẩn bị trước

### D-7 (Trước 1 tuần)

- [ ] Gửi email hướng dẫn cho học viên — **đính kèm link [Tiết 0 — Cài đặt & Thao tác cơ bản](../setup/)**, yêu cầu "hoàn tất cài đặt trước tối hôm trước chứ không phải sáng hôm diễn ra"
- [ ] Hướng dẫn cách xác nhận cài đặt: yêu cầu chụp ảnh checklist cuối Tiết 0 gửi lại
- [ ] Kiểm tra chính sách công ty: danh sách công cụ AI được phép dùng, khả năng cài đặt trong mạng nội bộ (sự cố proxy gần như không thể xử lý trong ngày diễn ra)
- [ ] **Chốt lộ trình hôm nay** (90 phút / 3 giờ / 8 giờ) — quyết định trước theo quỹ thời gian có sẵn

### D-1 (Hôm trước)

- [ ] Nắm danh sách người chưa cài xong → hỗ trợ riêng hoặc nhắn đến sớm 30 phút vào ngày hôm sau
- [ ] Chuẩn bị đường phát `data.zip` (thư mục chia sẻ nội bộ hoặc USB — đề phòng Wi-Fi nghẽn trong ngày học)
- [ ] **Kiểm tra bộ chấm điểm Đấu Boss**: mở trực tiếp `data/boss/boss.html`, thử nhập 5 đáp án xem có ra 100 điểm không
- [ ] **Kiểm tra R-1**: mở `data/buggy_yield.html` trên trình duyệt xem có ra màn hình trắng + `TypeError` trong Console không
- [ ] Kiểm tra môi trường trình chiếu: chạy server bằng `npm run dev` → vào console diễn giả `http://localhost:8080/present/` bắt đầu trình chiếu "Workshop thực hành Vibe Coding", copy sẵn link khán giả (`http://<LAN IP>:8080/live`)
- [ ] Nếu là lộ trình 8 giờ: kiểm tra xem mạng nội bộ có mở được CDN (thư viện biểu đồ · sql.js) không — nếu bị chặn thì làm theo câu "Khi bị kẹt" ở nâng cao A-1 · A-2
- [ ] Chuẩn bị đồng hồ bấm giờ cho bài thực hành (tốt nhất là loại chiếu được lên máy chiếu)

### Sáng ngày diễn ra

- [ ] Kiểm tra lại trạng thái cài đặt của những người đến trước (checklist Tiết 0)
- [ ] Với người chưa cài được thì **trợ giảng ngồi kèm sát bên** để xử lý cùng (vì thực hành cá nhân nên không ghép cặp cho qua)
- [ ] Khởi chạy server Q&A + dán URL truy cập cho khán giả lên bảng/slide đầu — **thông báo ngay từ đầu đây là kênh đặt câu hỏi ẩn danh**

## Khi bị cháy giờ — Thứ tự ưu tiên cắt giảm

Trễ bao nhiêu thì cắt theo thứ tự từ trên xuống dưới:

1. **Toàn bộ mục 🚀 Làm thêm ở mỗi bài** — vốn là van xả thời gian
2. **Các công thức (Recipe)** — chỉ chèn thêm ở bản cả ngày nên bỏ đầu tiên
3. **4 thẻ mẫu** · **KEY MESSAGE (Cùng một AI nhưng…)** — các slide đọc lướt rồi qua
4. **LAB S-2 (Biên bản họp)** — học viên đã có trải nghiệm copy-paste ở S-1 rồi. Gộp dùng luôn cả thời gian đệm 0:40
5. **LAB M-2 (File prompt)** → Giảng viên demo 1 phút trên màn hình rồi rút gọn thành "về nhà chạy thử prompt này nhé"
6. **LAB V-1 (Tự kiểm chứng)** → Rút 20 phút xuống 10 phút. Chỉ chạy prompt kiểm chứng số ②
7. **Hạ chuẩn đạt Đấu Boss xuống còn Q1~Q3 (60 điểm)**

**Những phần tuyệt đối không được cắt**: LAB S-1 (thành công copy-paste đầu tiên) · R-1 Biểu đồ bị hỏng · **Đấu Boss** ·
M-1 ① Chọn loại · **Bậc thang LAB M-1 (Công cụ của tôi)**.
Trục đi từ copy-paste đơn giản để kết thúc bằng công cụ cho công việc của mình chính là toàn bộ giá trị của buổi học.

## Ngược lại, nếu còn dư thời gian

- Mở rộng bằng mục 🚀 Làm thêm của từng bài
- Chèn thêm công thức (xem khung giờ ở bảng 8 giờ phía trên) — **cấm 3 bài liên tiếp**
- Giảng viên demo trực tiếp nhánh nâng cao (đặc biệt là A-4 Triển khai GitHub Pages — phản hồi tốt nhất)
- Kéo dài LAB M-1 từ 25 phút → 40 phút (dành cho STEP 3). Bài này càng có nhiều thời gian thì sản phẩm càng chất lượng

## Tiêu chí đánh giá thực hành (Dành cho giảng viên)

Mỗi slide đều có "Tiêu chí hoàn thành", nhưng tiêu chuẩn chung để quyết định cho đi tiếp như sau:

| Bài thực hành | Mức này là đạt (có thể đi tiếp) | Lỗi hay gặp → Cách xử lý |
| --- | --- | --- |
| LAB 0 Thuật ngữ | Ra được bảng 3 cột và sửa tiếp trong cùng hội thoại | Mở hội thoại mới → "Cứ nói tiếp ngay trong hội thoại trước là được" |
| S-1 Bộ chuyển đổi | Hiện trên trình duyệt và 760 Torr → 101325 Pa | Không biết file tạo ra nằm ở đâu → "Báo cho tôi đường dẫn file vừa tạo" |
| S-2 Biên bản họp | Bảng action khớp ghi chú, ô trống ghi "Chưa xác định" | Tự bịa người phụ trách → "Xóa giúp tôi các câu không có trong ghi chú" |
| R-1 Giải cứu | Màn hình trắng → khôi phục biểu đồ + thử đủ copy-paste lỗi · mô tả · hoàn tác | Không mở Console → Bắt đầu lại từ F12 (Mac ⌥⌘J) |
| B-1 Điền khuyết | Đã gửi bằng **câu chữ của chính mình** và sửa lại 1 lần | Trợ giảng viết hộ → Bài thực hành này coi như mất tác dụng |
| D-1 Đấu Boss | Từ 60 điểm trở lên · không đếm đáp án bằng tay | Mở CSV tự soi bằng mắt → Kéo quay lại bằng câu "Hãy để công cụ đếm" |
| V-1 Tự kiểm chứng | Phát hiện 2 vi phạm + đã chạy thử prompt kiểm chứng số ② | Tin luôn kết quả → Chỉ lại vào prompt kiểm chứng |
| M-1 Công cụ của tôi | Đến được STEP 2 bậc thang — mở được v1 với dữ liệu giả và thấy giá trị đã cài (đến bảng kiểm chứng STEP 3 là xuất sắc) | Cố làm cho hoàn chỉnh → "Chạy được một nửa là đạt" / Định gắn dữ liệu thật → Chỉ lấy định dạng, giá trị là giả |
| M-2 Đóng gói | Lưu lại được một file | Quá cầu toàn → "Một trang ghi chú là đủ" |

## Kịch bản xử lý sự cố thường gặp

Các tình huống lặp đi lặp lại tại lớp và hướng xử lý bước đầu. Vấn đề cài đặt bản thân công cụ thì dùng nguyên phần xử lý sự cố của [Tiết 0 — Cài đặt & Thao tác cơ bản](../setup/).
Trường hợp cùng một lỗi quay đi quay lại thì trỏ sang [Càng sửa càng rối — Debug cùng AI](../debugging/).

| Tình huống | Cách xử lý |
| --- | --- |
| Công cụ không phản hồi / vượt hạn mức | Có thể đã chạm hạn mức sử dụng — nghỉ tay một chút hoặc làm tiếp trên máy trợ giảng. Trấn an rằng không phải máy hỏng |
| Công cụ không tìm thấy thư mục data | Do chạy nhầm ở thư mục khác. Tắt công cụ rồi mở lại đúng trong thư mục thực hành |
| Gặp lỗi rồi đơ người ra | Nhắc lại quy tắc "lỗi thì copy-paste" — khen công khai người đầu tiên copy-paste lỗi thành công thì sau đó câu hỏi sẽ giảm hẳn |
| Kết quả bị đi chệch hướng | "Chỉ hoàn tác phần vừa đổi giúp tôi" / "Quay lại phiên bản chạy tốt lúc nãy giúp tôi" |
| Không ai hỏi gì | Chỉ vào **câu hỏi ẩn danh trên widget Q&A**. Không yêu cầu giơ tay |
| Chênh lệch tiến độ giãn rộng | Người nhanh chuyển sang 🚀 Làm thêm hoặc công thức. Người chậm tập trung trải nghiệm "vòng lặp" thay vì làm cho xong |
| Bài điền khuyết không viết được gì | Không viết hộ mà **mở nút gợi ý**. Vẫn kẹt thì chỉ cho điền 2 mảnh "cái gì / thành cái gì" |
| Điểm Đấu Boss không tăng | Quay về kiểm tra Q1 (số lượng) — xem công cụ có đọc đúng file không |
| Chưa chọn được chủ đề cho bài cuối | Cho chọn 1 thẻ loại ở M-1 ① **trong 30 giây**, lấy nguyên chủ đề ví dụ của loại đó. Chọn cái nào thì điều học được cũng giống nhau |
| Ở M-1 không có dữ liệu riêng của mình | Cho chạy STEP 3 bằng file luyện tập của loại đó (`yield.csv` · `pm_assets.csv` · `tool.log` · `specs/etch_spec.md`), rồi đối chiếu với đáp án ở bảng trên |
| Muốn dùng dữ liệu thật | Hôm nay cấm (quy tắc bổ sung của workshop này). Chỉ vào slide "Trước khi dùng với dữ liệu thật" |
| Lỗi font chữ (CSV/Excel) | "Có vẻ bị lỗi encoding, hãy lưu lại theo chuẩn UTF-8 (BOM) rồi đọc lại giúp tôi" |

## Mẹo điều phối

- **Lấy trung vị làm chuẩn tốc độ**: Không căn theo người nhanh nhất hay chậm nhất mà căn theo mức giữa của cả phòng. Hai đầu sẽ được hấp thụ bằng van xả (công thức / 🚀 Làm thêm).
- **Tuyên bố bằng lời mỗi lần đổi hình thức**: "Nào, lần này không phát prompt đâu nhé" / "Lần này sẽ chấm điểm đấy" —
  chỉ riêng việc nói to để báo hiệu chuyển nhịp đã giúp tái thiết lập sự tập trung. Đây là công cụ rẻ nhất để chống nhàm chán.
- **Không vội ở bài thực hành đầu tiên**: Ở S-1 phải chờ đến khi mọi người đều nhìn thấy kết quả. Ai bị tụt ở đây sẽ không theo kịp đến cuối.
- **Không ép phát biểu**: Kiểm tra tiến độ qua Q&A ẩn danh, chia sẻ cuối buổi chỉ dành cho người xung phong.
  Nếu không ai giơ tay thì giảng viên tự giới thiệu 2–3 sản phẩm đã quan sát được rồi kết thúc.
- **Dùng URL thay vì chia sẻ màn hình**: Khi bắt đầu trình chiếu từ console diễn giả, màn hình khán giả sẽ tự động đồng bộ.
  Người bị chậm có thể tắt "Theo dõi diễn giả" để tự xem theo tốc độ của mình.
- **Tuyệt đối không hy sinh thời gian bài thực hành cuối**: Đây là khoảng thời gian duy nhất trong ngày để học viên làm ra "thứ của riêng mình".

## Lưu ý khi cập nhật tài liệu

- Nếu đổi thời gian biểu, phải cập nhật đồng thời bảng trong tài liệu này và các **slide `TODAY · 3 giờ Tiêu chuẩn` · `TODAY · 8 giờ Cả ngày`**
- Liên kết giữa các slide dùng `<section id>` chứ không dùng số thứ tự: `#/day-8h`, `#/m1-pick`, `#/m1-a`~`#/m1-d`, `#/m1-check`,
  `#/ap-index`, `#/ap-1`~`#/ap-11`, `#/adv-a1`, `#/adv-a4`, `#/mini-project`. Thêm bớt slide không làm hỏng link, nhưng đổi id sẽ làm gãy link
- Nếu sửa file luyện tập (`data/`), phải cập nhật đồng thời đáp án ở mục 「✅ Tiêu chí hoàn thành — Nếu dùng file luyện tập」 trên slide bậc thang M-1, ghi chú diễn giả ở slide Data Pack, bảng trong tài liệu này, và **đóng gói lại `data.zip`**:
  `cd workshop && rm data.zip && zip -X -r -q data.zip data -x 'data/boss/*' -x '*.DS_Store'`
- Nếu thêm/xóa bài thực hành, cần rà soát lại ① chip lộ trình (`⚡90`/`🔷3h`/`⬛8h`) ② thứ tự ưu tiên cắt giảm ③ số lượng công thức (trên thẻ lộ trình · trang bìa công thức · bảng chọn)
- Mỗi slide thực hành bắt buộc phải có đủ 3 phần: `Điều sẽ học` · `✅ Tiêu chí hoàn thành — Kiểm tra bằng mắt` · `🚑 Khi bị kẹt`
- Kiểm tra xem **các hình thức có bị lặp liên tiếp không** — đây là quy tắc cấu trúc của bộ slide. Ngoại lệ duy nhất là phần làm nóng tay đầu giờ (LAB 0 · S-1 · S-2) và cụm MY TOOL cuối giờ (M-1 ① · Ⓐ~Ⓓ · ③ → M-2), điều này đã được nêu rõ trong slide Nhịp điệu
- **Không phá vỡ nguyên tắc làm việc cá nhân** — trước khi thêm bài tập theo cặp, gọi lần lượt phát biểu hay đánh giá chéo, phải kiểm tra xem có gây áp lực cho học viên mục tiêu không
- Nếu đổi dữ liệu Đấu Boss, phải cập nhật đồng thời mã hash đáp án (FNV-1a) trong `data/boss/boss.html` và bảng spoiler trong tài liệu này
- 3 câu cam kết bảo mật là chung cho toàn series (bản chuẩn `../security/`). Không tự sửa trong bộ slide này, quy tắc riêng của workshop chỉ gắn thêm dưới dạng "Thêm một quy tắc riêng cho workshop này"
- Tính cập nhật của câu lệnh cài đặt và khởi chạy công cụ được quản lý tập trung ở bộ slide `setup/` — không viết trùng lặp trong bộ slide này
- Hiệu ứng chuyển động chỉ có đúng 1 lần quét wafer map ở trang bìa (khoảng 1 giây, không lặp) và fade khi chuyển slide. Nếu bật `prefers-reduced-motion` thì tắt cả hai. Không đưa thêm hiệu ứng trang trí vào
