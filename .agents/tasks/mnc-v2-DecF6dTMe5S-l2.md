# Task: kiểm chứng bảng lớp 1 của DecF6dTMe5S — lớp 2 (vòng tự học)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=180
risk=R1
approved_by=anh-long-0612-vong2
resource=normal
depends_on=mnc-v2-DecF6dTMe5S-l1
subagents=yes
constitution=
approved_at=2026-12-06T20:40+07:00
map_note=phieu tu sinh boi vong-mnc (Task 5), khong sua tay
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-01-minimal-nang-cao/vong2/DecF6dTMe5S/l2/**
qc=test -s work/2026-12-01-minimal-nang-cao/vong2/DecF6dTMe5S/l2/kiem.json
qc=test -s work/2026-12-01-minimal-nang-cao/vong2/DecF6dTMe5S/l2/kiem.md
qc=test -s work/2026-12-01-minimal-nang-cao/vong2/DecF6dTMe5S/l2/bang_da_sua.json
qc=test $(grep -c '"muc_do"' work/2026-12-01-minimal-nang-cao/vong2/DecF6dTMe5S/l2/kiem.json) -eq $(grep -c '"loai"' work/2026-12-01-minimal-nang-cao/vong2/DecF6dTMe5S/l1/canh.json)
qc=test $(ls work/2026-12-01-minimal-nang-cao/vong2/DecF6dTMe5S/l2/cho-claude/ 2>/dev/null | wc -l) -eq $(grep -c '"nghi-ngo"' work/2026-12-01-minimal-nang-cao/vong2/DecF6dTMe5S/l2/kiem.json)
-->

Phiếu do `vong.py` sinh tự động cho vòng DSH tự học. Không sửa phiếu.

**Đọc trước:** `work/2026-12-01-minimal-nang-cao/huong-dan/HUONG-DAN-DSH-KIEM-CHUNG.md` — làm đúng §2–§4 (làm mù trước, so sau). **Bắt buộc đọc §2b**: chỉ được bỏ một dòng chữ của bảng khi có ảnh chứng dòng đó thuộc cảnh khác; ghi rõ dòng bị bỏ và lý do trong `ly_do`; không chắc thì giữ nguyên dòng và ghi `nghi-ngo`.
**Không mở** `dsh/loi.md`, `dsh/asr_large-v3.json`, `dsh/chuong.md`, `.agents/runs/mnc-dsh-hc-0112/`. Không vào mạng. Chỉ ghi vào `work/2026-12-01-minimal-nang-cao/vong2/DecF6dTMe5S/l2/`. Không sửa `work/2026-12-01-minimal-nang-cao/vong2/DecF6dTMe5S/l1/`.

## Đầu vào (chỉ đọc)
- `work/2026-12-01-minimal-nang-cao/vong2/DecF6dTMe5S/l1/` — `canh.json`, `canh.md`, `to-khung/`, `chu-phong/`, `loi_tu.json`, `cat_canh.tsv`. Số cảnh của bảng lớp 2 **phải bằng** số cảnh lớp 1, đúng số `canh`, không thêm không bớt.
- Video gốc: `work/2026-12-01-minimal-nang-cao/reels/DecF6dTMe5S.mp4`.

## Việc
1. Chỉ kiểm các cảnh: các cảnh 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69. Cảnh khác không cần kiểm, nhưng `kiem.json` và `bang_da_sua.json` vẫn phải giữ đủ số cảnh của lớp 1.
2. Ghi `work/2026-12-01-minimal-nang-cao/vong2/DecF6dTMe5S/l2/kiem.json` **dần từng cảnh** (ghi file sau mỗi cảnh); `muc_do` ∈ `ok | sua | nghi-ngo`; `ly_do` nêu rõ dòng chữ bị bỏ (nếu có).
3. Ghi `work/2026-12-01-minimal-nang-cao/vong2/DecF6dTMe5S/l2/bang_da_sua.json` (bảng lớp 1 đã sửa) và `work/2026-12-01-minimal-nang-cao/vong2/DecF6dTMe5S/l2/kiem.md`; cảnh `nghi-ngo` để ảnh trong `work/2026-12-01-minimal-nang-cao/vong2/DecF6dTMe5S/l2/cho-claude/`.

## RESULT.md (≤ 40 dòng)
status · số cảnh ok / sửa / nghi ngờ · danh sách cảnh `sua` + `nghi-ngo` (cảnh – loại bảng → loại kiểm – dấu hiệu) · điểm cắt sai/sót · chữ lệch · số đo lệch · thời gian · kết quả từng qc · chỗ hướng dẫn khó hiểu/thiếu.
