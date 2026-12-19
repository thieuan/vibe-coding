# Cách dạy kiến thức cho LLM

Slide hội thảo về hệ thống hóa kiến thức trong kỷ nguyên LLM (Reveal.js, tệp đơn `index.html`).
Giới thiệu bốn khái niệm theo thứ tự (mức độ trưởng thành): **LLM Wiki → RAG → Knowledge Graph → Ontology** với kết luận là "bắt đầu từ nhỏ",
phần sau là **5 bài thực hành giao việc bằng Prompt** cho Agent như Claude Code để tự tay tạo ra những tệp hữu ích dùng được ngay.

## Nội dung chính

| Chương | Nội dung | Hình thức |
| --- | --- | --- |
| CH 1 · LLM và Kiến thức | Phép ví von nhân viên mới, bản chất và cách trị Hallucination, 3 cách nạp kiến thức (đưa toàn bộ · RAG · Fine-tuning), bản đồ buổi học hôm nay | Lý thuyết |
| CH 2 · LLM Wiki | Kiến thức ở nơi không đọc được coi như không tồn tại, Markdown, 4 nguyên tắc viết, điểm vào INDEX.md (về CLAUDE.md xem → `agent-skills/`), giới hạn của Wiki | Lý thuyết |
| CH 3 · RAG | 3 bước của Retrieval-Augmented Generation, Embedding & Vector DB (thu gọn), Chunking, Từ khóa vs Vector, 4 kiểu thất bại, Agentic RAG | Lý thuyết |
| CH 4 · Knowledge Graph | Câu hỏi liên kết, Triple & GraphRAG (thu gọn), Multi-hop, "Đừng biến mọi thứ thành đồ thị" | Lý thuyết |
| CH 5 · Ontology | Bất đồng thuật ngữ, thang cấu trúc hóa & 5 thành phần (thu gọn), bắt đầu bằng từ điển thuật ngữ | Lý thuyết |
| CH 6 · Bắt đầu từ nhỏ | Bốn công cụ là các lớp chồng lên nhau, lộ trình "10 tài liệu → chỉ nâng từng bước khi có tín hiệu" | Lý thuyết |
| Thực hành 1–5 | Wiki + INDEX + quy tắc trả lời → FAQ có dẫn nguồn → Bản đồ phụ trách & quan hệ → Từ điển thuật ngữ + kiểm tra quy tắc → Bước tiếp theo cho nhóm mình | Thực hành |
| Phụ lục | Cheat sheet Prompt | — |

Chế độ toàn bộ gồm 37 slide (chế độ cốt lõi 30 slide), thời lượng khoảng 90 phút (Khái niệm ~40 phút + Thực hành ~50 phút).
Đồ chuẩn bị cho phần thực hành chỉ cần **công cụ Agent (Claude Code, v.v.) + một thư mục trống** — được thiết kế để trải nghiệm khái niệm
mà không cần cài đặt Embedding API hay Vector DB.

### Thành phẩm sau thực hành

| Thực hành | Thành phẩm | Tiêu chí hoàn thành (kiểm tra bằng mắt) |
| --- | --- | --- |
| 1 · Tạo Wiki (15 phút) | `wiki/` · `wiki/INDEX.md` · `CLAUDE.md` (3 dòng) | Nhìn toàn cảnh qua một trang INDEX.md, gắn nhãn "Đã bãi bỏ" cho quy định cũ |
| 2 · Trả lời có căn cứ (10 phút) | `FAQ.md` | Nội dung không có thì đáp "Không có trong tài liệu", hỏi "nghỉ lễ/nghỉ phép" vẫn tìm đúng tài liệu phép năm, mọi câu trả lời FAQ đều có nguồn |
| 3 · Bản đồ quan hệ (10 phút) | `triples.csv` · `team-map.html` | Mở được bản đồ và trả lời được ảnh hưởng khi thay thiết bị theo đường dẫn |
| 4 · Thống nhất thuật ngữ (10 phút) | `GLOSSARY.md` (+ 2 dòng quy tắc) | Các node ACME bị tách rời được gộp lại và xuất hiện danh sách vi phạm quy tắc |
| 5 · Áp dụng cho nhóm mình (5 phút) | `NEXT-STEPS.md` | 3 dòng việc cần làm tuần này + tín hiệu để chuyển sang bước tiếp theo |

