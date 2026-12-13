# Task: Vá assert cũ `Ngày 2` trong test user-loop, đưa stage unit về xanh

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-10T02:04+07:00
map_note=khong-doi: chỉ sửa một dòng assert trong một file test, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=tools/youtube/user-loop/run-user-shift.test.mjs
qc=node --test tools/youtube/user-loop/run-user-shift.test.mjs
qc=grep -q "doesNotMatch" tools/youtube/user-loop/run-user-shift.test.mjs
-->

## Mục tiêu
Stage `unit` của CI đang đỏ vì một assert kỳ vọng cũ, không phải mã sản phẩm sai. Sửa đúng một chỗ để `node --test tools/youtube/user-loop/run-user-shift.test.mjs` xanh 100%, không nới test nào khác.

## Input (đọc trước)
- `.agents/runs/chan-doan-unit-youtube-user-loop/CHAN-DOAN.md` và `RESULT.md` — chẩn đoán đã chốt: vá GEM-15 (c) bỏ tiền tố `Ngày N: Chủ đề:` ở `tools/youtube/topic-bank/pick.mjs:97-99`, nên đề không còn `Ngày 2`.
- `tools/youtube/user-loop/run-user-shift.test.mjs:335` — dòng sai: `assert.match(r.topic, /Ngày 2/);`

## Việc phải làm
1. Chạy lại `node --test tools/youtube/user-loop/run-user-shift.test.mjs` để thấy đúng 1 fail, `operator:'match'`.
2. Thay dòng 335 bằng 2 assert âm: không khớp `/^Ngày\s*\d+\s*:/` và không khớp `/Chủ đề:/` (giữ nguyên các assert 330–334 và toàn bộ test khác).
3. Không sửa `pick.mjs`, không sửa mã sản phẩm, không sửa file test nào khác.

## Acceptance (đo được)
- [ ] `node --test tools/youtube/user-loop/run-user-shift.test.mjs` → pass hết, 0 fail.
- [ ] File chỉ khác đúng dòng 335 (một chỗ thay thế), đúng `write_scope`.
- [ ] Không đụng `tools/night/checks/**`, `tools/studio-ci/**`, `sokinl-ai/**`.

## Ràng buộc
- Scope `tools/youtube/user-loop` đang có claim `session-27264bab-6628-46d5` báo 8h (chết). Nếu `tools/scope-claim.sh claim tools/youtube/user-loop` báo BỊ GIỮ thì dừng, `status=blocked`, ghi rõ; không tự xoá claim của session khác.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả kèm số test pass/fail); lệch spec; việc tiếp theo.
