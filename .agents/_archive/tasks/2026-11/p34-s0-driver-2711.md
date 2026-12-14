# Task: công tắc S0 + bộ chạy S0 + móc vào tick (tách tiến trình, tick không chờ) (S0 plan sokinl-tu-chay)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=60
risk=R1
approved_by=anh
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-27T13:00+07:00
muc_tieu_cha=M2412-NIGHT10
map_note=map/he-thong/lich-chay.md
write_scope=tools/brain/s0.mjs
write_scope=tools/brain/s0.test.mjs
write_scope=tools/brain/tick.mjs
write_scope=tools/brain/tick.test.mjs
write_scope=map/he-thong/lich-chay.md
write_scope=.agents/runs/p34-s0-driver-2711/**
qc=bash tools/night/checks/check-p34-s0-driver-2711.sh
qc=bash tools/night/checks/check-p26-tick-shadow-2711.sh
qc=node --test tools/brain/s0.test.mjs tools/brain/tick.test.mjs
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
`tools/brain/s0.mjs`: `start` ghi `.agents/state/s0.json` (ngày bắt đầu S0 nằm trong file này, không ghi cứng trong mã); `tick` chạy lần lượt các bước S0 bằng module con **nếu có**: bơm bẫy + phiếu plan (mỗi đêm một lần), một lượt Team, chấm khi đến hạn. `tick.mjs --shadow` thấy `s0.json` thì **tách tiến trình** `s0.mjs tick` rồi đi tiếp ngay (team-run có thể chạy tới 30 phút). Không có `s0.json` thì tick y hệt cũ.

## Cấm (đọc trước)
- Không sửa `tools/night/checks/**`, `decisions.mjs`, `now.mjs`, `team-run.sh`. Không tạo `s0.json` trong `$WS` thật (quản lý bật S0 bằng tay sau verify). Không viết/nạp plist (tick đã chạy launchd 10 phút/lần, plist không đổi).
- `s0.mjs` không import/gọi `fable-gate` trực tiếp (bộ kiểm grep); chấm là việc của `s0-score.mjs` (p32).
- Module con do task khác viết, chạy song song: `s0-bay.mjs` (`bomBay`), `plan-phieu.mjs` (`bomPhieuPlan`), `team-tick.mjs` (`chayLuot`), `s0-score.mjs` (`denHan`, `cham`). Nạp bằng `import()` động theo thư mục của chính `s0.mjs`; **thiếu file nào thì bỏ bước đó**, không lỗi. Test dùng module giả.

## Hợp đồng `tools/brain/s0.mjs` (ESM, chỉ `node:*`)
- Xuất `gioBom(batDau, k)` (ms), `chayS0({root, now})`.
- `start [--root R] [--ngay YYYY-MM-DD] [--so-dem 3] [--now ISO] [--force]`: ghi `{bat_dau (mặc định ngày VN của now), so_dem, bat_luc (ISO now), tran_team: 6, phieu_plan_ngay: 6, ket_thuc: null}`. Đã có và không `--force` → exit 1, không đổi file.
- `status [--root] [--now]` → JSON có `bat_dau`, `dem` (= số ngày VN từ `bat_dau` + 1), …
- `tick [--root] [--now]` → luôn exit 0, in một dòng JSON `{trang_thai, …}`:
  - Không `s0.json` → `khong-s0`; có `ket_thuc` → `da-ket-thuc`; STOP/BRAIN_OFF (`.agents/STOP`, `.agents/BRAIN_OFF`, `.agents/state/BRAIN_OFF`) → `dung`. Ba trường hợp này không ghi gì.
  - Khoá `.agents/state/s0.lock` (`wx`; trẻ hơn 40 phút theo mtime → `ban`; cũ hơn → tiếp quản; xoá trong `finally`).
  - **Bơm**: `k = dem`. `k ∉ [1, so_dem]` → `ngoai-ky`; đêm k đã có trong `.agents/state/s0/bom.json` → `da-bom`; `now < gioBom(bat_dau, k)` → `chua-den-gio`; thiếu `s0-bay.mjs` **hoặc** `plan-phieu.mjs` → `thieu-module` (không bơm bẫy một mình, kẻo bẫy lộ vì đứng riêng); còn lại gọi `bomBay({root, now, dem:k, keyDir})` rồi `bomPhieuPlan({root, now, toiDa: s0.phieu_plan_ngay})` trong cùng lần chạy (thời điểm tạo lẫn vào nhau), ghi `bom.json[k] = at` → `ok`; `bomBay` trả `ok:false` hoặc ném lỗi → `loi` (lần sau thử lại).
  - `gioBom(bat_dau, k)` = 19:00 giờ VN của ngày `bat_dau + (k−1)` + (2 byte đầu SHA-1 của `"<bat_dau>:<k>"`, đọc big-endian, mod 110) phút → luôn trong `[19:00, 20:50)`, trước cửa sổ Team 21:00.
  - **Team**: `await chayLuot({root, now})` → ghi `trang_thai` của nó.
  - **Chấm**: `await denHan({root, now, s0})` đúng → `await cham({root, now, keyDir, that:true})`; kết quả có `ket_luan` → ghi `ket_thuc: now` vào `s0.json` → `ok`; không đến hạn → `chua-den-han`.
  - `keyDir` = env `S0_KEY_DIR`, không có thì `$HOME/.config/sokinl/s0`.
  - Mỗi bước bọc try/catch riêng. Nhật ký `.agents/state/s0/s0-tick.jsonl` một dòng mỗi lần chạy, **chỉ** các khoá `at, dem, bom, team, cham` (giá trị bom/team/cham là chữ) — không số bẫy, không id (Team đọc được `$WS`).

## Sửa `tools/brain/tick.mjs` (chỉ thêm)
- Sau khi sinh NOW.md: nếu không STOP/BRAIN_OFF và `<root>/.agents/state/s0.json` đọc được, không có `ket_thuc` → `spawn(process.execPath, [<dir tick>/s0.mjs, "tick", "--root", root], {detached:true, stdio:"ignore"}).unref()`; thêm vào `hanh_dong` (trước `sinh-now`) `{loai:"s0", spawn:"ok"|"thieu"|"loi"}`. Không chờ tiến trình con. Mọi luật cũ giữ nguyên (bộ kiểm p26 phải còn PASS).

## Việc khác
1. `tools/brain/s0.test.mjs` (root tạm, module giả cạnh bản chép `s0.mjs`); thêm vào `tick.test.mjs` case có/không `s0.json`.
2. `map/he-thong/lich-chay.md` mục "Bộ não tự chạy": thêm 4–6 dòng: S0 bật bằng `node tools/brain/s0.mjs start --ngay <YYYY-MM-DD>` (tắt: xoá/đặt `ket_thuc` trong `.agents/state/s0.json`, hoặc `.agents/BRAIN_OFF`); tick tách `s0.mjs tick` mỗi 10 phút; lịch Team 05:30 / 09:00 / 14:00 / 21:00 / 22:30 + dự trữ, ≤6 lượt/ngày; bơm 19:00–20:50; chấm sáng sau đêm cuối (07:00); đáp án bẫy để ngoài WS (không ghi đường dẫn đáp án vào map; Team đọc được map). Sửa dòng "S0 shadow" thành ngày thật do anh chọn. Sửa `cap_nhat`.

## Acceptance (đo được)
- [ ] `bash tools/night/checks/check-p34-s0-driver-2711.sh` → `KẾT LUẬN: PASS`
- [ ] `bash tools/night/checks/check-p26-tick-shadow-2711.sh` → `KẾT LUẬN: PASS`
- [ ] `node --test tools/brain/s0.test.mjs tools/brain/tick.test.mjs` xanh; `python3 tools/map-lint.py map` xanh
- [ ] Không đụng file ngoài `write_scope`; RESULT.json đúng hợp đồng; RESULT.md có mục **Lệch spec**

## Điều kiện dừng
- Bộ kiểm FAIL vì chính bộ kiểm sai → dừng, `status=blocked`, ghi rõ; không sửa bộ kiểm. Spec mâu thuẫn bộ kiểm → làm theo bộ kiểm, ghi Lệch spec.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
