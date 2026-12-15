# Task: khôi phục 3 reel mẫu từ backup Drive về work/2026-12-01-minimal-nang-cao/reels/
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=60
risk=R1
approved_by=anh-long-1215-lam-het
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-15T11:00+07:00
map_note=khong-doi: khoi phuc du lieu mau da bi don 14/12
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-01-minimal-nang-cao/reels/DecF6dTMe5S.mp4
write_scope=work/2026-12-01-minimal-nang-cao/reels/DfFVwjtsr7v.mp4
write_scope=work/2026-12-01-minimal-nang-cao/reels/yt_5QZqWIEgVVA.mp4
write_scope=work/2026-12-01-minimal-nang-cao/khoi-phuc-reel/**
qc=python3 -c "import subprocess,os;b='work/2026-12-01-minimal-nang-cao/reels/';ids=['DecF6dTMe5S','DfFVwjtsr7v','yt_5QZqWIEgVVA'];[print(i,subprocess.run(['ffprobe','-v','error','-show_entries','stream=width,height','-of','csv=p=0',b+i+'.mp4'],capture_output=True,text=True).stdout.split()[0]) for i in ids];assert all(os.path.getsize(b+i+'.mp4')>1000000 for i in ids)"
qc=test -s work/2026-12-01-minimal-nang-cao/khoi-phuc-reel/NGUON.md
-->

Hồ sơ việc: `work/2026-12-01-minimal-nang-cao/JOB.md`. Ba reel `reels/DecF6dTMe5S.mp4`, `reels/DfFVwjtsr7v.mp4`, `reels/yt_5QZqWIEgVVA.mp4` đã bị dọn khỏi máy ngày 14/12 (chỉ còn `reels/*.info.json`). Phiếu trước (`brooks-thu-*`) đã trích lại reel `DfXtF3AlbTc` từ **backup Drive (part-aae)** vào /tmp; làm đúng cách đó. Cần để chạy thử hướng dẫn 3.4.

## Việc
1. Tìm backup chứa `work/2026-12-01-minimal-nang-cao/reels/` trong `~/Library/CloudStorage/GoogleDrive-long.luongthanhvan@gmail.com/My Drive/` (thử `SoKinL-archive/footage`, `SoKinL-archive/heavy`, `SoKinL-backup`; các file chia phần `part-aaX`). Mở danh sách (`tar -tf` hoặc `cat part-* | tar -tf -`) và tìm 3 tên trên. Không giải nén cả backup, chỉ trích đúng 3 file (`tar -xf ... <đường trong tar>` vào `work/2026-12-01-minimal-nang-cao/khoi-phuc-reel/tmp/` rồi chép sang `reels/`).
2. Chép 3 file về `reels/<id>.mp4` đúng tên. Kiểm bằng `ffprobe` (dọc 9:16, độ dài > 5 s).
3. Ghi `khoi-phuc-reel/NGUON.md`: file backup nào, đường trong tar, sha256 3 file.
4. Chỉ ghi trong write_scope; không giải nén ra ngoài; không xoá gì; dọn `khoi-phuc-reel/tmp` sau khi chép xong. Ổ còn 35 GB; dừng nếu trống < 10 GB.

## Lệch spec
Ghi vào RESULT nếu không tìm thấy một reel (đừng bịa file khác thay thế) và đã thử những backup nào.

## RESULT.md (≤ 25 dòng)
status · backup dùng · 3 file (kích thước, ffprobe) · kết quả qc.
