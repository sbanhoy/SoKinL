# Task: Điều tra nguyên nhân CI đỏ ở nhóm unit (operator match / diff simple)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R0
approved_by=truc-ca
approved_at=2026-12-22T15:03:00+07:00
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: chỉ điều tra và báo cáo, không đổi mã hay bộ kiểm
muc_tieu_cha=M-NEN
write_scope=.agents/reports/dieu-tra-ci-unit-1222/**
qc=test -s ".agents/reports/dieu-tra-ci-unit-1222/BAO-CAO.md"
-->

## Mục tiêu
Xác định test/file nào làm CI đỏ ở nhóm unit (dòng lỗi `operator: 'match'` / `diff: 'simple'`) và ghi đề xuất cách sửa vào báo cáo; không sửa mã, không sửa bộ kiểm trong task này.

## Input
- `NOW.md` mục 6 (CI gần nhất: 2026-12-19, đỏ unit và links).
- Log/artifact CI đang có trong workspace (chỉ đọc).
- `app/*.test.mjs` và mã liên quan (chỉ đọc).

## Việc phải làm
1. Chạy lại `node --test app/*.test.mjs` nếu lệnh chỉ dùng file cục bộ; nếu lệnh cần mạng hoặc dịch vụ live thì dừng và chỉ đọc log CI sẵn có, ghi rõ.
2. Ghi tên file/test đỏ, trích đoạn output lỗi ngắn, chỉ ra nguyên nhân gốc và đề xuất sửa (không thực sự sửa).
3. Ghi báo cáo tại `.agents/reports/dieu-tra-ci-unit-1222/BAO-CAO.md`.

## Acceptance (đo được)
- [ ] `.agents/reports/dieu-tra-ci-unit-1222/BAO-CAO.md` tồn tại, có tên test đỏ + output lỗi + nguyên nhân + đề xuất.
- [ ] Không sửa file mã/bộ kiểm nào ngoài write_scope.
- [ ] Tất cả `qc=` pass.

## Ràng buộc
- Chỉ ghi trong `.agents/reports/dieu-tra-ci-unit-1222/**`; không sửa mã, không sửa bộ kiểm, không chạy dịch vụ live.
- Không ghi vào `.agents/night-queue/` thật.
- Thời gian tối đa 20 phút.

## Lệch spec
không

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
