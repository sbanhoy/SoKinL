# Task: hiệu chuẩn — DSH phân tích 1 bản dựng mẫu theo bài hướng dẫn nhánh "minimal nâng cao"
<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=60
risk=R1
approved_by=anh-long-0112
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-01T01:35+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-12-01-minimal-nang-cao/dsh-hc/**
qc=test -s work/2026-12-01-minimal-nang-cao/dsh-hc/canh.json
qc=test -s work/2026-12-01-minimal-nang-cao/dsh-hc/canh.md
qc=test $(grep -c '"loai"' work/2026-12-01-minimal-nang-cao/dsh-hc/canh.json) -ge 8
qc=test $(ls work/2026-12-01-minimal-nang-cao/dsh-hc/to-khung/canh_*.jpg | wc -l) -eq $(grep -c '"loai"' work/2026-12-01-minimal-nang-cao/dsh-hc/canh.json)
qc=test -s work/2026-12-01-minimal-nang-cao/dsh-hc/loi_tu.json
-->

Anh Long hỏi 01/12: giao DSH phân tích video mẫu theo một bài hướng dẫn thì sao. Đây là **bài thử** để đo em làm tới đâu trước khi giao 20 video.

**Đọc trước:** `work/2026-12-01-minimal-nang-cao/huong-dan/HUONG-DAN-DSH-PHAN-TICH.md` — làm ĐÚNG hướng dẫn đó (§0 luật, §1 loại cảnh, §2 quy trình, §3 đầu ra, §4 tự kiểm).
**Không mở** `work/2026-12-01-minimal-nang-cao/dsh/loi.md`, `dsh/asr_large-v3.json`, `dsh/chuong.md` (bài thử phải làm độc lập). Không vào mạng. Ghi mọi thứ vào `work/2026-12-01-minimal-nang-cao/dsh-hc/` (claim thư mục này trước khi ghi, nhả khi xong).

## Đầu vào
- `work/2026-12-01-minimal-nang-cao/src/g9xoKm5DEeU.mp4` (1920×1080, 30 fps). Trong khoảng **~1072–1138 s**, video hướng dẫn chiếu **một video dọc 9:16 ở giữa khung** trên nền xám có lưới mờ; trước và sau đó là người dẫn chương trình quay toàn khung.
- Vị trí ước của video dọc: x ≈ 674–1246, y ≈ 32–1048 (px trên khung 1920×1080). **Tự kiểm và chỉnh** bằng cách xem 2–3 khung (mép cắt không được dính nền xám, không được ăn vào hình).

## Việc
1. Tìm đúng khung đầu và khung cuối của video dọc (khung đầu tiên/cuối cùng video dọc xuất hiện đủ). Cắt đoạn đó + crop đúng vùng video dọc → `dsh-hc/mau.mp4` (giữ tiếng, scale về 576×1024). Ghi mốc gốc (giây trong video hướng dẫn) vào RESULT.
2. Làm toàn bộ §2 của hướng dẫn trên `mau.mp4` (mốc trong bảng tính từ đầu `mau.mp4`).
3. Đầu ra đúng §3 trong `dsh-hc/`: `loi_tu.json`, `cat_canh.tsv`, `to-khung/`, `chu-phong/`, `canh.json`, `canh.md`.

## RESULT.md (≤ 40 dòng)
status · mốc gốc đầu/cuối + vùng crop đã dùng · số cảnh · bảng ngắn: cảnh – mốc – loại – chữ chính · số điểm cắt đã bỏ/thêm khi soi · số ô ghi `?` · thời gian · kết quả từng qc · **chỗ hướng dẫn khó hiểu/thiếu**.
