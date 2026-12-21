# Task: render lại 2 hiệu ứng lô 7 đợt 2 bản v2 (sửa theo Gem 69) + lưới/dump

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
approved_at=2026-12-21T19:55+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: render hieu ung hoc, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-art-direction-hieu-ung/dot2/**
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2 && for p in shockwave.v2:105 glass-crack.v2:105; do n=${p%%:*}; d=${p##*:}; s=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,nb_frames -of csv=p=0 $n.mp4); test "$s" = "1080,1920,$d" || exit 1; done'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2 && r=0; for n in shockwave.v2 glass-crack.v2; do python3 ../checks/check_dong.py $n.mp4 || r=1; done; exit $r'
qc=bash -c 'cd work/2026-12-18-art-direction-hieu-ung/dot2 && for n in shockwave.v2 glass-crack.v2; do for x in a b; do f=luoi-$n-$x.jpg; test -s $f || exit 1; w=$(sips -g pixelWidth $f | awk "/pixelWidth/{print \$2}"); test "$w" -ge 1200 -a "$w" -le 2400 || exit 1; done; test -s dong-$n.txt || exit 1; done'
-->

## Mục tiêu
Việc học (`loai: hieu-ung`). Anh Long duyệt «Sửa theo Gem» (Gem 69) cho 2 hiệu ứng lô 7: người dựng (Opus) đã sửa `HuShockwavev3` (2 vòng sóng sống tới ~1,8–2,0 s, nhãn trên ô kem) và `HuGlassCrackv3` (nét nứt dày hơn, pha kính rơi rõ, nhãn to hơn trên ô kem), đã soát ảnh tĩnh; `check_he_thong.sh` PASS 55 file. DSH chỉ render và trích lưới, **không sửa mã**. Bản v1 giữ nguyên.

## Việc phải làm
1. Như phiếu `dot2-render-l3-1912` mục 1 (khoá render, scope-claim `dot2`, tuần tự, **chạy trực tiếp từng lệnh, không chạy nền rồi chờ**).
2. Trong `work/2026-12-18-bylucus-kit/remotion/`, mỗi cặp chạy
   `npx remotion render src/index.ts <id> ../../2026-12-18-art-direction-hieu-ung/dot2/<file> --codec=h264 --crf=16`
   - tap50-shockwave-v3 → shockwave.v2.mp4
   - tap50-glass-crack-v3 → glass-crack.v2.mp4
   Không ghi đè file đã có (shockwave.v1.mp4, glass-crack.v1.mp4 giữ nguyên). Lỗi: chạy lại 1 lần thêm `--timeout=120000 --concurrency=2`; vẫn lỗi thì ghi 30 dòng lỗi cuối và làm tiếp.
3. Lưới + dump cho từng file trên, y hệt phiếu `dot2-render-l3-1912` mục 3–4 (lưới 10 khung/giây `luoi-<tên>-a.jpg` 0 → 2,4 s, `luoi-<tên>-b.jpg` 2,5 s → hết; `check_dong.py --dump > dong-<tên>.txt`).
4. Không sửa mã, không ghi ngoài `write_scope`, không xoá gì.

## Acceptance
- [ ] Mọi `qc=` xanh (check_dong đỏ: ghi các dòng ĐỨNG IM theo từng file, status=failed là được, không sửa).
- [ ] RESULT.md ≤ 30 dòng.
