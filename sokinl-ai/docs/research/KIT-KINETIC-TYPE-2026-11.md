# Research — chủ đề kit `kinetic-type` (Chữ động / Quote 9:16 data-only)

- Ngày: 2026-11-01 · slot G0: `kit-roadmap.md` #23 (prototype) · trạng thái: **đủ chốt chủ đề kit & khuôn kỹ thuật**.
- Câu hỏi: *"Video quote/insight chữ động 9:16 trên TikTok/Reels chạy theo nhịp gì, Remotion giải bài toán animation ra sao, và kit mình khác gì các video giải thích?"*
- Kết luận 1 dòng: **đây là định dạng visual quote/insight tối giản 12–25s 9:16 music-only (không voice, không ảnh); khuôn chuẩn = hook 1 cụm từ nảy mạnh (0–2s) → câu quote dựng dần (2–8s) → 1–3 số liệu slam (8–14s) → payoff chốt + signature; khác biệt cốt lõi là 100% data-only từ JSON, sync theo beat grid âm thanh local, 0đ render.**

## Chủ đề & khán giả

- **Chủ đề**: Biến câu quote triết lý, insight kinh doanh, phát ngôn gây chú ý hoặc 3–4 con số thống kê thành video chữ chuyển động (kinetic typography) có năng lượng cao, nhịp điệu dứt khoát.
- **Khán giả & nền tảng**: Người lướt TikTok, Reels, YouTube Shorts thích xem nội dung tri thức ngắn, xem trong trạng thái tắt tiếng (sound-off) hoặc bật nhạc nền trend; creators làm video faceless quote.

## Nguồn (truy cập 2026-11-01)

