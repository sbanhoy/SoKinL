# Task: Kin2 v5 — render bản B-roll đỏ thống nhất + lưới soi

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=anh-long-0712
resource=render
depends_on=
subagents=no
constitution=
approved_at=2026-12-07T16:30+07:00
map_note=khong-doi: chỉ chạy script render có sẵn
muc_tieu_cha=M-NEN
write_scope=work/2026-12-06-kin-tap2-dung/work/p4/**
write_scope=agentvid-kits-2026-10/.claims/render/**
qc=P="$PWD/work/2026-12-06-kin-tap2-dung/work/p4"; test -s "$P/kin2.v5-dothongnhat.mp4" && test -s "$P/kin2.v5-dothongnhat.xem720.mp4" && test -s "$P/luoi-v5.jpg" && test -s "$P/kin2.v4-denthan-do.mp4" && test -s "$P/kin2.v3-nhac.mp4"
qc=P="$PWD/work/2026-12-06-kin-tap2-dung/work/p4"; python3 -c "import subprocess as s,sys;o=s.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,r_frame_rate:format=duration','-of','default=nw=1','$P/kin2.v5-dothongnhat.mp4']).decode();print(o);d=float(o.split('duration=')[1].split()[0]);sys.exit(0 if 'width=1080' in o and 'height=1920' in o and '30/1' in o and abs(d-204.77)<0.3 else 1)"
qc=P="$PWD/work/2026-12-06-kin-tap2-dung/work/p4"; a=$(ffmpeg -v error -i "$P/kin2.v5-dothongnhat.mp4" -map 0:a -c copy -f md5 -); b=$(ffmpeg -v error -i "$P/kin2.v3-nhac.mp4" -map 0:a -c copy -f md5 -); echo "$a $b"; test "$a" = "$b"
qc=K="$PWD/work/2026-12-06-kin-tap2-dung/remotion/src/kin2/kc/prims.tsx"; grep -q "GOLD: '#EF233C'" "$K" && grep -q "BG0: '#111217'" "$K"
-->

`P` = `work/2026-12-06-kin-tap2-dung/work/p4`. Việc CƠ KHÍ: chạy script có sẵn, xuất lưới. KHÔNG sửa bất kỳ file `.tsx`, `.json`, `.sh` nào; KHÔNG chọn màu, KHÔNG sửa hình.

## Mục tiêu
Có `P/kin2.v5-dothongnhat.mp4` (+ `.xem720.mp4`) dựng từ mã hiện tại và lưới soi `P/luoi-v5.jpg`; bản v3, v4 giữ nguyên.

## Input
- `P/render-v5.sh` (Opus viết sẵn: chờ khoá render → Remotion `Kin2` → ghép tiếng nguyên từ `kin2.v3-nhac.mp4` → bản 720p → in thời lượng + LUFS).

## Việc phải làm
1. Chạy `bash work/2026-12-06-kin-tap2-dung/work/p4/render-v5.sh 2>&1 | tee /tmp/kin2-v5.log`. Không chạy song song render khác.
2. Lấy 8 khung từ `P/kin2.v5-dothongnhat.mp4` tại các giây 2, 8.1, 21, 61, 67.8, 100, 135.2, 190 (ffmpeg `-ss t -frames:v 1 -vf scale=360:-1`, KHÔNG dùng drawtext), ghép 4×2 (`hstack=4` hai hàng rồi `vstack`) thành `P/luoi-v5.jpg`.
3. Chạy lại mọi `qc=` ở trên, ghi kết quả.
4. Ghi `.agents/runs/<id>/RESULT.md` ≤ 40 dòng: đường dẫn file, thời lượng, LUFS (từ log), kết quả từng qc.

## Acceptance (đo được)
- [ ] 4 `qc=` đều exit 0.
- [ ] `P/kin2.v4-denthan-do.mp4`, `P/kin2.v3-nhac.mp4` còn nguyên (không ghi đè).
- [ ] Không đụng file ngoài `write_scope`.

## Điều kiện dừng
- Script lỗi 2 lần → dừng, `status=blocked`, dán 20 dòng cuối log. Không tự sửa mã nguồn.
