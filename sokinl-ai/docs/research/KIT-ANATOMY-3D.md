# Research — chủ đề kit `anatomy-3d` (Giải phẫu kỹ thuật isometric SVG + WebGL 9:16)

- Ngày: 2026-12-19 · slot G0: `kit-roadmap.md` #46 · người cầm: Gem · trạng thái: **G1+G2 xong, Đợt 2**.
- Câu hỏi: *"Làm sao giải thích một khái niệm kỹ thuật trừu tượng (cache key, GPU context, separable blur, cơ cấu khoá) bằng một vật thể vật lý isometric tinh xảo, đầy đủ chi tiết nhỏ và đúng thứ tự che khuất?"*
- Kết luận 1 dòng: **dựa trên repo MIT `wheresryan22/anatomy` (`kit/iso-kit.mjs`, `kit/lathe.mjs`, `kit/tube.mjs`, `kit/audit.mjs` + WebGL shader tuỳ chọn), dựng hình vật thể isometric 4-tone có khung thẻ & readout trực tiếp sang MP4 9:16.**

## Chủ đề & khán giả

- **Chủ đề**: Minh hoạ kỹ thuật kiểu "dụng cụ trên bàn thợ" (ổ khoá pin-tumbler, đồng hồ so, ngăn kéo bộ nhớ, máy in gantry, động cơ tên lửa trên giá thử) để biến khái niệm phần mềm/cơ khí/điện tử thành cơ cấu dễ nhận ra ngay.
- **Khán giả & nền tảng**: Kênh kỹ sư, product/design, blog công nghệ, tài liệu nội bộ trên TikTok, Reels, YouTube Shorts.

## Nguồn (truy cập 2026-12-19)

| # | Nguồn | Nguồn nói gì | Kit mình học được gì / khác biệt |
|---|---|---|---|
| 1 | [GitHub — wheresryan22/anatomy (MIT)](https://github.com/wheresryan22/anatomy) | Bộ dựng isometric SVG chính xác (`iso-kit.mjs`, `lathe.mjs`, `tube.mjs`), kiểm toán hình học `audit.mjs` (va chạm, thứ tự vẽ) và chế độ 3D xoay beta (`turn.mjs`). | Vẽ vật thể thật có chiều dày, bevel, ốc vít, thước chia vạch và sắc độ 4-tone (`lo`/`mid`/`hi`/`lit`) thay vì hộp phẳng vô hồn. |
| 2 | [MDN Web Docs — SVG](https://developer.mozilla.org/en-US/docs/Web/SVG) | Vectơ SVG giữ nét sắc khi thu phóng ở độ phân giải 1080×1920 và hỗ trợ hoạt ảnh thuộc tính mượt. | Giữ mọi chi tiết cơ khí và đường cắt sắc nét ở cả khung toàn cảnh 1× lẫn phóng to 4×. |
| 3 | [FFmpeg Documentation](https://ffmpeg.org/ffmpeg.html) | Đóng gói chuỗi khung sang MP4 H.264 `yuv420p` chuẩn `-14 LUFS`. | Dùng chung bridge `sokinl-ai/app/tools/html-skill-render.mjs`. |

## Luật tách (G2 khác biệt với kit gần nhất)

- **So với `seecode-diagram` (#44)**:
  - *Năng lực mới*: Hình minh hoạ **vật thể vật lý isometric chi tiết cao** (40–150 chi tiết rắn có bevel, 4-tone shading, painter's order kiểm bằng `audit.mjs` và WebGL shader lửa/nước/ánh sáng). `seecode-diagram` chuyên về 45 loại sơ đồ nút-cạnh (architecture, sequence, flowchart, DB schema).
- **So với `anima-science` (#47)**:
  - *Ranh giới rõ*: `anatomy-3d` dành cho **cơ cấu kỹ thuật, phần cứng, thuật toán phần mềm**. `anima-science` chuyên về **sinh học, thần kinh học, dược lý học và tế bào** kèm trích dẫn nghiên cứu.

## Đầu vào tối thiểu

- Khái niệm cần giải thích và 1 vật thể vật lý tương ứng (ẩn dụ 1–1 rõ ràng).
- Danh sách bộ phận chính (bệ, khung, cơ cấu chuyển động, nút điều khiển, phần được nhấn `lit`).
- 1 chỉ số readout trực tiếp cập nhật theo chuyển động của cơ cấu.

## Rủi ro & giải pháp

- **Bản quyền**: `wheresryan22/anatomy` dùng giấy phép **MIT**, sạch thương mại.
- **Đường nét bị đứt / sai thứ tự che khuất**: Chạy kiểm tra `kit/audit.mjs` và `scripts/lines.mjs` khi dựng bản đầy đủ trên máy có Chrome + Node 20+.