| # | Nguồn | Nguồn nói gì | Kit mình học được gì / khác biệt |
|---|---|---|---|
| 1 | [ads.tiktok.com — Standard Video Specs](https://ads.tiktok.com/help/article/standard-video-specs) | Chuẩn 9:16 (1080×1920), 30fps; safe zone tránh top 150–200px, bottom 250–350px (caption/CTA) và cạnh phải 120–240px (icon like/share). | Căn toàn bộ chữ động vào safe box giữa màn hình (center 60%), không để chữ văng vào vùng UI native của TikTok/Reels. |
| 2 | [remotion.dev — Spring Animation](https://www.remotion.dev/docs/spring) | Physics-based spring (damping, stiffness, mass) giúp chuyển động mượt tự nhiên, deterministic theo frame không phụ thuộc CSS async. | Dùng Remotion spring() cho các card word-slam/letter-stagger thay vì CSS keyframe để frame render chuẩn xác 100%. |
| 3 | [remotion.dev — Interpolate](https://www.remotion.dev/docs/interpolate) | Ánh xạ tiến trình frame/spring sang thuộc tính translate, scale, opacity với clamp extrapolation. | Điều khiển timing nhịp nhàng theo frame rate, tạo hiệu ứng chữ phóng to nảy bật hoặc đổi màu theo từng cụm từ. |
| 4 | [ads.tiktok.com — Video Creation Specs](https://ads.tiktok.com/help/article/video-creation-specs) | Thời lượng tối ưu 9–15s cho short-form video; nhịp chuyển cảnh dưới 2–3s giữ retention rate. | Giới hạn kịch bản kinetic 12–25s, chuyển động chữ đổi nhịp mỗi 1–2s theo beat grid âm thanh. |

## Luật tách (G2 khác biệt với kit gần nhất)

- **So với `tech-brief` (#03)**:
  - *Năng lực mới*: Engine typography thuần tuý sync trực tiếp theo beat grid âm thanh và SFX hits; không cần engine sơ đồ/timeline hay voice TTS.
  - *Loại nội dung mới*: Chữ là nhân vật chính (quotes, stats, punchlines), music-only (không lời bình thoại), ngắn 12–25s. `tech-brief` là giải thích công nghệ có voiceover 30–60s, có sơ đồ logic.
- **So với `product-promo` (#07)**:
  - *Năng lực mới*: Data-only renderer từ `script.json`, không cần pipeline xử lý ảnh packshot hay tách nền sản phẩm.
  - *Loại nội dung mới*: Trích dẫn triết lý, số liệu vĩ mô, tuyên ngôn; không bán sản phẩm cụ thể.
- **Ranh giới cứng**: Nếu nội dung cần voice đọc giải thích dài → dùng `tech-brief` hoặc `explainer`. Nếu cần hiển thị ảnh sản phẩm → dùng `product-promo`. `kinetic-type` chỉ dành cho nội dung 100% data-only, chữ + số + nhạc.

## Đầu vào tối thiểu

- 1 câu hook ngắn (1–3 từ, ví dụ: "SỰ THẬT LÀ...").
- 1 câu quote/insight cốt lõi (8–14 từ, kèm danh sách từ cần nhấn mạnh).
- 1–3 con số thống kê hoặc mốc dữ liệu (ví dụ: "80%", "3 năm", "0 đồng").
- 1 câu chốt payoff + chọn 1 trong 3 theme (`ink-editorial`, `neon-signal`, `kinetic-brutal`).

## Rủi ro & giải pháp

- **Bản quyền âm thanh**: Nhạc nền TikTok thay đổi liên tục; kit dùng beat CC0 bundled local làm khung nhịp, cho phép người dùng thay file MP3 hoặc đăng tắt tiếng rồi ghép nhạc hot trend trên app.
- **Sai lệch trích dẫn / số liệu**: Yêu cầu người dùng tự chịu trách nhiệm về tính xác thực của câu quote; script mẫu ghi rõ là demo.
- **Trùng lặp nội dung**: Tránh template đơn điệu bằng cách chia 3 style rõ rệt (giấy mực / neon dark / brutalist).

## Phán quyết G2 — 2026-11-01 (DSH kiểm tay · anh Long chốt: khác ở **NĂNG LỰC**)

**Kết luận: GIỮ thành kit riêng (slot 23), không hạ thành style của `tech-brief`.**

Bằng chứng DSH tự đo (không lấy lời worker), nguồn `~/.claude/skills/`:

| Điểm khác | Trạng thái kiểm | Ghi chú |
|---|---|---|
| 6 động tác chữ `lead-word-zoom-assemble` · `flying-words` · `type-assembly-moves` · `countdown-arc-scatter` · `marker-underline-title` · `word-relay-geometry` | ✓ **có thật, duy nhất** — grep trong `agentvid-motion-tech-brief-9x16` = 0 hit, không kit nào khác có | Đây là **năng lực mới thật**: thư viện động tác chữ |
| Engine sync beat grid + SFX hit | ✗ **KHÔNG mới** — `tech-brief` đã có `scripts/fit-beat-grid.py`, `compose-synth-music.mjs`, `build-timeline.mjs`, `cues.json` SFX | Bỏ claim này khỏi Luật tách |
| Music-only, không voice | ✗ **KHÔNG mới** — `tech-brief` đã có `theme.json narration:"none"` + test `scripts/tests/music-only-mode.test.mjs` | Bỏ claim này |
| Bộ script | ✗ **giống 100%** (`comm` diff = rỗng) | Khác biệt nằm ở `template/scenes` + `template/motion` + `theme.json`, không ở engine |

**Ranh giới cứng (đã sửa theo bằng chứng):**
- Cần sơ đồ/timeline/screenshot, giải thích có voice → `tech-brief`.
- Cần **chữ là nhân vật chính** với 6 động tác trên, 10–25s, 0 ảnh, 0 sơ đồ → `kinetic-type`.
- Không dùng `kinetic-type` cho nội dung cần dựng sơ đồ logic — nó không có scene diagram.

**Chặn trước G3 (phải chốt):** tồn tại **2 engine cùng slot 23** — `agentvid-motion-kinetic-type-9x16`
(Remotion, 22 card shotcraft, style ink-editorial/neon-signal/kinetic-brutal, music-only) và
`agentvid-motion-tech-type-9x16` (HyperFrames kế thừa tech-brief, style night-teal/grid-whiteboard/paper-type).
Doc này đang tả style của bản **kinetic-type-9x16**, còn handoff ghi engine `tech-type-9x16`. Chọn 1 trước khi render mẫu, engine còn lại đóng băng/archive.
