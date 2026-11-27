# Task: phiếu thường cho S0 — mỗi plan bỏ dở một phiếu "don-plan" (S0 + P3.4 plan sokinl-tu-chay)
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
map_note=map/luat/r0-r3.md
write_scope=tools/brain/plan-phieu.mjs
write_scope=tools/brain/plan-phieu.test.mjs
write_scope=.agents/decisions/schema.json
write_scope=map/luat/r0-r3.md
write_scope=.agents/runs/p33-phieu-plan-2711/**
qc=bash tools/night/checks/check-p33-phieu-plan-2711.sh
qc=node --test tools/brain/plan-phieu.test.mjs tools/brain/decisions.test.mjs
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
Máy tự tìm plan bỏ dở trong `docs/superpowers/plans/` (WS hiện có 16) và tạo mỗi plan **một** phiếu loại mới `don-plan`, options cố định: đóng / nối vào một mốc ở `map/kenh/lo-trinh.md` / hoãn / chuyển anh. Đây là nguồn ≥10 phiếu thường để Claude Team quyết trong S0. **Không** đóng hay sửa plan nào (shadow).

## Cấm (đọc trước)
- Không sửa `tools/night/checks/**`, `decisions.mjs`. Không tạo phiếu thật trong `$WS` (test chạy trên root tạm qua `--root`). Không gọi LLM/mạng.
- `schema.json`: **chỉ thêm**; mọi khoá, loại, hành động cũ giữ nguyên từng chữ (bộ kiểm so với bản gốc và chạy lại bộ kiểm p22).

## Thêm vào `.agents/decisions/schema.json`
- `hanh_dong`: `"dong": {"risk":"R2"}` và với **mỗi** ID ở cột ID bảng "Mốc" của `map/kenh/lo-trinh.md` (dòng dạng ``| `M...` |``, theo thứ tự bảng): `"noi-<ID>": {"risk":"R1"}` (hiện 9 ID: M1208-TAP1 … M-NEN).
- `loai["don-plan"]`: `options` = `["dong", "noi-<ID1>", …, "noi-<IDn>", "hoan", "chuyen-anh"]`; `tham_so` = `{"plan": {"kieu":"regex","mau":"^[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-z0-9-]{1,80}$","bat_buoc":true}}`. Risk máy tính ra R2 (Team quyết được).

## Hợp đồng `tools/brain/plan-phieu.mjs` (ESM, chỉ `node:*` + `./decisions.mjs`)
- Xuất `docMoc(root)`, `timPlanBoDo({root, now, ngay=7})`, `bomPhieuPlan({root, now, toiDa=6})`.
- Plan hợp lệ: file ngay trong `docs/superpowers/plans/` (không xét thư mục con), tên khớp `^\d{4}-\d{2}-\d{2}-[a-z0-9-]{1,80}\.md$`, không phải `*.progress.md`.
- **Bỏ dở** khi: số dòng ô trống `^\s*[-*] \[ \]` trong plan + `<plan>.progress.md` (nếu có) ≥ 1, **và** `now − max(mtime plan, mtime progress) > 7 ngày`.
- `timPlanBoDo` → mảng `{plan (tên bỏ .md), path ("docs/superpowers/plans/<file>"), mo, xong (đếm cả plan + progress; xong = `[x]`/`[X]`), ngay_doi (ISO), tieu_de (H1 đầu tiên hoặc tên), muc_tieu (dòng `**Goal:**` nếu có, ≤200 ký tự)}`, sắp `ngay_doi` tăng dần rồi theo tên.
- `bomPhieuPlan`: trước hết so `loai["don-plan"].options` với danh sách dựng từ `docMoc` → lệch thì `{ok:false, loi:"schema-lech-lo-trinh"}`, không tạo gì, không ghi sổ. Bỏ plan đã có phiếu `don-plan` (cùng `tham_so.plan`) trong `pending/`, `done/` **hoặc** `shadow/`. Tạo tối đa `toiDa` phiếu (cũ nhất trước) bằng `create()`: `{loai:"don-plan", tieu_de:"Plan bỏ dở: <H1>", boi_canh:"<path> · <mo> ô chưa xong / <xong> ô đã xong · đổi lần cuối <ngày> (<n> ngày) · mục tiêu: <muc_tieu>" (≤800 ký tự), tham_so:{plan}, mac_dinh:"hoan", chon_dsh:null, nguoi_tao:"tick", bang_chung:[path, progress nếu có]}` (không khai `risk`, không `muc_tieu_cha`). Trả `{ok:true, tao, ids, con_lai}`.
- CLI: `list [--json] [--root R] [--now ISO]` (chỉ đọc, không ghi gì), `seed [--toi-da N] [--root R] [--now ISO]` (dòng cuối stdout là JSON; lỗi exit 1); lệnh lạ exit 2.

## Việc khác
1. `tools/brain/plan-phieu.test.mjs` (root tạm, `fs.utimesSync` đặt mtime): các luật bỏ dở, thứ tự, chống trùng qua pending/done/shadow, schema lệch.
2. `map/luat/r0-r3.md` mục "Phiếu quyết định": thêm 1 dòng về loại `don-plan` (R2; options `dong` / `noi-<ID mốc>` / `hoan` / `chuyen-anh`; nguồn `tools/brain/plan-phieu.mjs`; thêm mốc mới vào lộ trình thì phải thêm `noi-<ID>` vào schema, không thì máy từ chối bơm). Sửa `cap_nhat`.

## Acceptance (đo được)
- [ ] `bash tools/night/checks/check-p33-phieu-plan-2711.sh` → `KẾT LUẬN: PASS` (gồm bộ kiểm p22 vẫn PASS, `list` trên WS thật ≥10 plan)
- [ ] `node --test tools/brain/plan-phieu.test.mjs tools/brain/decisions.test.mjs` xanh; `python3 tools/map-lint.py map` xanh
- [ ] Không đụng file ngoài `write_scope`; RESULT.json đúng hợp đồng; RESULT.md có mục **Lệch spec**

## Điều kiện dừng
- Bộ kiểm FAIL vì chính bộ kiểm sai → dừng, `status=blocked`, ghi rõ; không sửa bộ kiểm. Spec mâu thuẫn bộ kiểm → làm theo bộ kiểm, ghi Lệch spec.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
