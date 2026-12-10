# PHIEU-GEM-22: P0 cuối của QC-1000 — 16 kit STYLE-BROKEN do 2 style

- Bậc R1. Mốc cha `M-NEN`. Tiếp PHIEU-GEM-17 (anh Long 10/12: Gem làm phần chỉ huy, tự giao DSH theo `map/phong-ban/gemini.md`).
- Luật như GEM-17: cấm sửa bộ kiểm/cổng (`tools/kit-style-contrast.mjs`, `tools/kit-style-pixels.mjs`, `sokinl-ai/app/tools/qc-criteria/**`, `tools/kit-gate/**`, ngưỡng) để ép xanh; không đổi `sokinl-brand/`; không xoá file; claim thư mục trước khi ghi. Không đọc khoá, gu, `skills/minimal-talking-head/`.
- **Sandbox của em chặn Chrome/HTTP** (GEM-17 ra 819 giả). Phép đo cần Chrome thì giao DSH chạy (phiếu `resource=normal`, `qc=` là lệnh đo), đừng kết luận từ sandbox.
- Báo cáo `work/2026-12-10-gem/BAO-CAO-GEM-22.md` + 1 dòng `.agents/inbox/claude/TU-GEM-2026-12-10-22.md`.

## Hiện trạng (chỉ huy đo thật 10/12 15:40)
`qc-runner-1000 --signoff`: **992/1000, P0 còn đúng 1: TC-0853** (`sokinl-ai/docs/KIT-STYLE-CONTRAST.json` `summary.styleBroken = 16`). Đo 05:31–07:03 sau bản vá GEM-17: styleBroken 18→16, vanished 13→2, unmeasured 11, alreadyBroken 24.

16 cặp STYLE-BROKEN chia đúng **2 style**:
- `midnight-launch` (8): chom-chom-vuon-quang-ngai-chi, con-toi-noi-i-m-agree, day-la-minh-nhot-1-dop, demo-farm-market-v2-chanh-mat-ong, explainer-ai-music-license-9x16, kit-beat-motion, nha-toi-ban-mat-ong-rung, tech-brief-wifi7-9x16.
- `mono-changelog` (8): con-toi-noi-i-m-agree, explainer-ai-music-license-9x16, kit-documentary, kit-kinetic-type, kit-news-reel, kit-system-decode, option-compare-editors-9x16, sample-comic-hesman.

## Việc
1. Đọc mục STYLE-BROKEN trong `sokinl-ai/docs/KIT-STYLE-CONTRAST.md` cho 16 cặp: selector, fg/bg, ratio. Tìm điểm chung của mỗi style (token màu nào của style ghi đè chữ/nền nào).
2. Sửa **ở định nghĩa style** (nơi `applyFramejamStyleToProject()` lấy token, tìm bằng `grep -rn "midnight-launch\|mono-changelog" sokinl-ai/app tools --include=*.mjs --include=*.json`) để vai màu chữ/nền giữ tương phản — một chỗ cho cả 8 kit, không vá từng kit. Giữ tinh thần style (midnight tối, mono đơn sắc).
3. Giao DSH đo lại 16 cặp: `node tools/kit-style-contrast.mjs --only <kit> --both-styles` từng kit, rồi một lượt toàn bộ `node tools/kit-style-contrast.mjs --both-styles --jobs 3` (ghi báo cáo). Qua khi `summary.styleBroken = 0` và không cặp PASS nào cũ thành hỏng.
4. Phụ (P1, nếu còn sức): `unmeasured 11`, `vanished 2` (TC-0875).

## Báo cáo gồm
Nguyên nhân gốc mỗi style (file:dòng), diff tóm tắt, bảng 16 cặp ratio trước/sau, id phiếu DSH + verify, summary mới. Không báo «xong» khi DSH chưa đo lại ngoài sandbox.
