# PHIEU-GEM-17: chốt QC-1000, Gem làm phần chỉ huy, tự giao DSH phần cơ khí

- Bậc R1. Mốc cha `M-NEN`. Anh Long lệnh 10/12/2026: "Gem làm việc của em (chỉ huy)", hướng (a): GSAP giao DSH, contrast phần gu chỉ huy → nay Gem làm.
- Em **tự giao DSH** theo `map/phong-ban/gemini.md` (gậy `--as gem`, `BATON_AS=gem ~/claude-bridge/run-task.sh <id>`, nhả gậy khi xong; render: `tools/core/render-lock.sh status` + `df -h .` ≥ 4 GiB). Phiếu DSH theo `.agents/task-template.md`, `approved_by=gem`, `write_scope` hẹp, `qc=` chạy lại được, ≤ 45 phút/phiếu, mỗi phiếu một cụm.
- **Cấm:** sửa bộ kiểm/cổng (`tools/studio-ci/**`, `tools/kit-gate/**`, `tools/gsap-gate/**`, `tools/power-gate.mjs`, `sokinl-ai/app/tools/qc-criteria/**`, `tools/night/checks/**`) để ép xanh — thấy cổng sai thì ghi đề xuất cho chỉ huy. Không đọc khoá, `.env`, `ds-gu-anh-long`, `skills/minimal-talking-head/`, vùng RM. Không xoá file: chỉ dời vào `.agents/backup/<tên>-20261210/` kèm `README.txt`.
- Mọi số, `file:dòng` từ lệnh vừa chạy. Fail 2 vòng một việc → dừng việc đó, ghi `fail2`, làm việc khác.
- Báo cáo `work/2026-12-10-gem/BAO-CAO-GEM-17.md`, 1 dòng ở `.agents/inbox/claude/TU-GEM-2026-12-10-17.md`.

## Điểm xuất phát (chỉ huy đo 09–10/12)
Biên bản gần nhất 985/1000, 7 P0: TC-0318, 0515, 0834, 0835, 0853, 0854, 0970 (0970 chắc đã xanh: backup 2026-12-09-0900 đủ manifest+sha256). Lệnh: `cd sokinl-ai && node app/tools/qc-runner-1000.mjs` (thêm `--group X` cho nhanh).

## Việc 1 — footage-bum (TC-0515)
Đọc `.agents/runs/qc1000-g3-footage-bum/RESULT.md`: thẻ `b4a` C + A = CÁ chỉ tạo đỉnh 1.46 / 1.20, ngưỡng 1.964; nguồn `footage-in/` đã mất, dùng `out/work-v9/`. Thiết kế lại chuyển động cut2 (14.33–17.8 s) đủ ≥ 2 xung có lý do theo lời ("cờ a … sắc cá"): vd thẻ vào bằng trượt/scale rõ + một nhịp punch-in ngắn ở chữ "cá". Không dùng rung giả, nhiễu, flash vô cớ. Viết phiếu DSH render lại, tự chạy. Qua: `qc-motion-energy` PASS, `qc-kit` pass, `theme-gate --strict` hết thiếu G3. Soi 3 khung quanh 15–17 s bằng `ffmpeg` (ảnh `work/2026-12-10-gem/`) ghi nhận xét.

## Việc 2 — hesman (TC-0318)
Đọc `.agents/runs/qc1000-hesman-v1/RESULT.md`: không dựng lại được (nguồn `lam-video-ve-hesman/` xoá chủ đích 09/12, thiếu khoá ElevenLabs). Phương án sạch: dời cặp mồ côi `kits/sample-comic-hesman/review/framejam-store/rev_617c33af4a{,.json}` **cùng** con trỏ `kits/sample-comic-hesman/data/framejam.json` vào `.agents/backup/hesman-review-mo-coi-20261210/` + README. Trước khi dời: grep mọi chỗ khác trỏ `rev_617c33af4a`. Sau: chạy nhóm D, TC-0318 và tiêu chí "Con trỏ framejam.json trỏ tới review có tệp kho thật" phải PASS; không tiêu chí D nào mới đỏ (dán trước/sau).

## Việc 3 — 35 lỗi GSAP (TC-0834, 0835)
`node tools/gsap-gate/check.mjs --path . --json > /tmp/gsap.json` rồi gom lỗi `error` theo thư mục (đo 09/12: project gốc như `chip-3nm-nhanh-hon-5nm-bao*`, `con-toi-me-ngu-ngon-kien`, `ke-chuyen-ve-mot-cau-be`, `lam-phim-ngan`, `truyen-be-so-lan-dau-duoc`, `verify-fix-1105`; `kits/kit-{mascot-3d,math-formula,niche-explainer,stickman-meme}/scenes`; `kits/sample-comic-hesman`; `studio-groups/3d/dioramas` 6; `studio-groups/autoedit/seecut` 5; `out/english-learning/work-*`). Với từng cụm: sửa mã đúng luật mã lỗi (đọc `tools/gsap-gate/` để hiểu G-xxx) hay cụm đó là rác cũ nên dời khỏi workspace — ghi lý do. Thư mục kit có chủ khác (`kits/**`, `studio-groups/**`): `bash tools/scope-claim.sh claim <thư-mục>` trước, `BỊ GIỮ` thì bỏ qua cụm đó. Mỗi cụm một phiếu DSH. Qua: `node tools/power-gate.mjs --check . --json` có `gsapGate.errors` = 0 và `ok:true`.

## Việc 4 — contrast + pixel (TC-0853, 0854, 0875, 0876, 0883)
Báo cáo mới: `sokinl-ai/docs/KIT-STYLE-CONTRAST.{json,md}` (summary 10/12: styleBroken 18, vanished 13, stuck 1, unmeasured 12), `KIT-STYLE-PIXELS.json` (NO-EFFECT 3, cũ ~30 ngày). Gom theo nguyên nhân gốc (token màu nào, surface nào), sửa từ gốc ít chỗ nhất trong mã kit/style (không đổi brand `sokinl-brand/`, không hạ ngưỡng). Đo lại bằng `node tools/kit-style-contrast.mjs --only <kit> --both-styles` cho kit đã sửa, cuối cùng chạy toàn bộ (`--both-styles --jobs 3`, lâu — chạy nền, log `/tmp/`), và `node tools/kit-style-pixels.mjs --all`. Việc này lớn: làm theo cụm lớn nhất trước, báo tiến độ từng cụm.

## Báo cáo gồm
Bảng 4 việc: trạng thái, số trước/sau, phiếu DSH đã chạy (id + verify), chỗ dừng và lý do. Cuối: chạy `node app/tools/qc-runner-1000.mjs` dán điểm + danh sách P0 còn lại.
