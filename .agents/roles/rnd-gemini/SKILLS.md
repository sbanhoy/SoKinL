# Cẩm Nang Kỹ Năng R&D (R&D Skills & Knowledge Map) — Gemini Worker

Tài liệu hướng dẫn bắt buộc dành cho **Senior R&D Engineer (Gemini Worker)**. Trước khi bắt đầu bất kỳ vòng R&D nào, kỹ sư phải tra cứu bản đồ kỹ năng này để đọc đúng nguồn tài liệu, không đọc lan man, bảo vệ ngân sách token và đảm bảo chuẩn kỹ thuật hệ thống SoKinL AI.

---

## 1. Bản Đồ Kích Hoạt Kỹ Năng (Skill Decision Matrix)

| Tình huống / Nhiệm vụ R&D | Kỹ năng & Tài liệu bắt buộc phải đọc | File cụ thể cần đọc (Checklist ≤ 2 file) | Trọng tâm cần nắm |
| :--- | :--- | :--- | :--- |
| **Dựng / Thử nghiệm video ngắn 9:16 tổng thể** | `ds-tao-video` | `~/.claude/skills/ds-tao-video/SKILL.md`<br>`~/.claude/skills/ds-tao-video/references/01-stack.md` | Ma trận 20 repo, quy tắc useCurrentFrame, chất lượng âm thanh -14 LUFS, không useFrame. |
| **Lập trình chuyển động & Component Remotion** | `remotion-video-creation` | `~/.claude/skills/remotion-video-creation/SKILL.md`<br>`rules/3d.md` (nếu 3D) hoặc `rules/animations.md` | Timing spring/interpolate, Sequence, AbsoluteFill, ThreeCanvas, tránh bất đồng bộ frame. |
| **Kịch bản AI Video (Veo, Omni Flash)** | `google-flow-scripting` | `~/.claude/skills/google-flow-scripting/SKILL.md`<br>`reference/TEMPLATES.md` | Format continuity @Handle, prompt ảnh storyboard trước khi sinh video, beat-mode. |
| **Quay màn hình / Demo UI tự động** | `ui-demo` | `~/.claude/skills/ui-demo/SKILL.md` | 3 pha Discover → Rehearse → Record, injectCursor overlay, không teleport chuột. |
| **Cắt gọt / Biên tập footage thực tế** | `video-editing` | `~/.claude/skills/video-editing/SKILL.md` | Pipeline 6 tầng: Screen Studio → Claude → FFmpeg → Remotion → Descript; loudnorm FFmpeg. |
| **Viết tài liệu kỹ thuật / Báo cáo R&D** | `article-writing` | `~/.claude/skills/article-writing/SKILL.md` | Lead with concrete proof, không sáo rỗng AI, cấu trúc kỹ thuật có số đo và code. |
| **Định tuyến kit video SoKinL** | `sokinl-video` (router) | `~/.claude/skills/sokinl-video/SKILL.md` | Luật 1 video = đúng 1 kit; 8 kit chuẩn; Gate A/B/C protocol; facts.md truy vết claim. |
| **Nhận diện thương hiệu chuẩn** | `sokinl-brand/` | `sokinl-brand/README.md`<br>`sokinl-brand/brand.default.json` | Tên SoKinL AI, màu mint `#52d6a4`, teal `#264a40`, amber `#ffc21a`, logo assets. |
| **Phân quyền & Chống xung đột 2 Agent** | `COORDINATION.md` | `COORDINATION.md` (mục 2, 3, 8) | Phân tầng ghi, Render lock `.claims/render`, không sửa kit đang chạy, review chéo. |
| **Luật tổng & Phối hợp Studio** | `AGENTS.md` | `AGENTS.md` (mục 0, 9, 10) | DSH chỉ huy, worker thi công, giới hạn context meter, tài khoản Google pool. |
| **Viết task bàn giao Qoder** | `.agents/QODER.md` | `.agents/QODER.md`<br>`.agents/task-template.md` | Quy chuẩn task spec Qoder: write_scope chặt, qc đo được, cấm đọc secret. |