Khi thực hành với tài liệu thật của nhóm, tuân thủ cam kết bảo mật chung của chuỗi bài: ① Bí mật công ty và dữ liệu thật chỉ dùng trên công cụ được công ty phê duyệt — nếu phân vân thì không đưa vào.
② Không để lại API key hay mật khẩu trong code, hội thoại hay commit — nếu đã lọt thì phải cấp lại key mới chứ không chỉ xóa. ③ Chính sách của công ty luôn được ưu tiên cao hơn tài liệu này. → `../security/`

## Chạy và trình chiếu

- **Xem tĩnh**: Mở `index.html` bằng trình duyệt hoặc host tĩnh (GitHub Pages, v.v.) thì chỉ chạy phần slide.
- **Trình chiếu thực tế (kèm Live Q&A)**: Chạy từ thư mục gốc của repository

  ```bash
  npm run dev
  # Diễn giả:  http://localhost:8080/knowledge/?present
  # Khán giả:  http://localhost:8080/knowledge/
  ```

  Câu hỏi và phản hồi được nối liền trong một phiên duy nhất của nền tảng trình chiếu (xem README ở thư mục gốc).

## Cheat sheet Prompt (bản phát cho học viên)

| Tình huống | Hãy nói với Agent như sau |
| --- | --- |
| Chuyển đổi | Hãy chuyển tệp Word/PPT/PDF này sang Markdown. Bảng giữ dạng bảng, hình ảnh chuyển thành mô tả văn bản |
| Wiki hóa | Hãy tái cấu trúc thư mục này thành Wiki — gồm metadata, mỗi tài liệu một chủ đề và INDEX.md |
| Quy tắc trả lời | Ghi 3 dòng vào CLAUDE.md: đọc từ INDEX.md · ghi rõ nguồn · không có căn cứ thì trả lời "Không có trong tài liệu" |
| Trả lời có căn cứ | Hãy tìm căn cứ trong tài liệu và trả lời kèm nguồn. Không có thì nói không có |
| FAQ | Chỉ dựa trên thư mục này, hãy tạo 10 câu hỏi FAQ cho nhân viên mới — mỗi câu trả lời kèm nguồn, không có căn cứ thì bỏ |
| So sánh tìm kiếm | Hãy tìm câu hỏi này theo cả hai cách: khớp từng chữ và theo ngữ nghĩa, rồi so sánh kết quả |
| Trích xuất đồ thị | Hãy trích xuất các triple từ tài liệu — chỉ cho phép 4 loại thực thể và 4 loại quan hệ, ghi rõ căn cứ |
| Bản đồ quan hệ | Hãy vẽ các triple thành một tệp HTML duy nhất — phân màu theo loại, mở được không cần internet |
| Multi-hop | Hãy tìm tất cả đường nối giữa X và Y trong đồ thị |
| Từ điển thuật ngữ | Hãy tìm các thuật ngữ gọi khác nhau cho cùng một đối tượng và tạo tệp GLOSSARY.md |
| Quy tắc | Hãy viết 2–3 dòng quy tắc cần tuân thủ bên dưới từ điển thuật ngữ |
| Kiểm tra chất lượng | Hãy tìm các tài liệu vi phạm quy tắc và liệt kê thành danh sách |
| Độ mới dữ liệu | Hãy tìm các tài liệu quá 6 tháng và tạo danh sách yêu cầu xác nhận theo từng người phụ trách |
| Học hỏi | Hãy giải thích quá trình bạn vừa làm theo cách dễ hiểu cho người mới bắt đầu |

## Tài liệu xem thêm

- [Chuỗi hội thảo Vibe Coding](../)
- [Context — Bàn làm việc của AI Agent](../context/) — Hội thảo tiền đề mà CH 1 của deck này tiếp nối
- [Truyền lại bí quyết cho AI — CLAUDE.md · Agent Skills](../agent-skills/) — Bản chuẩn về cách viết CLAUDE.md
- [Để công cụ tự chạy — Kết nối · Lịch chạy · Chia sẻ nhóm](../automation/) — Khi kết nối với công cụ nội bộ
- [Git & GitHub tối thiểu cho Vibe Coding](../github/) — Khi quản lý Wiki bằng git
