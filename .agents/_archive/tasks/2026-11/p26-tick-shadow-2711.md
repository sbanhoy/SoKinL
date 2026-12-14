# Task: tick chế độ shadow — đọc trạng thái, sinh NOW.md, ghi "lẽ ra đã làm" vào jsonl, không làm gì thật (P2.6 plan sokinl-tu-chay)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=60
risk=R1
approved_by=anh
resource=normal
depends_on=p12-the-vai-now-2711,p21-baton-2711,p22-phieu-2711,p20-fable-so-chi-2711
subagents=no
constitution=
approved_at=2026-11-26T23:00+07:00
muc_tieu_cha=M2412-NIGHT10
map_note=map/he-thong/lich-chay.md
write_scope=tools/brain/tick.mjs
write_scope=tools/brain/tick.test.mjs
write_scope=NOW.md
write_scope=.agents/state/tick-shadow.jsonl
write_scope=map/he-thong/lich-chay.md
write_scope=.agents/runs/p26-tick-shadow-2711/**
qc=bash tools/night/checks/check-p26-tick-shadow-2711.sh
qc=node --test tools/brain/tick.test.mjs
qc=node tools/brain/tick.mjs --shadow --once && find NOW.md -mmin -15 | grep -q .
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
`tools/brain/tick.mjs --shadow [--once] [--root <dir>]`: mỗi lần chạy đọc STOP, gậy, hàng đợi, run gần nhất, đĩa, ngân sách Fable, số phiếu chờ; gọi `now.mjs` sinh `NOW.md`; ghi **đúng một dòng JSON** vào `.agents/state/tick-shadow.jsonl` liệt kê các hành động lẽ ra đã làm. Ở shadow **không làm gì thật**: không chuyển hàng đợi, không chạy `run-task.sh`/`verify-task.sh`, không gửi Telegram, không đăng bài, không `launchctl`, không gọi mạng/LLM. Chế độ thật để tới P4.

## Cấm (đọc trước)
- Không sửa `tools/night/checks/**`. Không đọc khoá. Không viết/nạp plist (lịch 10 phút do quản lý cài sau).
- Không sửa `tools/brain/now.mjs`, `baton.mjs`, `decisions.mjs`, `fable-budget.mjs`, `fable.json` (thuộc task khác). Tick chỉ **đọc file** của chúng, không phụ thuộc API nội bộ.
- Ngoài `<root>/NOW.md` và `<root>/.agents/state/tick-shadow.jsonl`, tick không được để lại thay đổi nào (kể cả file tạm; khoá chạy thì tạo rồi xoá trong cùng lần).

## Hợp đồng `tools/brain/tick.mjs` (ESM, chỉ `node:*`)
- Không có `--shadow` → in 1 dòng `tick: chỉ có chế độ --shadow (P2.6)`, exit 2, **không ghi gì**. `--once` được nhận (mỗi lần chạy luôn là một lượt; launchd gọi lại theo lịch). `--root` mặc định `$WS` (hai cấp trên file); **mọi dữ liệu đọc/ghi theo `--root`**, riêng `now.mjs` lấy theo thư mục của chính `tick.mjs`.
- Khoá chạy: `<root>/.agents/state/tick.lock` tạo bằng `openSync(..., 'wx')`; đã có và trẻ hơn 10 phút → thoát 0 không ghi gì; cũ hơn → tiếp quản. Xoá khoá trong `finally`.
- Đọc (thiếu file nào thì coi là rỗng/null, không lỗi):
  - `stop`: có `<root>/.agents/STOP`.
  - `baton`: `<root>/.agents/state/baton.json` dạng `{holder, until}` → `{holder, until, con_han: until > bây giờ}` hoặc `null`.
  - `hang_doi`: file `<root>/.agents/night-queue/*.md` khớp `^[0-9]{2}-.+\.md$` (bỏ `README.md`) → `{cho, running, failed, blocked, dau}` (đếm `.running/`, `.failed/`, `.blocked/`; `dau` = file chờ đầu tiên theo tên).
  - `run_gan_nhat`: dòng cuối `<root>/.agents/state/run-ledger.csv` (cột `id,started,finished,sec,exit,result_status,qc_pass,qc_total,note`) → `{id, result_status, finished}`.
  - `dia_gb`: `fs.statfsSync(root)` → GB trống (số).
  - `ngan_sach`: cộng `usd` các dòng `<root>/.agents/state/fable-spend.jsonl` có `quy` = `van_hanh` (thiếu `quy` coi là `van_hanh`) → `{thang_usd (tháng hiện tại, giờ VN), ngay_usd (hôm nay, giờ VN), van_hanh, tran_ngay, phan_tram}`; `van_hanh`/`tran_ngay` đọc `<root>/tools/brain/fable.json` nếu có, không thì 15 và 1,5.
  - `phieu_cho`: số file `*.json` trong `<root>/.agents/decisions/pending/`.
- Sinh NOW.md: `spawnSync(process.execPath, [<dir tick>/now.mjs, '--root', root, '--no-net'], {timeout: 30000})` (shadow không gọi mạng); exit 0 → `now_md: "ok"`, khác → `"loi"` (tick vẫn ghi dòng jsonl, exit 0).
- Kế hoạch shadow `hanh_dong` (mảng object có `loai`), luật tối thiểu:
  - `stop` (hoặc có `<root>/.agents/BRAIN_OFF`, ghi thêm `brain_off: true`) → chỉ `[{loai:"dung", ly_do:"STOP"|"BRAIN_OFF"}]` (+ `sinh-now`), không gì khác.
  - Gậy còn hạn ở tay người khác `tick`/`truc-ca` → `{loai:"cho-gay", holder}`, **không** `chay-task`.
  - Không thế: có task chờ và `.running/` rỗng → `{loai:"chay-task", task:<tên file bỏ .md>}`; hàng đợi rỗng → `{loai:"goi-truc-ca", ly_do:"hang-doi-rong"}`.
  - `.running/` có task mà `<root>/.agents/runs/<id>/RESULT.json` đã có → `{loai:"verify", task}`.
  - `dia_gb < 40` → `{loai:"canh-bao-dia", dia_gb}`; `phan_tram ≥ 80` → `{loai:"fable-nghi"}`; `phieu_cho > 0` → `{loai:"goi-team", ly_do:"phieu-cho", so}`.
  - Luôn thêm `{loai:"sinh-now"}` (việc duy nhất làm thật).
- Dòng jsonl (một dòng, `appendFileSync`): `{at, mode:"shadow", stop, baton, hang_doi, run_gan_nhat, dia_gb, ngan_sach, phieu_cho, now_md, hanh_dong, ms}`.
- Xuất hàm cho test: `docTrangThai({root, now})`, `keHoach(trangThai)`.

## Phụ thuộc (đọc file, không gọi API)
- `p12-the-vai-now-2711`: `node tools/brain/now.mjs --root <dir> --no-net` ghi `<dir>/NOW.md` ≤ 40 dòng, chịu được thiếu file, **không ghi file nào khác** (bộ kiểm chụp toàn bộ root tạm). Nếu `now.mjs` thiếu cờ hoặc ghi thêm file → dừng, blocked, ghi rõ.
- `p21-baton-2711`: `.agents/state/baton.json` = `{holder (tên|null), until (ISO|null), since}`; `holder` null hoặc hết hạn = gậy trống.
- `p22-phieu-2711`: `.agents/decisions/pending/*.json`.
- `p20-fable-so-chi-2711`: `.agents/state/fable-spend.jsonl` mỗi dòng có `at`, `usd`, `quy`; `tools/brain/fable.json` có `van_hanh`, `tran_ngay` (không có thì dùng mặc định).

## Việc khác
1. `tools/brain/tick.test.mjs` (`node:test`, root tạm, `now.mjs` giả viết trong root tạm hoặc truyền đường dẫn qua tham số hàm): mỗi luật kế hoạch ở trên; không `--shadow` → exit 2, không ghi; chạy shadow không đổi file nào ngoài 2 file được phép.
2. Chạy thật một lần trên `$WS`: `node tools/brain/tick.mjs --shadow --once` (sinh `NOW.md` và 1 dòng `tick-shadow.jsonl` thật — chỉ hai file này).
3. `map/he-thong/lich-chay.md`: thêm 2–4 dòng: tick shadow `tools/brain/tick.mjs --shadow` (chưa có lịch launchd), chỉ ghi `NOW.md` + `.agents/state/tick-shadow.jsonl`; S0 shadow 5–7/12. Sửa `cap_nhat`.

## Acceptance (đo được)
- [ ] `bash tools/night/checks/check-p26-tick-shadow-2711.sh` → `KẾT LUẬN: PASS`
- [ ] `node --test tools/brain/tick.test.mjs` xanh
- [ ] `node tools/brain/tick.mjs --shadow --once && find NOW.md -mmin -15 | grep -q .` xanh
- [ ] `python3 tools/map-lint.py map` xanh
- [ ] Không đụng file ngoài `write_scope`
- [ ] RESULT.json đúng hợp đồng; RESULT.md có mục **Lệch spec**

## Điều kiện dừng
- Bộ kiểm có khoá FAIL vì chính bộ kiểm sai, hoặc vì task phụ thuộc chưa xong (`now.mjs` thiếu/không nhận `--root`) → dừng, `status=blocked`, ghi rõ; không sửa bộ kiểm, không tự viết `now.mjs`.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