---

## 2. Kỷ Luật Token & Quy Tắc Đọc Tài Liệu (Token Discipline)

1. **Nguyên tắc "Đọc đúng chỗ — Không đọc cả kho":**
   - Tuyệt đối không bao giờ dùng lệnh đọc toàn bộ cả repository lớn (ví dụ không `cat` toàn bộ source repo 100MB).
   - Chỉ đọc file `SKILL.md` hoặc `README.md` ở root, lướt cây thư mục bằng `ls -la` hoặc `find . -maxdepth 2`.
   - Tra cứu chính xác phần đang làm (ví dụ: cần audio thì đọc riêng `rules/audio.md`).
2. **Checklist kiểm tra trước khi đọc:**
   - [ ] Đã xác định rõ câu hỏi kỹ thuật cần giải quyết chưa?
   - [ ] File chuẩn bị đọc có dung lượng ≤ 100 dòng không? Nếu dài, dùng grep/head/tail hoặc ByteOffset.
   - [ ] Có thể giải quyết bằng 1 lệnh kiểm tra ngắn (`test -f`, `git status`) thay vì đọc cả file không?
3. **Giới hạn số file đọc:** Mỗi task R&D chỉ đọc tối đa **3–5 file tài liệu tham chiếu**.

---

## 3. Kiến Thức Nền Tảng Cốt Lõi Từng Skill

### 3.1 `ds-tao-video` — Xương Sống Sản Xuất Video
- **Remotion là nền tảng trung tâm:** Thời gian được định lượng bằng khung hình `useCurrentFrame()`.
- **Cấm tiệt `useFrame()`:** Trong bất kỳ tích hợp 3D R3F nào, phải tính toán chuyển động dựa trên frame của Remotion để đảm bảo video deterministic, không giật lag khi render headless.
- **Tiêu chuẩn chất lượng:** Tỉ lệ 9:16 (1080×1920), 30fps. Âm thanh thoại to rõ, nhạc nền thấp hơn thoại 12–18 dB, chuẩn loudness mạng xã hội: −14 LUFS.

### 3.2 `remotion-video-creation` — Kỹ Thuật Chuyển Động React
- Sử dụng hàm `spring()` và `interpolate()` cho chuyển động mượt mà.
- Bố cục đa tầng bằng `<Sequence>`, `<Series>`, `<AbsoluteFill>`.
- Xử lý assets an toàn bằng `staticFile()` thay vì đường dẫn tương đối cứng.

### 3.3 `sokinl-video` & `sokinl-brand` — Bộ Quy Chuẩn SoKinL AI
- **1 video = 1 kit duy nhất:** Không trộn phong cách giữa các kit.
- **Sự thật trước tiên:** Mọi số liệu, tuyên bố đều phải có căn cứ kiểm chứng tại `facts.md`, không bịa đặt số liệu hay giải thưởng.
- **Brand Palette:** Mint xanh `#52d6a4`, Nền tối `#080d10`, Điểm nhấn hổ phách `#ffc21a`. Logo và watermark phải đúng kích thước theo thư mục `sokinl-brand/assets/`.

### 3.4 `COORDINATION.md` & `AGENTS.md` — Quy Tắc Sinh Tồn Workspace
- **Quyền ghi bất khả xâm phạm:** Tầng đóng băng `~/.claude/skills/**` và mã nguồn đang phục vụ người dùng `sokinl-ai/**` chỉ được phép đọc, không ghi.
- **Khóa render toàn máy:** Chỉ 1 tiến trình render video hoặc Blender chạy tại 1 thời điểm. Luôn kiểm tra và tạo thư mục khóa trước khi xử lý đồ họa nặng.
- **Chuyển giao cho Qoder:** Gemini R&D nghiên cứu và thử nghiệm mẫu; khi cần tích hợp sâu vào mã nguồn studio, Gemini viết task spec theo mẫu `.agents/task-template.md` để DSH giao Qoder thực thi.
