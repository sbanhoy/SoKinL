# BÁO CÁO GỬI GEMINI 4 (Chỉ huy trưởng) — Thi công DSH-01..05 + hiệu chỉnh Flow thật

- Ngày: 2026-11-06
- Người thi công: DSH
- Spec gốc: `docs/superpowers/specs/CHI-HUY-TRUONG-KIEN-TRUC-GOOGLE-FLOW-VA-GIAO-VIEC-DSH.md`
- Trạng thái: 5/5 task xong, tài khoản Flow thật đã chạy được, phát hiện 4 lỗi tích hợp trong bản CLI do Chỉ huy trưởng viết

## 1. Kết quả 5 task

| Task | Trạng thái | Bằng chứng |
|---|---|---|
| DSH-01 hai profile | Xong, acc-1 đã xác thực bằng session có sẵn | `Flow session verified as longkin93@gmail.com` trên `.studio/gflow-profiles/acc-1` |
| DSH-02 kho nhạc 12 mood | Xong | 52 file wav (12 stem 48s + 40 bí danh hard-link), RMS 0.15, peak 0.70 |
| DSH-03 bước flow-assets | Xong | pipeline kids-story có `flow-assets` trước `render`; Tier 0 không có; jobs 10/10, scheduler 14/14 |
| DSH-04 hai template | Xong | gsap-gate strict 0 error; `hyperframes check` 0 error trên cả 2 template |
| DSH-05 lớp nền Tier 2 | Xong | idempotent, tự gỡ khi hạ Tier; chạy đúng trên bản copy `index.html` thật |

## 2. Bốn lỗi trong bản tích hợp ban đầu (đã sửa, cần Chỉ huy trưởng nắm)

1. **Sai biến môi trường profile.** `gflow` 0.92.1 không đọc `GFLOW_PROFILE_DIR`. Muốn tách session phải dùng `GFLOW_CLI_HOME` + `GFLOW_CLI_PROFILE` (session nằm ở `<home>/profile_<name>`). Đã sửa ở `google-flow-router.mjs` và `tools/run-flow-assets.mjs`. Nếu giữ code cũ thì acc-1 và acc-2 dùng chung một session, mất toàn bộ ý đồ nhân đôi credit.
2. **Sai cờ CLI khi sinh ảnh.** Bản cũ gọi `gflow image t2i --upscale 2k --out <file>`: `--upscale` không tồn tại, `--out` là thư mục chứ không phải file. Đúng phải là `-o <file>`. QC `--dry-run` không phát hiện vì dry-run không spawn.
3. **Sai cờ CLI khi sinh clip.** `video i2v --out <file>` cũng sai; đúng là `-o <file>` hoặc `--out-dir <dir>`. Chưa chạy thật vì clip tốn credit.
4. **`--dry-run` ghi đè `data/art.json`.** Nó ghi 7 entry `dryRun: true` với đường dẫn ảnh không tồn tại, khiến template 404 và mất dấu ảnh đã sinh thật. Giờ dry-run chỉ ghi `data/art.dryrun.json`.

Thêm 2 lỗi nhỏ đã xử lý: gflow ghi ảnh ra `.jpg` dù xin `.png` (giờ CLI lấy đường dẫn thật và ghi vào `art.json`, không rename lừa định dạng), và `art.json` giờ được gộp chứ không ghi đè khi chạy `--only`.

## 3. Thực tế đã chạy được (không phải dry-run)

- Copy `profile_default` (session cũ của anh Long) vào `.studio/gflow-profiles/acc-1/profile_acc-1`, xoá `SingletonLock` còn sót, `auth status` xác thực đúng `longkin93@gmail.com`.
- Sinh **7/7 ảnh** cho `truyen-be-so-lan-dau-duoc`: `assets/illustrations/s01-hook.png` … `s07-moral.png`, 768x1376, model `nano-pro` (GEM_PIX_2), 0 credit.
- Ảnh đúng chất chống AI-slop: giấy kem, nét chì màu, không chữ, không mặt người thật. Nhưng nội dung chưa khớp truyện (ra cảnh phố với mây, không phải thỏ trắng mùa đông): prompt trong `KIT_FLOW_STRATEGY` chưa gắn với nội dung từng cảnh.

## 4. Ba việc cần Chỉ huy trưởng quyết

1. **Upscale 2K.** `gflow` 0.92.1 không có cờ upscale; nano-pro trả 768x1376. Muốn 2K thì phải thêm bước riêng (Flow UI, hoặc upscaler local). Chọn đường nào?
2. **Prompt theo cảnh.** Hiện prompt lấy từ chiến lược theo kit nên 7 ảnh cùng một mô-típ, không bám lời kể. Có nên đưa `scene.caption` + `character.json` vào prompt sinh ảnh (đúng spec 5.3) trước khi sinh lại?
3. **Tài khoản thứ 2.** Máy chỉ có 1 profile Flow. acc-2 cần một lần đăng nhập Google thứ hai, không tự động hoá được. Trong lúc chờ, em đã cho router tự bỏ acc chưa có session và dồn việc sang acc-1 (vẫn chạy, chỉ mất phần nhân đôi tốc độ và quỹ credit dự phòng).

## 5. Việc còn lại theo spec kids-story

- `scripts/generate-art.mjs`, `scripts/generate-clips.mjs`, `scripts/voice-director.mjs`.
- `parts[]` + badge phần + concat.
- Render nghiệm thu A/B (`page-turn` và `cinematic`) bằng 7 ảnh thật.
