# Task: Golive 4 kit còn lại lên mặt tiền studio (TYPES + GUIDE + panel + thumb)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=45
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-01T23:20+07:00
write_scope=sokinl-ai/web/studio-3d-live.js
write_scope=sokinl-ai/web/studio-3d-live.html
write_scope=sokinl-ai/web/thumbs/**
qc=node --check sokinl-ai/web/studio-3d-live.js
qc=grep -c 'id:"kinetic-type"\|id:"saas-demo"\|id:"app-teardown"\|id:"footage-bum"' sokinl-ai/web/studio-3d-live.js | awk '$1>=4{exit 0}{exit 1}'
qc=test -f sokinl-ai/web/thumbs/kinetic-type.jpg -a -f sokinl-ai/web/thumbs/footage-bum.jpg
-->

## Mục tiêu
`kinetic-type`, `saas-demo`, `app-teardown`, `footage-bum` **vừa được đăng ký trong `sokinl-ai/app/kits.mjs`** (tạo được dự án, đã smoke test 16/16).
Thêm 4 thẻ vào màn chọn kiểu để người dùng thấy và bấm được.

## Bối cảnh (đọc trước khi sửa)
- File: `sokinl-ai/web/studio-3d-live.js`. Đã có 12 entry trong `TYPES` (dòng ~5–120), 12 entry `GUIDE` (~100–270), `STATE` (~285+), `controlsByType(t)` switch (~1200+) với các case `"lp-steps"`, `"map-photos"`, `"review-cols"` vừa thêm — **bắt chước đúng khuôn đó**.
- `KIT_PHOTO` (~line 930) là danh sách id có ảnh thật trong `web/thumbs/`; id không có trong set này sẽ hiện ô "Chưa có video mẫu".
- Thông tin kit: đọc 4 entry mới trong `sokinl-ai/app/kits.mjs` (subtitle, styles, inputs, outputLength, steps, notes).

## Việc phải làm
1. **TYPES** — thêm 4 entry đủ field như 12 entry cũ:
   - `kinetic-type` — cat `story`, tags `["20s","chỉ chữ"]`, layout `"kt-steps"`, `okNoAsset: true`.
   - `saas-demo` — cat `sell`, tags `["30s","chụp 3 màn hình"]`, layout `"saas-capture"`.
   - `app-teardown` — cat `sell`, tags `["15s","1 ảnh packshot"]`, layout `"teardown-pack"`.
   - `footage-bum` — cat `story`, tags `["50s","footage tự quay"]`, layout `"fb-footage"`.
   Copy phải đúng năng lực: kinetic-type = chữ động 10–25s không lời, 3 look; saas-demo = demo web/SaaS chụp 3 trang thật, 9:16 + 16:9; app-teardown = bung máy 3–5 lớp từ 1 ảnh packshot nền đơn sắc; footage-bum = video từ footage tự quay + bum thông tin, giọng thật, caption 3–4 chữ/cụm. Mỗi `ideas` = 3 câu người dùng thật sẽ gõ.
2. **GUIDE** — 4 entry `{prep:[3], steps:[{t,d}×4], tip, start}` cùng giọng.
3. **STATE** — 4 khoá `kineticType:{}`, `saasDemo:{}`, `appTeardown:{}`, `footageBum:{}` (2–4 field mẫu mỗi khoá).
4. **controlsByType** — 4 `case` mới, markup dùng class CSS **có thật** (kiểm `grep -o 'lay-[a-z-]*' sokinl-ai/web/studio-3d-live.css`), mỗi panel có `<h3>` + ≥2 `<input>` gắn `STATE.<khoá>.<field>`:
   - `kt-steps`: 1 ô hook (≤5 từ), 1 ô quote (8–14 từ), 2 ô số liệu.
   - `saas-capture`: 3 ô đường dẫn trang chụp + select phong cách.
   - `teardown-pack`: 1 ô tên thiết bị + 3 ô thông số + 1 ô số lớp (3–5).
   - `fb-footage`: 1 ô chọn clip + 1 ô "câu hook 0–3s" + select look (`bang-kem`, `studio-toi`, `bao-giay`, `avatar`).
5. **Thumb** (618×1100 JPEG, <150KB):
   - `kinetic-type.jpg` ← frame ~4s của `out/look-test-3/C2-kinetic-ported.mp4`
   - `footage-bum.jpg` ← frame ~6s của `out/footage-bum/master.mp4`
   - `saas-demo`, `app-teardown`: **chưa có video mẫu → KHÔNG tạo ảnh giả**, không thêm vào `KIT_PHOTO`.
   - thêm `"kinetic-type"`, `"footage-bum"` vào `KIT_PHOTO`.
   - lệnh: `ffmpeg -y -ss 4 -i <video> -frames:v 1 -vf "scale=618:1100:force_original_aspect_ratio=increase,crop=618:1100" -q:v 4 sokinl-ai/web/thumbs/<id>.jpg`
6. **HTML** — `<title>` đổi "12 kiểu" → "16 kiểu". Không sửa gì khác.

## Acceptance (đo được)
- [ ] `node --check` pass; `grep -c 'id:"kinetic-type"\|id:"saas-demo"\|id:"app-teardown"\|id:"footage-bum"'` = 4.
- [ ] 4 case mới tồn tại, mỗi case có ≥2 `<input`.
- [ ] 2 thumb mới đúng 618×1100, <150KB; `KIT_PHOTO` có 12 id (10 cũ + 2 mới).
- [ ] Không đổi 12 entry cũ, không đụng `COMING`.

## Ràng buộc
- Không bịa số liệu về kit; lấy từ `kits.mjs` + playbook.
- Không chạy server, không render, không sửa file ngoài `write_scope`.

## Báo cáo cần có
- 4 entry TYPES/GUIDE/case (dòng), 2 thumb (kích thước), KIT_PHOTO sau khi sửa, QC pass/fail.
