---
loai: he-thong
cap_nhat: 2026-12-08
nguon: đọc ~/claude-bridge/run-task.sh, verify-task.sh, wait-task.sh, shot.sh và ls thư mục trên Mac 25/11; gate-lock.json và AGENTS.md §10 (26/11); CLAUDE.md (PC) mục Làm việc với DSH
chu_so_huu: Claude PC
---
# Cầu Claude PC sang DSH: ~/claude-bridge

Xem thêm [[tong-quan-may]], [[dich-vu]]. Luật giao việc, RESULT, bậc rủi ro R0-R3: đọc `$WS/AGENTS.md` (v3), `$WS/.agents/PROTOCOL.md`, `$WS/.agents/result.schema.json`, `$WS/.agents/MODEL-ROUTING.md`. Ghi chú này chỉ mô tả script, không chép luật.

Đường dẫn: `/Users/luongthanhvanlong/claude-bridge/` (biến `$BR` trong `mac-run.ps1`).

## Script chính
| File | Việc | Cách dùng |
|---|---|---|
| `run-task.sh` | Đọc `$WS/.agents/tasks/<id>.md`, tạo `prompt.txt`, chạy `dsh headless`, ghi `$WS/.agents/runs/<id>/` | `nohup ~/claude-bridge/run-task.sh <id> >/dev/null 2>&1 &` — không truyền giây thì đọc `timeout_min=` trong phiếu (trần 240 phút), thiếu thì 2700 s (16/12; trước đó luôn 2700 s, bỏ qua `timeout_min`) |
| `wait-task.sh` | Chờ task xong, in 60 dòng đầu RESULT.md, 20 dòng cuối out.txt | `wait-task.sh <id> [giây]` |
| `verify-task.sh` | Chạy lại ĐỘC LẬP mọi dòng `qc=` trong meta task, ghi `QC.json` | `verify-task.sh <id> [--only N]` |
| `shot.sh` | Chụp trang bằng Chrome thật (`tools/browse.mjs`), PNG ở `$WS/tmp/eyes/claude/`, JPEG nhỏ ở `/tmp/claude-pull/` | `shot.sh <tên> <url> [w] [h]` |
| `graph-build.sh` | Dựng đồ thị code vào `~/BAN_DO/graph/` (chỉ đọc `$WS`) | PC: `.\tools\graph-pull.ps1 -Build` |
| `render-ab.sh`, `ab-queue.sh`, `k1-*.sh`, `k2-build.sh`, `k3-build.sh` | Script một lần cho từng đợt | Không dùng chung |
| `patch-*.mjs`, `don-o-2511.sh`, `p03-sync-env.sh` | Vá một lần, dọn ổ 25/11, đồng bộ khoá | Rác một lần, đừng chạy lại |

Từng chạy: `bridge.log` (22 KB, 25/11) ghi mỗi lần START/END của task.

## Điều `run-task.sh` làm (v2 từ 26/11 23:xx, P1.3 plan `sokinl-tu-chay`)
> **Quay lui về v1:** `cp ~/claude-bridge/run-task.v1.sh ~/claude-bridge/run-task.sh`. Test v2: `node --test tools/brain/run-task.test.mjs` (DSH giả, 8 case; v1 trượt 7/8).

1. Thoát mã 3 nếu có file `$WS/.agents/STOP` (công tắc dừng khẩn). Hiện không có file này.
1b. **Kiểm trước (v2):** task thiếu `muc_tieu_cha=` hoặc gậy `.agents/state/baton.json` còn hạn mà `holder` khác `BATON_AS` → ghi `runs/<id>/warnings.txt` + `CANH BAO` vào `bridge.log`. Từ 27/11 **mặc định CHẶN** (exit 4); `RUNTASK_ENFORCE=0` mới chỉ cảnh báo. Gọi kèm `BATON_AS=<tên>`.
1c. **Prompt (v2):** trỏ `.agents/WORKER.md`, thẻ `.agents/roles/tho/CARD.md` và `NOW.md` (nếu có); bỏ `LENH-ANH-LONG-2026-11-13.md`.
2. Tạo `runs/<id>/`, xoá `exit`/`finished` cũ, ghi `started`.
3. Nếu meta task có `subagents=yes`: cho tối đa 4 subagent trong phiên. Không thì tự làm một mình.
4. Chạy `perl -e 'alarm shift; exec @ARGV' <timeout> "$DSH" headless --patch "$CFG" -`; `out.txt` là câu trả lời, `err.txt` là suy luận.
5. Ghi `exit`, `finished`, một dòng END vào `bridge.log`.
6. Ba bước hậu kỳ, lỗi chỉ ghi `bridge.log`, không làm hỏng run:
   - `tools/night/fallback-result.mjs`: DSH chết hoặc ghi sai hợp đồng thì tự ghi RESULT `failed` (P07, commit `6c08289`, gắn 24/11 18:41).
   - `tools/night/ledger-sync.mjs`: dựng lại `.agents/state/run-ledger.csv` từ `.agents/runs` (P13, commit `a0c3092`).
   - `tools/night/token-log.mjs`: ghi token mỗi run vào `.agents/state/token-usage.csv` (P18, commit `74ffef5`).
   - **v2:** `result-check.mjs` + `verify-task.sh` chạy tự động; PASS chỉ khi RESULT `status=done` và verify xanh → `runs/<id>/verify-status`, chi tiết `post.txt`. Bộ đếm `.agents/state/fail-count.json` (PASS reset 0); lần fail thứ 2 gọi `tools/brain/decisions.mjs create --loai fail2 --task <id>` (chưa có file thì chỉ ghi `FAIL2` vào log).

