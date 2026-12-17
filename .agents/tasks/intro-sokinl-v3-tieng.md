# Task: Thay tiếng intro SoKinL v3 (tiếng vào sớm ~0,5 s theo anh Long)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=chi-huy
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-17T16:40+07:00
map_note=khong-doi: chỉ thay tiếng 2 file tài nguyên
muc_tieu_cha=M1208-TAP1
write_scope=assets/reusable/intro-sokinl/**
write_scope=.agents/runs/intro-sokinl-v3-tieng/**
qc=python3 "$PWD/work/2026-12-17-intro-sokinl/v3-flow/kiem.py" "$PWD/assets/reusable/intro-sokinl/intro-sokinl-3s.mp4" 3
qc=python3 "$PWD/work/2026-12-17-intro-sokinl/v3-flow/kiem.py" "$PWD/assets/reusable/intro-sokinl/intro-sokinl-1.5s.mp4" 1.5
qc=F="$PWD/assets/reusable/intro-sokinl/intro-sokinl-3s.mp4"; ffmpeg -nostats -i "$F" -af "atrim=0.5:0.7,volumedetect" -f null - 2>&1 | python3 -c "import sys,re;m=float(re.search(r'mean_volume: (-?[0-9.]+)',sys.stdin.read()).group(1));print(m);sys.exit(0 if m>-42 else 1)"
-->

## Mục tiêu
Anh Long duyệt hình bản 3 s, muốn tiếng vào sớm (~0,5 s, lúc thẻ bắt đầu chạy). Chỉ huy đã sửa `work/2026-12-17-intro-sokinl/v3-flow/tieng.py`. Thay tiếng trong 2 file, GIỮ NGUYÊN hình (copy luồng video, không mã hoá lại). Không sửa `tieng.py`.

## Việc phải làm
1. Lưu bản cũ: copy 2 file thành `intro-sokinl-3s.v1-tieng-muon.mp4`, `intro-sokinl-1.5s.v1-tieng-muon.mp4` trong cùng thư mục.
2. Với mỗi bản B ∈ {3, 1.5}: `python3 work/2026-12-17-intro-sokinl/v3-flow/tieng.py B /tmp/tieng-B.wav` rồi
   `ffmpeg -y -i <bản cũ .v1-tieng-muon.mp4> -i /tmp/tieng-B.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart assets/reusable/intro-sokinl/intro-sokinl-Bs.mp4`
3. Chạy 3 lệnh qc=, dán kết quả vào RESULT.md.

## Dừng khi
Lệnh lỗi 2 lần → dừng, ghi lỗi nguyên văn.

## Acceptance (đo được)
- [ ] 3 qc= xanh (thời lượng giữ 3,000/1,500 s; tiếng đoạn 0,5–0,7 s > −42 dB)
- [ ] 2 bản cũ .v1-tieng-muon.mp4 còn
