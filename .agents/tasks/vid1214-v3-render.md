# Task: vid1214 v3 render 29 cảnh + 4 khoảng nghỉ HyperFrames, ghép, chuẩn hoá tiếng −14 LUFS, trộn SFX

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=150
risk=R1
approved_by=chi-huy
resource=heavy
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-17T12:10+07:00
map_note=khong-doi: chỉ render 1 video, không đổi hệ thống
muc_tieu_cha=M1208-TAP1
write_scope=work/2026-12-14-vid-kiem-tien/render/v3/**
write_scope=work/2026-12-14-vid-kiem-tien/render/vid1214.v3-kem*
write_scope=work/2026-12-14-vid-kiem-tien/qc/d5v3/**
write_scope=.agents/runs/vid1214-v3-render/**
qc=R="$PWD/work/2026-12-14-vid-kiem-tien/render/v3"; test $(ls "$R"/s??.mp4 | wc -l) -eq 29 && test $(ls "$R"/g?.mp4 | wc -l) -eq 4
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; python3 -c "import json,subprocess,sys;p=json.load(open('$J/work/p3/v3/plan.json'));bad=[x['id'] for x in p['sequence'] if int(subprocess.run(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=nb_read_frames','-of','csv=p=0','$J/render/v3/%s.mp4'%x['id']],capture_output=True,text=True).stdout.strip() or 0)!=x['dur']];print(bad);sys.exit(1 if bad else 0)"
qc=F="$PWD/work/2026-12-14-vid-kiem-tien/render/vid1214.v3-kem.mp4"; ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 "$F" | grep -q "^1080,1920,30/1" && ffprobe -v error -select_streams a:0 -show_entries stream=codec_name,sample_rate -of csv=p=0 "$F" | grep -q "^aac,48000"
qc=F="$PWD/work/2026-12-14-vid-kiem-tien/render/vid1214.v3-kem.mp4"; python3 -c "import subprocess,sys;d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','$F'],capture_output=True,text=True).stdout);print(d);sys.exit(0 if abs(d-110.667)<0.1 else 1)"
qc=F="$PWD/work/2026-12-14-vid-kiem-tien/render/vid1214.v3-kem.mp4"; python3 -c "import subprocess,re,sys;o=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i','$F','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;i=float(re.findall(r'I:\s+(-?[0-9.]+) LUFS',o)[-1]);print(i);sys.exit(0 if abs(i+14)<=1.0 else 1)"
qc=test -s "$PWD/work/2026-12-14-vid-kiem-tien/qc/d5v3/luoi-33.jpg" && test $(ls "$PWD"/work/2026-12-14-vid-kiem-tien/qc/d5v3/nghi-g?.jpg | wc -l) -eq 4
-->

## Mục tiêu
Mã v3 (Opus 17/12): theme bộ #20 kem/burgundy/vàng + sửa 6 lỗi GEM-45; g1 rút 60→36 khung nên tổng còn 3320 khung. Phiếu chép từ `vid1214-v2-render` (đã xanh 16/12), chỉ đổi đường dẫn + bước cắt SFX g1.
Render bản v3 (theme bộ #20 + sửa GEM-45) video Kin 14/12 từ mã HyperFrames Opus đã dựng (KHÔNG sửa HTML/CSS/py), ghép theo `plan.json` v3, chèn 4 khoảng nghỉ có SFX, chuẩn hoá giọng −14 LUFS. Chỉ cơ khí. J = `work/2026-12-14-vid-kiem-tien`.

## Input (chỉ đọc)
- `J/work/p3/v3/plan.json` → `sequence[]` 33 mục theo thứ tự xuất: `id` (s01…s29, g1…g4), `dir`, `dur` (khung, 30 fps), `out_from`, `src_from` (khung trên bản cắt, chỉ cảnh có lời), `audio` (`speech`/`silence`), với gN thêm `sfx`, `sfx_gain_db`, `a_png_from`, `b_png_from`. `total` = 3320 khung = 110,667 s.
- Thư mục cảnh `J/hf/v3/sNN`, `J/hf/v3/gN` (có symlink tuyệt đối tới asset; chép thư mục thì giữ symlink: `cp -R`/`rsync -a`).
- Tiếng: `J/work/preprocessed_9x16.mp4` (102,467 s). SFX: `J/work/p4/v2-sfx/*.wav` (48 kHz).

## Việc phải làm
0. `bash tools/core/render-lock.sh status` trống thì lấy khoá; có người giữ thì chờ. Ổ trống ≥ 4 GiB, thiếu thì dừng.
1. **Lượt 1, 29 cảnh sNN, tuần tự:** chép thư mục cảnh vào `.agents/runs/vid1214-v3-render/src/` rồi render từ bản chép (không ghi vào `J/hf/`), cùng cách lượt v1 (`vid1214-p3-render-hf` RESULT: binary hyperframes 0.10.46 đã cache, `--fps 30 --quality delivery --no-browser-gpu`, `HYPERFRAMES_CHROME_SANDBOX=0`). Ra `J/render/v3/sNN.mp4`. Lỗi: chạy lại tối đa 2 lần, vẫn lỗi thì ghi 20 dòng cuối log, không sửa mã.
2. **Chuẩn số khung:** mỗi clip đúng `dur` (lệch ±1 thì cắt/đệm khung cuối; lệch > 1 thì ghi bảng, dừng).
3. **Khung nối cho khoảng nghỉ:** với mỗi gN: `a.png` = khung CUỐI của `render/v3/<a_png_from>.mp4`, `b.png` = khung ĐẦU của `render/v3/<b_png_from>.mp4` (PNG 1080×1920), đặt vào bản chép thư mục gN trong `src/`. Render gN → `J/render/v3/gN.mp4`, chuẩn số khung như bước 2.
4. **Ghép hình:** nối 33 clip theo `sequence`, mã lại `libx264 -crf 16 -preset slow -pix_fmt yuv420p -r 30`, đúng 3320 khung.
5. **Tiếng giọng:** dựng track theo `sequence`: mục `speech` lấy tiếng `preprocessed_9x16.mp4` từ `src_from/30` dài `dur/30`; mục `silence` là im lặng đúng `dur/30`. (Các mục speech liền nhau là các khúc liên tục của bản cắt; cắt ở `src_from` của khúc đầu mỗi chuỗi, chèn im lặng ở gN và s29.) Chuẩn hoá **chỉ track giọng** bằng `loudnorm` 2 lượt về `I=-14:TP=-1.5:LRA=11:linear=true`, 48 kHz.
6. **SFX:** mỗi gN đặt file `sfx` tại `out_from/30` s (`adelay`); mục có `sfx_trim_s` (g1 = 1,2 s) thì cắt SFX `atrim=0:<sfx_trim_s>` + `afade=t=out:st=<sfx_trim_s−0,3>:d=0.3` trước khi đặt; cộng `sfx_gain_db` dB, trộn với giọng đã chuẩn (`amix=normalize=0`), không nén, không chuẩn hoá lại sau trộn. Kiểm đỉnh mẫu toàn bài ≤ −1 dBFS.
7. **Mux:** `J/render/vid1214.v3-kem.mp4` (`aac 192k`, 48 kHz, `-t 110.667`). Thêm bản nhẹ gửi Telegram `J/render/vid1214.v3-kem-720p.mp4` (scale 720:1280, crf 26, aac 128k, < 45 MB).
8. **Lưới soi:** `J/qc/d5v3/luoi-33.jpg`: khung giữa mỗi mục `sequence` (theo `out_from + dur/2` trên bản ghép), 11 cột × 3 hàng, ô 240×427, ghi `id` góc trên trái. `J/qc/d5v3/nghi-gN.jpg`: 6 khung ghép ngang của mỗi khoảng nghỉ (khung cuối mục trước, 0 %, 33 %, 66 %, 100 % của gN, khung đầu mục sau).
9. **Đo:** `ebur128` toàn bài (I, TP) và riêng các khúc 0–6,5 s, 60–62 s; ghi vào RESULT.

## Kết quả (RESULT.md ≤ 40 dòng)
Bảng clip lệch khung (nếu có), thời gian render, dung lượng, số đo tiếng, đường dẫn bản ghép, bản 720p, lưới. Không tự chấm đẹp; chỉ huy soi.

## Dừng khi
Đủ qc xanh; hoặc 1 cảnh lỗi 3 lần (render tiếp phần còn lại, báo); hoặc ổ < 4 GiB.
