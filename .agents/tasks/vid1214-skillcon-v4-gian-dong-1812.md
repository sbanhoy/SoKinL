# Task: render vid1214-skillcon v4 (giãn dòng ĐỘI/HÌNH)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=anh-long
approved_at=2026-12-18T16:50+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: chi render ban thu training, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-14-vid-kiem-tien/render/thu-skillcon/out/**
write_scope=.claims/render/**
qc=test -f "work/2026-12-14-vid-kiem-tien/render/thu-skillcon/out/vid1214-skillcon.v4-gian-dong.mp4"
qc=test -f "work/2026-12-14-vid-kiem-tien/render/thu-skillcon/out/vid1214-skillcon.v4-gian-dong-tieng.mp4"
qc=test -f "work/2026-12-14-vid-kiem-tien/render/thu-skillcon/out/luoi-v4.jpg"
qc=python3 -c "import subprocess,sys;d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','work/2026-12-14-vid-kiem-tien/render/thu-skillcon/out/vid1214-skillcon.v4-gian-dong-tieng.mp4']));sys.exit(0 if abs(d-16.9)<0.2 else 1)"
qc=bash -c "ffmpeg -hide_banner -i 'work/2026-12-14-vid-kiem-tien/render/thu-skillcon/out/vid1214-skillcon.v4-gian-dong-tieng.mp4' -af ebur128 -f null - 2>&1 | grep -E '^ +I:' | tail -1 | awk '{exit !(\$2>-15.5 && \$2<-12.5)}'"
-->

## Mục tiêu
Render lại bản thử vid1214-skillcon (16,9 s) sau khi Opus giãn dòng ĐỘI/HÌNH trong mã (v3 dấu nặng Ộ đè dấu huyền Ì), ra bản có tiếng −14 LUFS và lưới khung cho chỉ huy soi. Việc cơ khí: KHÔNG sửa mã, KHÔNG sửa font, KHÔNG đổi composition.

## Input
- Mã: `skills/minimal-talking-head/remotion` (composition `vid1214-skillcon`, file `src/thu/Vid1214SkillCon.tsx` đã đổi font, chỉ đọc).
- Public dir: `work/2026-12-14-vid-kiem-tien/render/thu-skillcon/public` (đã có `fonts/InstrumentSerifVN-Italic.ttf`).
- Bản mốc để so: `work/2026-12-14-vid-kiem-tien/render/thu-skillcon/out/vid1214-skillcon.v2-gian-tieng.mp4` (giữ nguyên, không ghi đè).

## Việc phải làm
1. `bash tools/core/render-lock.sh status`; có người render thì chờ, không chạy chồng.
2. Trong `skills/minimal-talking-head/remotion`: `npx remotion render src/index.ts vid1214-skillcon "$WS/work/2026-12-14-vid-kiem-tien/render/thu-skillcon/out/vid1214-skillcon.v4-gian-dong.mp4" --public-dir "$WS/work/2026-12-14-vid-kiem-tien/render/thu-skillcon/public" --codec h264 --crf 16` (đường dẫn có dấu cách: bọc nháy kép). Nếu entry không phải `src/index.ts` thì xem `package.json`/`remotion.config.ts` để lấy đúng entry, ghi vào RESULT.
3. Chuẩn tiếng: `ffmpeg -i v4-gian-dong.mp4 -c:v copy -af loudnorm=I=-14:TP=-1:LRA=11 -c:a aac -b:a 192k v4-gian-dong-tieng.mp4` (trong `work/2026-12-14-vid-kiem-tien/render/thu-skillcon/out`).
4. Lưới khung: 1 khung/giây, 6 cột, rộng 1800 px → `work/2026-12-14-vid-kiem-tien/render/thu-skillcon/out/luoi-v4.jpg`.
5. Dọn bundle `$TMPDIR/remotion-*` do chính lần render này tạo.
6. Ghi RESULT.md + RESULT.json: lệnh đã chạy, thời gian render, LUFS đo được, đường dẫn 3 file.

## Acceptance (đo được)
- [ ] 3 file ra tồn tại; thời lượng 16,9 ± 0,2 s; LUFS tích hợp trong [−15,5; −12,5].
- [ ] Không ghi file ngoài `work/2026-12-14-vid-kiem-tien/render/thu-skillcon/out/`; mọi `qc=` xanh.
- [ ] Không soi thẩm mỹ, không tự sửa: lỗi render → dừng, ghi log, status failed.
