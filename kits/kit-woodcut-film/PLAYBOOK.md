# PLAYBOOK — kit-woodcut-film (Phim tranh khắc sepia)

Slot #31 · 9:16 1080×1920 · **150–180 giây** · 12–18 cảnh · tranh khắc + motion rất chậm + TTS Việt + phụ đề cháy máy.
Research G1: `sokinl-ai/docs/research/KIT-WOODCUT-FILM.md`. Luật 1 video = 1 kit, không trộn kit.

## 1. Khi nào dùng / khi nào không

**Dùng khi:**
- Cần một **bài luận ngắn** bằng hình: một câu hỏi triết học, một chương lịch sử, một tập tục.
- Chất liệu là **tranh khắc gỗ / khắc kim loại** thật (phạm vi công cộng) hoặc hình dựng lại theo ngôn ngữ khắc.
- Người xem chấp nhận nhịp chậm: ít cắt, mỗi cảnh 8–15 giây, drift 1,02x, giọng đọc chậm.

**Không dùng — sang kit khác:**
- Cần kể sự kiện có thật bằng ảnh báo chí → `documentary`.
- Cần giải thích cơ chế trong 1–2 phút, nhịp nhanh, cắt dán ảnh bán sắc → `paper-collage`.
- Cần bài giảng có sơ đồ, bảng, mũi tên chỉ vào hình → `animated-lecture`.
- Cần bản đồ nhiều nhánh để người xem tự khám phá → `big-canvas`.
- Cần tin nóng, nhiều mốc diễn biến → `news-reel`.

## 2. Input tối thiểu

| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| `topic` | Có | 1 câu: luận điểm muốn chứng minh (không phải chủ đề chung) |
| `arguments[]` | Có | đúng 3 luận cứ, mỗi luận cứ 1 cụm hình |
| `counter` | Có | 1 phản đề; thiếu phản đề thì bài thành quảng cáo |
| `photos[]` | Có | 12–18 bản khắc, mỗi ảnh có `credit` + `w`/`h` |
| `vo_text` | Không | Sinh từ luận điểm, 380–460 từ, câu ≤ 14 từ |
| `brand` | Không | Mặc định brand SoKinL AI |

## 3. Năm nhịp (150–180 giây)

1. **Mở — 0–12s:** một hình khắc mạnh + **một câu hỏi**, không chào hỏi, không logo lớn.
   Tiêu đề tách chữ bằng `SplitText`, trồi từng từ.
2. **Bối cảnh — 12–45s:** 2–3 cảnh rộng dựng tình huống; giọng vào chậm hơn phần thân (tempo 0,9).
3. **Thân — 45s–2m00:** ba luận cứ, mỗi luận cứ 2 cảnh; chuyển cảnh bằng mờ dần, nét khắc gạch chân
   hiện đúng lúc câu thứ hai bắt đầu (`DrawSVGPlugin`).
4. **Phản đề — 2m00–2m35:** hai cảnh mặt trái; hình tối hơn, mảng đen dày hơn — không đổi tông màu.
5. **Chốt — 2m35–2m50:** một câu luận, không khẩu hiệu; cảnh cuối là trang credit (nguồn + license).

## 4. Ba lỗi hay gặp + cách tránh

1. **Trộn nét khắc gỗ với nét engraving mảnh** → trông như hai video ghép. Chọn một họ nét, và cho mọi
   ảnh qua cùng một lớp xử lý (grayscale + contrast + multiply trên giấy sepia).
2. **Drift nhanh quá** → mất cảm giác "tranh đang được ngắm". Giữ scale 1,000 → 1,022 trong suốt cảnh,
   easing `none`; mọi thứ khác chỉ mờ dần.
3. **Sepia quá đậm, chữ trên hình không đọc được** → chữ đặt trên giấy hoặc trên dải mực, không đặt lên
   mảng khắc; chỉ 2 cỡ chữ, phụ đề ≤ 5 từ/khung.

## 5. Gate nội dung (claim cấm)

- **Cấm số liệu và mốc thời gian** không có URL nguồn mở được ("1 triệu năm", "năm 400.000 TCN").
- **Cấm gán câu nói** cho nhân vật lịch sử khi không có nguồn; cấm trích danh ngôn không kiểm được.
- **Cấm để người xem hiểu hình là ảnh tư liệu**: mọi cảnh ghi "hình dựng theo tranh khắc" cạnh credit.
- **Cấm kết bằng khẩu hiệu** động viên; câu cuối là một câu luận.
- **Cấm dùng hình khắc còn bản quyền** của hoạ sĩ hiện đại.
- `data/facts.md` phải có ≥ 2 URL mở được (HTTP 200), `data/credits.md` khớp từng file hình.

## 6. Gate máy (bắt buộc PASS)

- MP4 1080×1920, 30fps, 150–180s, có tiếng; 0 khung đen, 0 freeze > 2s, `motionEnergy: true`.
- Loudness −14 LUFS ±1, true peak ≤ −1 dBTP.
- `node tools/kit-gate/qc-kit.mjs out/woodcut-film/master-9x16.mp4 --kit woodcut-film --expect-sec 165` → PASS.
- `node tools/power-gate.mjs --check kits/kit-woodcut-film` → PASS; `tools/gsap-gate/check.mjs --strict` → 0 error.

## 7. Luật tách

| Kit | Khác ở đâu |
|---|---|
| `paper-collage` | Cắt dán ảnh bán sắc, nhịp Vox, nhiều mảnh chồng, giải thích cơ chế trong 1–2 phút. Woodcut **một bộ nét, một tông, nhịp chậm, một luận điểm**. |
| `documentary` | Ảnh thật + báo chí thật, kể sự kiện có thật. Woodcut dùng **hình khắc/dựng lại**, kể luận điểm — mức cam kết với "tư liệu gốc" khác hẳn. |
| `animated-lecture` | Bảng/sơ đồ có nhãn, mũi tên, chữ giải thích dày. Woodcut **không** có sơ đồ; chữ ≤ 6 từ/khung. |
| `cinematic-explain` | 30 giây, hiện tượng khoa học, ảnh điện ảnh. Woodcut 3 phút, luận văn hoá, hình khắc. |
| `news-reel` | Tin nóng, nhiều mốc thời gian, tiêu đề chạy. Woodcut không có mốc thời gian. |
