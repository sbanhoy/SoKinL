# Task: Chỉ ra run bị chặn trong 24h và lý do (shadow, chưa giao)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=10
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-13T06:00+07:00
map_note=khong-doi: chỉ đọc sổ run và RESULT.json, không sửa gì ngoài tmp/
muc_tieu_cha=M2412-NIGHT10
write_scope=tmp/m-nen-blocked-audit-1213/**
qc=test -s tmp/m-nen-blocked-audit-1213/PHAT-HIEN.md
qc=grep -q "^## Run bị chặn" tmp/m-nen-blocked-audit-1213/PHAT-HIEN.md
-->

## Mục tiêu
`NOW.md` ghi 17 run trong 24h: done 16, blocked 1, nhưng không nêu tên run nào. Chỉ ra **đúng run
bị chặn** (kèm lý do nó tự khai trong `RESULT.md`/`RESULT.json`) để tính mốc `M2412-NIGHT10`
(night-run ổn ≥10 đêm) là đếm sai hay đếm đúng.

## Input (chỉ đọc)
- `.agents/runs/*/RESULT.json` — lọc mục `"status": "blocked"`.
- `.agents/state/run-ledger.csv` (chỉ đọc, không sửa).
- Manh mối đã thấy khi trực ca: các run có `status=blocked` gồm `kl-tai-trich-2`, `kl-tai-trich`,
  `mth-dsh-thu1-3011`, `mth3ban-pro-p1b2`, `qc1000-hesman-v1`; phải xác định cái nào nằm trong
  cửa sổ 24h và cái nào là run cũ.
- **Không** quét `.agents/tasks/` (hơn 400 file). **Không** đọc `tools/night/checks/`.

## Việc phải làm
1. Lấy mốc thời gian hiện tại (`date -u +%Y-%m-%dT%H:%M:%SZ`) và cửa sổ 24h lùi.
2. Liệt kê mọi `RESULT.json` có `status=blocked`; với mỗi run ghi mtime thư mục và 2 dòng đầu
   phần "Lệch spec"/lý do trong `RESULT.md`.
3. Đối chiếu `run-ledger.csv`: dòng nào của run đó, cột trạng thái ghi gì.
4. Ghi `tmp/m-nen-blocked-audit-1213/PHAT-HIEN.md`: bảng (run · mtime · trong 24h? · lý do),
   mục **"## Run bị chặn"** nêu đúng 1 run trong 24h (hoặc "không có" nếu dữ liệu không khớp),
   và một dòng kết luận ảnh hưởng gì tới phép đếm đêm ổn.

## Acceptance (đo được)
- [ ] `PHAT-HIEN.md` có mục `## Run bị chặn` và bảng run blocked kèm mtime.
- [ ] Có câu kết luận: run bị chặn có nằm trong 24h hay không, dựa trên mtime chứ không dựa vào NOW.
- [ ] Không ghi ngoài `write_scope`, không sửa run nào, không xoá gì.

## Ràng buộc
- Chỉ đọc; không xoá, không di chuyển, không gọi mạng, không `git push`, không đụng dịch vụ.
- Không đọc file khoá (`.env*`, `secrets*`, `.agents/config/*`).
- Quá 10 phút thì ghi phần đã quét rồi dừng.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
