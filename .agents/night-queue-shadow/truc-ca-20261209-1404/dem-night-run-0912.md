# Task: Đếm night-run 7 ngày gần nhất (chỉ đọc), chốt số đêm ổn định cho NIGHT10

<!-- meta
mode=accept-edits
depth=spec 1 trang
timeout_min=12
risk=R0
approved_by=truc-ca
resource=normal
subagents=no
approved_at=2026-12-09T14:04+07:00
map_note=map/phong-ban/truc-ca.md
muc_tieu_cha=M2412-NIGHT10
write_scope=.agents/runs/dem-night-run-0912/**
qc=test -s .agents/runs/dem-night-run-0912/NIGHT10.md
qc=node -e 'const t=require("fs").readFileSync(".agents/runs/dem-night-run-0912/NIGHT10.md","utf8");if(!/^SO_DEM_ON_DINH=\d+/m.test(t))throw new Error("thieu SO_DEM_ON_DINH=");const rows=t.split("\n").filter(l=>/^\| `/.test(l));if(rows.length<7)throw new Error("duoi 7 dong bang, co "+rows.length);console.log("PASS rows="+rows.length)'
-->

## Mục tiêu
Mốc `M2412-NIGHT10` đòi night-run ổn ≥10 đêm nhưng hiện chưa ai đếm. Task này chỉ đọc sổ chạy, đếm số đêm có run kết thúc `done`, đếm đêm có ít nhất 1 `failed`, rồi chốt `SO_DEM_ON_DINH=` để theo dõi mốc bằng số.

## Input
- `.agents/state/run-ledger.csv` (sổ chạy toàn bộ).
- `.agents/runs/*/QC.json` và `RESULT.json` của các run trong 7 ngày gần nhất (theo mtime thư mục run).
- `NOW.md` mục 1 (21 run trong 24h — dùng đối chiếu chéo, không chép lại).

## Việc phải làm
1. Với mỗi đêm từ 2026-12-03 tới 2026-12-09: đếm số run, số `done`, số `failed`, số `blocked` (đọc từ `run-ledger.csv`; run chưa có trong sổ thì đếm từ `RESULT.json`).
2. Một đêm coi là "ổn định" khi có ≥1 run và không có run `failed`. Ghi `SO_DEM_ON_DINH=<số>`.
3. Ghi `.agents/runs/dem-night-run-0912/NIGHT10.md`:
   - dòng `SO_DEM_ON_DINH=<số>`
   - bảng markdown, mỗi dòng bắt đầu bằng `| \`` (ngày), cột: số run, done, failed, blocked, ổn định?
   - 3 dòng nhận xét: đêm nào fail, fail vì gì (nếu đọc được từ RESULT), cách nào đạt 10 đêm nhanh nhất.
4. Không suy ra số liệu không có trong file. Thiếu dữ liệu thì ghi `khong-ro`, không đoán.

## Acceptance (đo được)
- [ ] `NIGHT10.md` có `SO_DEM_ON_DINH=` và ≥7 dòng bảng
- [ ] Không chạy `rm`, `mv`, `launchctl`, `git push`; không gọi mạng; không ghi ngoài `write_scope`
- [ ] Báo cáo: RESULT.json đúng schema `tools/night/result-check.mjs`

## Ràng buộc
- Chỉ đọc sổ chạy và RESULT/QC cũ. Không sửa `run-ledger.csv`, không sửa `NOW.md`.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- không

## Báo cáo cần có
- Tóm tắt; số đêm ổn định; bảng 7 đêm; QC (lệnh + kết quả); lệch spec; việc tiếp theo.
