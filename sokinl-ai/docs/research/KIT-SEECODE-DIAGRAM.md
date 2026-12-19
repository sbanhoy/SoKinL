# Research — chủ đề kit `seecode-diagram` (Sơ đồ động biên tập từ JSON spec 9:16)

- Ngày: 2026-12-19 · slot G0: `kit-roadmap.md` #44 · phiếu: `PHIEU-GEM-56` · người cầm: Gem · trạng thái: **G1+G2 xong, chuẩn bị G3**.
- Câu hỏi: *"Làm sao chuyển nhanh một sơ đồ kiến trúc, flowchart, sequence, DB schema hoặc bản vẽ isometric từ JSON spec ngắn thành video dọc 9:16 chuyển động mượt, chữ sắc nét, không phải vẽ tay SVG/HTML?"*
- Kết luận 1 dòng: **dựa trên repo MIT `Aryanutkarsh/SeeCode` (45 loại sơ đồ biên tập SVG/Canvas/HTML từ JSON spec + `scripts/seecode.mjs` render không phụ thuộc package ngoài), xuất khung 9:16 sang MP4 qua bridge FFmpeg.**

## Chủ đề & khán giả

- **Chủ đề**: Giải thích kiến trúc phần mềm, luồng API, sơ đồ quy trình, quyết định nhánh, cơ sở dữ liệu, biểu đồ dữ liệu và kế hoạch đời sống bằng 45 loại sơ đồ chuẩn thiết kế biên tập (`architecture`, `flowchart`, `sequence`, `state`, `db-schema`, `exploded`, `isometric`, `sankey`, v.v.).
- **Khán giả & nền tảng**: Developer, founder, product manager, nhà giáo dục công nghệ và kênh giải thích quy trình trên TikTok, Reels, YouTube Shorts.

## Nguồn (truy cập 2026-12-19)

| # | Nguồn | Nguồn nói gì | Kit mình học được gì / khác biệt |
|---|---|---|---|
| 1 | [GitHub — Aryanutkarsh/SeeCode (MIT)](https://github.com/Aryanutkarsh/SeeCode) | CLI `seecode.mjs` v0.6.5 nhận JSON spec ngắn (≤ 9 node, ≤ 12 edge), tự bố cục, kiểm lỗi (`W_...`), xuất HTML động (chế độ `reveal`, `trace`, `step`, `loop`), SVG thuần không cần Chrome và hỗ trợ `export` MP4/GIF. | Tái sử dụng trực tiếp engine layout & animation từ JSON spec để không bao giờ phải viết SVG/HTML thủ công từng video. |
| 2 | [MDN Web Docs — SVG Animation & Geometry](https://developer.mozilla.org/en-US/docs/Web/SVG) | Vectơ SVG giữ độ sắc nét tuyệt đối khi phóng to sang độ phân giải dọc 1080×1920 mà không vỡ hạt. | Giữ chữ và đường nối dạng vectơ sắc nét trên nền biên tập sạch, tương phản cao. |
| 3 | [FFmpeg Documentation](https://ffmpeg.org/ffmpeg.html) | Chuyển đổi luồng ảnh tĩnh/khung HTML động sang MP4 H.264 `yuv420p` (`+faststart`) và chèn nhạc nền `-14 LUFS`. | Dùng chung bridge `html-skill-render.mjs` để tạo video 9:16 tương thích `qc-kit.mjs`. |

## Luật tách (G2 khác biệt với kit gần nhất)

- **So với `explainer` (#05)**:
  - *Năng lực mới*: Engine tự động bố cục 45 loại sơ đồ kỹ thuật chuẩn (`architecture`, `sequence`, `db-schema`, `er`, `uml`, `wardley`, `sankey`, `isometric`) từ 1 JSON spec ngắn, có `focal` node và motion `trace`/`step` chạy theo đường dữ liệu thật. `explainer` là kịch bản giấy bút/phác chì 60–90s giải thích quy trình nghiệp vụ chung chung.
- **So với `big-canvas` (#09)**:
  - *Năng lực mới*: Bố cục sơ đồ có cấu trúc chính xác (row/col, node/edge có nhãn kỹ thuật, nhập được Mermaid/DOT/PlantUML/SQL/CSV). `big-canvas` là 1 bản đồ tư duy vẽ tay bằng bút trên giấy ấm 90–180s.
- **Ranh giới cứng**: Dùng `seecode-diagram` khi cần trình bày sơ đồ hệ thống, API, dữ liệu, kiến trúc hoặc convert từ Mermaid/SQL/CSV; dùng `big-canvas` khi kể một chủ đề nhiều nhánh dạng mind map vẽ tay.

## Đầu vào tối thiểu

- Loại sơ đồ thuộc 45 loại của SeeCode (mặc định `architecture`, `flowchart`, `sequence`, `isometric`, `exploded`).
- 1 JSON spec ngắn (≤ 9 node, ≤ 12 cạnh để đảm bảo đọc rõ trên màn hình điện thoại 9:16; 1–2 node `focal` và cạnh `primary` nhấn đường chính).
- Tiêu đề + chế độ chuyển động (`reveal`, `trace`, `step`, hoặc `loop`).

## Rủi ro & giải pháp

- **Bản quyền & giấy phép**: Repo gốc `Aryanutkarsh/SeeCode` dùng giấy phép **MIT**, được phép dùng thương mại và tích hợp vào Studio.
- **Quá tải chữ trên khung dọc 9:16**: Giữ ngân sách cứng ≤ 9 node, nhãn node 1–3 từ, nhãn cạnh 1–2 từ; nhiều hơn thì tách thành 2 cảnh/2 video.
- **Thiếu Chrome khi xuất PNG/GIF cục bộ**: `seecode.mjs render` xuất HTML & SVG không cần trình duyệt; khi xuất PNG/MP4 có thể chạy qua bridge `html-skill-render.mjs` với `SEECODE_CHROME` trỏ vào Chromium có sẵn.
