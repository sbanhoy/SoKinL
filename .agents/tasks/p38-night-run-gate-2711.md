# Task: night-run kiểm trước như run-task (muc_tieu_cha + gậy), thêm móc test
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=R1
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-27T13:45+07:00
map_note=map/he-thong/lich-chay.md
muc_tieu_cha=M-NEN
write_scope=tools/night/night-run.sh
write_scope=map/he-thong/lich-chay.md
write_scope=.agents/runs/p38-night-run-gate-2711/**
qc=bash tools/night/checks/check-p38-night-run-gate-2711.sh
qc=bash -n tools/night/night-run.sh
qc=bash tools/night/night-run.sh --dry-run
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
`~/claude-bridge/run-task.sh` đã chặn task thiếu `muc_tieu_cha` và task giao khi gậy ở tay người khác (27/11). `tools/night/night-run.sh` (launchd 23:30) gọi thẳng DSH nên **đi vòng** hai cửa này. Sửa night-run để có cùng hai cửa, giữ nguyên mọi hành vi khác.

## Cấm (đọc trước)
- Không sửa `tools/night/checks/**`, `~/claude-bridge/**`, plist launchd. Không chạm `.agents/night-queue/` thật, `.agents/state/baton.json` thật, `.agents/runs/` của task khác.
- Không chạy `night-run.sh` thật (không `--dry-run`) trên repo thật: nó gọi DSH thật. Chỉ chạy bộ kiểm (repo tạm + DSH giả) và `--dry-run`.
- Không đọc file khoá (`.env*`, `.agents/config/*.yml`, `.agents/state/*.env`, `~/.config/sokinl/secrets.env`). Không mạng, không LLM, không cài gói.

## Hợp đồng (`tools/night/night-run.sh`)
1. **Móc test (biến môi trường, mặc định giữ hành vi cũ):**
   - `NIGHTRUN_DSH`: đường DSH; mặc định đúng đường hiện tại `/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh`.
   - `NIGHTRUN_WAIT_LIMIT`: số giây tối đa `wait_for_other_headless` chờ phiên khác; mặc định 600.
   - `NIGHTRUN_ENFORCE`: `0` = chỉ cảnh báo; khác `0` hoặc không đặt = chặn.
2. **Cửa muc_tieu_cha (từng task, sau cửa R3, trước khi chờ phiên khác):**
   - Dùng lại **đúng** bộ kiểm có khoá, không tự viết lại logic: chép riêng file task vào một thư mục tạm mới (`mktemp -d`), chạy `node "$ROOT/tools/night/checks/check-parent-goal.mjs" --since 2000-01-01 --dir <thư mục tạm> --lo-trinh "$ROOT/map/kenh/lo-trinh.md"`, xoá thư mục tạm. Exit khác 0 = task hỏng.
   - Hỏng + chặn: `mv` task vào `.blocked/`, ghi `.blocked/<id>.blocked.json` là JSON hợp lệ `{"task","at","reason"}` với `reason` có chữ `muc_tieu_cha`; in một dòng có `CHẶN` và `muc_tieu_cha`; **không** tăng biến đếm `ran`, sang task kế.
   - Hỏng + `NIGHTRUN_ENFORCE=0`: in một dòng có `CẢNH BÁO` và `muc_tieu_cha`, vẫn chạy task.
3. **Cửa gậy (một lần, ngay sau khi tạo các thư mục `.running/.done/...`, trước vòng chạy):**
   - Đọc `$ROOT/.agents/state/baton.json` như run-task: gậy **còn hạn** khi `until` parse được và lớn hơn bây giờ. File thiếu/hỏng hoặc hết hạn = gậy trống.
   - Người được chạy khi gậy còn hạn: `tick`, `night-run`, và `$BATON_AS` nếu biến này khác rỗng.
   - Gậy còn hạn ở người khác + chặn: in một dòng có `gậy` và tên người giữ, **không chuyển file nào, không gọi DSH**, vẫn chạy `brief.mjs` như cuối script, **exit 0**.
   - `NIGHTRUN_ENFORCE=0`: in dòng có `CẢNH BÁO`, `gậy` và tên người giữ, chạy tiếp như thường.
4. **`--dry-run`:** dòng kế hoạch của task hỏng muc_tieu_cha phải có `CHẶN` và `muc_tieu_cha` (task hợp lệ vẫn in `SẼ CHẠY` như cũ). Nếu gậy còn hạn ở người khác thì in thêm một dòng có `gậy` và tên người giữ. Dry-run vẫn không chuyển file, không gọi DSH, không ghi sổ.
5. **Giữ nguyên:** cửa R3 (`.blocked/` + `.blocked.json` như cũ), `.agents/STOP`, trần task/phút, prompt gửi DSH (phải còn đường `.running/<id>.md`), verify-task + result-check, sổ `run-ledger.csv`, `brief.mjs` cuối script, chú thích đầu file (thêm 1–3 dòng mô tả hai cửa mới và 3 biến).

## Việc khác (bản đồ)
- `map/he-thong/lich-chay.md`, dòng `night-run`: thêm vế "kiểm trước như run-task: thiếu/sai `muc_tieu_cha` → `.blocked/`; gậy ở người khác → bỏ đêm đó (27/11)". Đổi `cap_nhat` trong frontmatter nếu có.

## Hoàn thành khi
- Mọi `qc=` xanh khi chạy lại độc lập.
- RESULT.md có mục **Lệch spec** (ghi "không" nếu không lệch).
