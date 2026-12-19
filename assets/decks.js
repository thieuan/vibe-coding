/*
 * Danh sách bộ slide hội thảo — nguồn dữ liệu chung cho Bảng điều khiển diễn giả (/present/) và thẻ OG (assets/og-deck.html).
 * Giữ đúng thứ tự và nội dung như trang index.html gốc (trang chủ):
 *   00 Trải nghiệm nhanh → Lộ trình cốt lõi (setup → intro → workshop) → 01 · 02 · 03 → Ngoại truyện.
 * Khi thêm thư mục hội thảo mới, chỉ cần thêm một dòng ở đây (định tuyến máy chủ sẽ tự động nhận).
 */
window.SEMINAR_DECKS = [
  { track: '00 Trải nghiệm nhanh', level: 0, id: 'use-cases', emoji: '💡', title: 'Vibe Coding làm được cả việc này', desc: 'Trải nghiệm nhanh 5 phút — Hướng dẫn ứng dụng theo tình huống, bộ slide chiến dịch có thuyết minh' },

  { track: 'Lộ trình cốt lõi', level: 0, id: 'setup', emoji: '🧰', title: 'Tiết 0 — Cài đặt & Thao tác cơ bản', desc: 'Cài đặt · Đăng nhập · Cuộc trò chuyện đầu tiên · Thao tác cơ bản · Top 5 xử lý sự cố' },
  { track: 'Lộ trình cốt lõi', level: 0, id: 'intro', emoji: '🚀', title: 'Vibe Coding là gì?', desc: 'Hội thảo nhập môn gốc — Điểm khởi đầu của chuỗi bài' },
  { track: 'Lộ trình cốt lõi', level: 1, id: 'workshop', emoji: '🛠️', title: 'Workshop thực hành Vibe Coding', desc: 'Thực hành tự chọn lộ trình 90 phút · 3 giờ · 8 giờ — Hướng dẫn giảng viên tại workshop/README.md' },

  { track: '01 Kiến thức cơ bản', level: 1, id: 'prompt', emoji: '🗣️', title: 'Cách giao việc cho AI — Prompt Engineering', desc: 'Khung 3 yếu tố · 8 mẫu Prompt · Vòng lặp tinh chỉnh' },
  { track: '01 Kiến thức cơ bản', level: 1, id: 'ui-ux', emoji: '🎨', title: 'Từ điển thuật ngữ UI/UX cho Vibe Coder', desc: 'Layout · Sidebar · Bách khoa phần tử UI · Giao diện' },
  { track: '01 Kiến thức cơ bản', level: 1, id: 'github', emoji: '🌿', title: 'Git & GitHub tối thiểu cho Vibe Coding', desc: 'Commit · Khôi phục · Hướng dẫn chuẩn triển khai GitHub Pages' },
  { track: '01 Kiến thức cơ bản', level: 1, id: 'debugging', emoji: '🐛', title: 'Càng sửa càng rối — Debug cùng AI', desc: 'Tái hiện · Giả thuyết · Sửa từng lỗi một · Cách xử lý các lỗi nội bộ thường gặp' },

  { track: '02 Đi sâu hơn', level: 2, id: 'context', emoji: '🧠', title: 'Context — Bàn làm việc của AI Agent', desc: 'Nguyên lý cửa sổ Context và Context Engineering' },
  { track: '02 Đi sâu hơn', level: 3, id: 'knowledge', emoji: '📚', title: 'Cách dạy kiến thức cho LLM', desc: 'LLM Wiki · RAG · Knowledge Graph · Ontology' },
  { track: '02 Đi sâu hơn', level: 2, id: 'verification', emoji: '⚖️', title: 'Cách tin tưởng code AI viết — Kiểm chứng & Testing', desc: 'Nấc thang kiểm chứng · Cách tin số liệu phân tích · TDD · AI Review' },
  { track: '02 Đi sâu hơn', level: 3, id: 'orchestration', emoji: '🤖', title: 'Subagent & Orchestration', desc: 'Ủy thác → Cô lập → Báo cáo · 4 mô hình · Làm theo nhóm hay một mình' },
  { track: '02 Đi sâu hơn', level: 0, id: 'security', emoji: '🔐', title: 'AI trong môi trường doanh nghiệp — Bảo mật & Quản trị', desc: 'Cam kết bảo mật chuẩn · Luồng dữ liệu · Prompt Injection · Thiết kế phân quyền' },

  { track: '03 Tự tay thực hành', level: 2, id: 'agent-skills', emoji: '🧬', title: 'Truyền lại bí quyết cho AI — CLAUDE.md · Agent Skills', desc: 'Đóng gói lời giải thích lặp lại thành file · 7 ví dụ thực tế ngành bán dẫn' },
  { track: '03 Tự tay thực hành', level: 2, id: 'making-slides', emoji: '🎬', title: 'Làm slide thuyết trình bằng Vibe Coding', desc: 'Bám mẫu tham chiếu → Phản hồi tọa độ + hiện tượng → Đóng gói thành Skill' },
  { track: '03 Tự tay thực hành', level: 3, id: 'automation', emoji: '🔌', title: 'Để công cụ tự chạy — Kết nối · Lịch chạy · Chia sẻ nhóm', desc: 'Connector (MCP) · Chạy theo lịch · Ứng dụng dùng chung cho cả nhóm' },
  { track: '03 Tự tay thực hành', level: 3, id: 'herdr', emoji: '🐑', title: 'herdr — Điều khiển nhiều Agent cùng lúc', desc: 'Sắp xếp space → tab · Thông báo chờ phản hồi · Quản lý nhiều Agent trên một màn hình' },

  { track: 'Ngoại truyện', level: 'extra', id: 'film', emoji: '🎞️', title: 'Vibe Coding — Phim ngắn 10 phút', desc: 'Giới thiệu 10 phút với hình ảnh chuyển động theo từng cảnh (Khuyến nghị PC · WebGL 2)' },
  { track: 'Ngoại truyện', level: 'extra', id: 'forChildren', emoji: '🎮', title: 'Tự làm game của riêng mình', desc: 'Trẻ em × Phụ huynh — Cùng AI tạo ra trò chơi' },
  { track: 'Ngoại truyện', level: 'extra', id: 'ai-map', emoji: '🗺️', title: 'Bản đồ ngành AI — 2026.11', desc: 'Chiến lược của từng phe — Cập nhật mỗi 3 tháng' },
];
