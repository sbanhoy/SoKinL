# Research — chủ đề kit `machine-sim-3d` (Mô phỏng máy 3D & vật lý 9:16)

- Ngày: 2026-12-19 · slot G0: `kit-roadmap.md` #42 · phiếu: `PHIEU-GEM-56` · người cầm: Gem · trạng thái: **G1+G2 xong, chuẩn bị G3**.
- Câu hỏi: *"Làm sao biến một mô tả ngắn ('động cơ turbofan', 'đồng hồ cơ', 'bơm tim LVAD') thành video dọc 9:16 mô phỏng 3D photoreal với số liệu tính từ solver vật lý thật?"*
- Kết luận 1 dòng: **dựa trên repo MIT `AirsupHQ/machine-skill` (Three.js PBR + solver vật lý thuần + `film/` & `record.mjs`), tạo trang HTML đơn lập tự chạy vật lý theo tỉ lệ mét thật, cắt lớp (section caps), bung lớp (explode), X-ray và xuất MP4 9:16.**

## Chủ đề & khán giả

- **Chủ đề**: Giải thích nguyên lý hoạt động của máy móc, động cơ, cơ cấu cơ khí hoặc thiết bị y sinh/công nghiệp qua mô hình 3D kích thước thật, vật liệu PBR (thép, titan, đồng, nhôm, kính) và con số đầu ra (lực đẩy, mô-men xoắn, RPM, lưu lượng, áp suất) do phương trình tính trực tiếp.
- **Khán giả & nền tảng**: Kênh giáo dục kỹ thuật, công nghệ, reviewer phần cứng, đào tạo nội bộ trên TikTok, Reels, YouTube Shorts.

## Nguồn (truy cập 2026-12-19)

| # | Nguồn | Nguồn nói gì | Kit mình học được gì / khác biệt |
|---|---|---|---|
| 1 | [GitHub — AirsupHQ/machine-skill (MIT)](https://github.com/AirsupHQ/machine-skill) | Pipeline 1 dòng mô tả → 1 file HTML Three.js 0.170 tự chứa (`kit/lab-kit.js`, `examples/turbofan.html`) + script quay phim `scripts/record.mjs` và chế độ `?film=1` đồng bộ frame. | Lấy trực tiếp kiến trúc `Lab` + `MAT` + `GEO` + `autoFilm` để dựng mô hình 3D tỷ lệ thật, section caps đặc và nút `Break it`. |
| 2 | [Three.js Documentation](https://threejs.org/docs/) | Hệ thống vật liệu PBR (`MeshPhysicalMaterial`), clipping planes cho cutaway, ánh sáng studio và `WebGLRenderer` xuất khung hình ổn định. | Dùng `MeshPhysicalMaterial` + finish vi mô (`turned`, `brushed`, `cast`) để phân biệt thép/nhôm/đồng/nhựa thay vì một màu xám phẳng. |
| 3 | [Playwright — Page API](https://playwright.dev/docs/api/class-page) | Điều khiển đồng hồ khung hình deterministic trên Chromium headless, chụp từng frame sạch không phụ thuộc tốc độ GPU thời gian thực. | Dùng chế độ step-clock `?film=1` để xuất 1080×1920 @30fps ổn định và không bị giật khung hình. |
| 4 | [FFmpeg Documentation](https://ffmpeg.org/ffmpeg.html) | Mã hoá chuỗi khung hình sang H.264 `yuv420p` (`+faststart`) và chuẩn hoá âm lượng loudness về `-14 LUFS` theo chuẩn mạng xã hội dọc. | Dùng bridge `sokinl-ai/app/tools/html-skill-render.mjs` ghép MP4 9:16 chuẩn `qc-kit.mjs`. |

## Luật tách (G2 khác biệt với kit gần nhất)

- **So với `system-decode` (#34)**:
  - *Năng lực mới*: Mô phỏng hình học 3D PBR (`Three.js`) theo kích thước mét thật, cắt mặt cắt đặc (solid section caps), hiệu ứng dòng chảy/khói lửa/tia lửa (`flow`, `plume`, `sparks`) và trạng thái hỏng có tính toán (`breakIt`). `system-decode` là sơ đồ khối/băng chuyền 2D SVG/HTML.
  - *Loại nội dung mới*: Máy móc/động cơ vật lý có phương trình vận hành (Brayton, lưu lượng, mô-men) thay vì luồng nghiệp vụ/hệ thống trừu tượng.
- **So với `app-teardown` (#15)**:
  - *Năng lực mới*: Mô hình 3D dựng hoàn toàn bằng code (`GEO.lathe`, `GEO.rotor`, `GEO.gear`) không cần ảnh packshot, có solver động học & nhiệt phát sáng (`heatGlow`) theo thời gian thực. `app-teardown` dựa trên ảnh packshot tách nền nhiều lớp CSS 3D axonometric.
- **So với `machine-teardown-3d` (#43)**:
  - *Ranh giới rõ*: `machine-sim-3d` tập trung vào **1 máy hoàn chỉnh + solver vật lý + 1 slider + chế độ cắt/bung/breakIt** kiểu studio ảnh sản phẩm (`AirsupHQ/machine-skill`). `machine-teardown-3d` tập trung vào **bóc tách đa cụm cơ cấu + panel đồng hồ telemetry + score âm thanh cơ khí đồng bộ timeline** (`elvarofficial/teardown`).

## Đầu vào tối thiểu

- Tên máy/động cơ cụ thể (ví dụ: động cơ phản lực turbofan, bơm ly tâm, máy nén khí).
- 5–10 kích thước thật (m hoặc mm) và 3–6 phương trình vật lý/hằng số vận hành (để đối chiếu điểm làm việc với số công khai).
- 1 chỉ số chính (`hero`: lực đẩy, RPM, lưu lượng, công suất) và 1 chế độ hỏng (`breakIt`) nếu muốn minh hoạ kịch bản quá tải.

## Rủi ro & giải pháp

- **Bản quyền & giấy phép**: Repo gốc `AirsupHQ/machine-skill` dùng giấy phép **MIT**, được phép dùng thương mại và tích hợp vào Studio (giữ attribution MIT trong `LICENSE` khi chép mã nguồn).
- **Trùng số liệu bịa đặt**: Mọi chỉ số trên màn hình phải xuất phát từ hàm solver và đối chiếu trong phạm vi ±20% với số công khai của thiết bị thật.
- **Lỗi render headless GPU / thiếu Chrome**: Bridge `html-skill-render.mjs` kiểm tra đường dẫn Chrome/Chromium (`SEECODE_CHROME` / `CHROMIUM`), kiểm soát `df -h . >= 4 GiB` và `tools/core/render-lock.sh` trước khi chạy.
