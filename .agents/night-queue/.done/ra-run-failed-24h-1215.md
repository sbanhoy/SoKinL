# Task: Rà 2 run failed trong 24h và đối chiếu tiêu chí night-run ổn định (chỉ đọc)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=15
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-15T06:25+07:00
map_note=khong-doi: chi doc va ghi bao cao trong tmp/
muc_tieu_cha=M2412-NIGHT10
write_scope=tmp/ra-run-failed-24h-1215/**
qc=test -s tmp/ra-run-failed-24h-1215/BAO-CAO.md
qc=grep -q '^## Kết luận' tmp/ra-run-failed-24h-1215/BAO-CAO.md
-->

## Mục tiêu
Chỉ ra 2 run có status failed trong 24h gần nhất và nguyên nhân gốc, đối chiếu tiêu chí night-run ổn ≥10 đêm (`M2412-NIGHT10`), kèm 1–3 đề xuất phòng ngừa.

## Input
- `NOW.md` mục 1 (26 run trong 24h: done 23 · failed 2 · blocked 1)
- `.agents/state/run-ledger.csv`
- `.agents/runs/<id>/RESULT.json` của các run trong 24h
- `.agents/runs/phan-loai-failed-queue-1214/RESULT.md` và `map/phong-ban/truc-ca.md` (tiêu chí run ổn, nếu có)

## Việc phải làm
1. Lọc đúng 2 run `status=failed` trong 24h (theo mtime RESULT.json hoặc sổ chạy), ghi id, thời điểm, exit code.
2. Với mỗi run: đọc RESULT.md/RESULT.json và QC.json để nêu nguyên nhân gốc thật, phân biệt lỗi task với lỗi cầu/hạ tầng (TIMEOUT/TRANSPORT như nhóm `qc-do-24h-gom-nhom-1214`).
3. Đối chiếu tiêu chí night-run ổn định; kết luận 2 run này có phá chuỗi ổn định không.

## Acceptance (đo được)
- [ ] `tmp/ra-run-failed-24h-1215/BAO-CAO.md` có bảng 2 dòng run failed và mục `## Kết luận`.
- [ ] Không sửa file nào ngoài `write_scope`; không chạy mạng, không xoá, không push, không launchctl.
- [ ] Báo cáo ghi rõ giả định nếu thiếu log.

## Ràng buộc
- Chỉ đọc; không chạy lại task nào và không sửa target.
- Thời gian tối đa 15 phút.

## Lệch spec
- Ghi rõ mọi chỗ khác spec, không lệch ghi `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