Kết quả mỗi run: `$WS/.agents/runs/<id>/{prompt.txt, out.txt, err.txt, RESULT.md, RESULT.json, QC.json, exit, started, finished, pid}`.

## Cổng kiểm `verify-task.sh`
- Trước khi chạy `qc=`, kiểm `~/claude-bridge/checks/gate-lock.json` bằng `tools/night/gate-lock.mjs verify`. Bộ kiểm bị sửa so với bản khoá hash thì FAIL ngay (P06, commit `e7120b9`). Bản khoá nằm NGOÀI workspace để DSH không sửa được.
- Mỗi `qc=` chạy tối đa 900 giây, `< /dev/null`, exit 0 mới PASS.
- Khoá băm phủ 73 file trong `$WS`: `tools/night/checks/`, `tools/studio-ci/checks/`, `tools/kit-gate/` (AGENTS.md §10; kiểm 26/11). Các file `*.py|*.sh` trong `~/claude-bridge/checks/` KHÔNG nằm trong khoá băm.
- Thêm hoặc sửa bộ kiểm có khoá thì chụp lại: `node tools/night/gate-lock.mjs snapshot --out ~/claude-bridge/checks/gate-lock.json` (AGENTS.md §10).
- `run-task.sh` chỉ bật subagent khi meta ghi đúng `subagents=yes` (tối đa 4). Template đã sửa theo (26/11); task cũ ghi `allow` thì bị bỏ qua.

## Thư mục con
| Thư mục | Nội dung |
|---|---|
| `checks/` | Bộ kiểm riêng của Claude (DSH không được sửa; ngoài khoá băm, trừ chính `gate-lock.json`): `check-backup-retention.sh`, `check-brand.py`, `check-mth-*.py`, `check-p09.sh`, `gate-lock.json`, `p17-truth.json`... |
| `bak/` | Bản sao lưu trước khi sửa: `backup.sh.bak-20261117-*`, `health.mjs.bak-20261124-...-truoc-p09`, `studio-health.sh.bak-...` |
| `backup/` | Bản sao lưu cũ theo đợt (`c14`, `c15`, `c16`, tgz mã studio 13/11) |
| `mth/` | Script và log job minimal-talking-head. Skill `minimal-talking-head` tới 15/12: chỉ Claude Team và Pro được ghi, DSH không đụng |
| `down-v3/`, `up-v3*/`, `staging/`, `p2look-in/` | Thư mục chuyển file. `up-v3`, `up-v3b`, `staging` rỗng |

## Hợp đồng RESULT và hậu kỳ (chi tiết của `AGENTS.md` §10)

- **`RESULT.json`:** `{"status":"done|failed|blocked","files":[...],"qc":[{"cmd","status"}],"lech_spec":[]}`; `RESULT.md` có mục **Lệch spec**.
- **Wrapper tự lo:** prompt có hợp đồng RESULT; cuối run tự ghi RESULT dự phòng (`tools/night/fallback-result.mjs`), sổ run (`ledger-sync.mjs` → `.agents/state/run-ledger.csv`), token (`token-log.mjs` → `.agents/state/token-usage.csv`); `.agents/STOP` dừng khẩn cấp, timeout cứng.
- **Quyền ghi:** worker chỉ ghi trong `write_scope` của task; tầng đóng băng (`~/.claude/skills/**`, `sokinl-ai/**` khi đang bị giữ) theo [[vung-cam]].
- **qoder:** đã xoá 2026-10-27, lịch sử ở `.agents/backup/qoder-disabled-2026-10-27/`. Nếu sau này anh nạp credit lại thì chỉ dùng khi anh lệnh rõ, kèm `approved_by=anh` và `risk=high`.

## Dự kiến, chưa có
- `gates/`: thư mục cổng kiểm mới (dự kiến, chưa tạo, chưa xác minh).
- Bản run-task có sao lưu: `run-task.sh.bak-20261114`, `.bak-20261124-p07p13`, `.bak-20261124-schema`, `.bak-20261125-footer`. Bản hiện tại sửa lần cuối 25/11 06:59.

## Từ PC
- Giao task dài: `.\tools\dsh-task.ps1 start -Id <id> -TaskFile <task.md> -TimeoutSec N`, rồi `peek`, `stop`.
- Hỏi nhanh, chỉ đọc: `.\tools\dsh-ask.ps1 -Prompt "..."`.
- Ghi vào Mac: claim trước bằng `bash tools/scope-claim.sh claim <thư-mục> "<việc>"`, xong thì `release`.
- Không in file có khoá: `.agents/config/*.yml`, `.agents/state/*.env`, `cc-chat.token`, `.agents/budget/budget.json`.
