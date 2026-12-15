# PHIEU-GEM-21: QC-1000 vòng 2 (3 P0 còn đỏ + render thẻ đánh vần)

- Bậc R1. Mốc cha `M-NEN`. Anh Long duyệt 10/12/2026 ("Go") sau biên bản chỉ huy đo lại GEM-17 trên máy thật.
- Luật y như PHIEU-GEM-17 (tự giao DSH qua gậy `--as gem`, `approved_by=gem`, `write_scope` hẹp, `qc=` chạy lại được; cấm sửa bộ kiểm/cổng, kể cả `sokinl-ai/app/tools/qc-criteria/**`; không xoá, chỉ dời vào `.agents/backup/<tên>-20261210/` + `README.txt`; fail 2 → `fail2`).
- **Không tin số cũ, kể cả số của em ở GEM-17**: mọi kết luận phải có lệnh đo lại vừa chạy ngoài sandbox (DSH chạy, em đọc log).
- Báo cáo `work/2026-12-10-gem/BAO-CAO-GEM-21.md`, 1 dòng ở `.agents/inbox/claude/TU-GEM-2026-12-10-21.md`.

## Điểm xuất phát (chỉ huy đo 10/12, 07:24, máy thật, server 4317/2400 sống)
QC-1000 = **985/1000**, P0 fail 3: **TC-0041, TC-0853, TC-0854**. P1 còn đỏ liên quan: TC-0875, 0878, 0880.
Chỉ huy đã sửa tiêu chí 52→54 kit, 104→108 dòng, mốc PASS pixel = 54 (đủ hết kit) trong `qc-criteria/g-web.mjs`; em không sửa file đó.

## Việc 1: pixel NO-EFFECT (TC-0854, 0878, 0880)
Đo 10/12: 3 kit vẫn NO-EFFECT, **đúng 3 kit GEM-17 báo đã vá**: `chom-chom-vuon-quang-ngai-chi`, `kit-news-reel`, `sample-comic-hesman`. Tìm vì sao bản vá không ăn (selector không trúng? style không nạp? cache?), sửa từ gốc. Qua: `node tools/kit-style-pixels.mjs --all` → NO-EFFECT 0, PASS 54.

## Việc 2: contrast (TC-0853, 0875)
Đo 10/12 (`sokinl-ai/docs/KIT-STYLE-CONTRAST.json`): PASS 47, STYLE-BROKEN 16, VANISHED 2, UNMEASURED 11.
- VANISHED: `chom-chom-long-khanh-45k-kg`, `dau-lac-nguyen-chat-duoc-khep` (mỗi kit 1 style).
- UNMEASURED: `fixture-tech-sparse-9x16`, `gemini-4-agron-vs-claude-fable`, `kit-app-teardown`, `nha-toi-ban-dau-dau-phong`, `so-sanh-suc-manh-giua-gemini` (cả 2 style), `tech-brief-wifi7-9x16` (1 style). Tìm vì sao đo không được (lỗi tải, không có chữ, timeout).
- STYLE-BROKEN: `chom-chom-vuon-quang-ngai-chi`, `con-toi-noi-i-m-agree`, `day-la-minh-nhot-1-dop`, `demo-farm-market-v2-chanh-mat-ong`, `explainer-ai-music-license-9x16`, `kit-beat-motion`, `nha-toi-ban-mat-ong-rung`, `tech-brief-wifi7-9x16`, `kit-documentary`, `kit-kinetic-type`, `kit-news-reel`, `kit-system-decode`, `option-compare-editors-9x16`, `sample-comic-hesman`.
Gom theo nguyên nhân gốc, sửa ít chỗ nhất, không hạ ngưỡng, không đụng `sokinl-brand/`. Đo từng kit `--only <kit> --both-styles`, cuối chạy toàn bộ nền (log `/tmp/`). **Chỉ một lần chạy toàn bộ tại một thời điểm** (10/12 có 2 lần chạy chồng ghi đè cùng báo cáo). Qua: STYLE-BROKEN 0, VANISHED 0, UNMEASURED 0.

## Việc 3: TC-0041 (P0)
"Sổ ephemeral thật trên Mac mini không còn trỏ thư mục project đã biến mất quá 15 phút". Đọc probe trong `sokinl-ai/app/tools/qc-criteria/` (grep `TC-0041`), tìm mục sổ trỏ thư mục đã mất (có thể do QC-1000 tự tạo rồi dọn project `qc1000-*`). Nếu sổ bị lỗi dọn thì sửa mã dọn sổ (ngoài qc-criteria), có test; nếu chỉ là mục rác thì dọn mục đó và ghi lý do. Qua: chạy lại QC-1000, TC-0041 PASS **hai lần liên tiếp** (để chắc không phải do chính lượt chạy trước để lại).

## Việc 4: render lại footage-bum (thẻ đánh vần)
Chỉ huy đã sửa `footage-bum-danh-van-9x16/plan.json` thẻ `b4a`: `C + A = CA` / `+ sắc = CÁ` (đúng cách đánh vần; bản cũ sai "C + A = CÁ / thanh sắc"). Giao DSH render lại theo đường GEM-17, tên `danh-van.v11-danh-van.mp4`, giữ v10. Qua: `qc-motion-energy` PASS, `qc-kit` PASS, `theme-gate --strict` PASS; trích khung ~15.5 s và ~16.5 s vào `work/2026-12-10-gem/`, chữ không tràn khung thẻ (w 440).

## Báo cáo gồm
Bảng 4 việc: trước/sau, phiếu DSH (id + verify), chỗ dừng. Cuối: `cd sokinl-ai && node app/tools/qc-runner-1000.mjs`, dán điểm + P0 còn lại.
