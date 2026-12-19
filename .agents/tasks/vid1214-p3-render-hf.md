# Task: vid1214 P3 render 54 cảnh HyperFrames + ghép bản v1 (video Kin 14/12)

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
approved_at=2026-12-16T18:00+07:00
map_note=khong-doi: chỉ render 1 video, không đổi hệ thống
muc_tieu_cha=M1208-TAP1
write_scope=work/2026-12-14-vid-kiem-tien/render/**
write_scope=work/2026-12-14-vid-kiem-tien/qc/d5/**
write_scope=.agents/runs/vid1214-p3-render-hf/**
qc=R="$PWD/work/2026-12-14-vid-kiem-tien/render"; test $(ls "$R"/hf/c??.mp4 | wc -l) -eq 54
qc=J="$PWD/work/2026-12-14-vid-kiem-tien"; python3 -c "import json,subprocess,sys;p=json.load(open('$J/work/p3/plan.json'));bad=[s['row'] for s in p['scenes'] if abs(int(subprocess.run(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=nb_read_frames','-of','csv=p=0','$J/render/hf/c%s.mp4'%s['row']],capture_output=True,text=True).stdout.strip() or 0)-s['dur'])>1];print(bad);sys.exit(1 if bad else 0)"
qc=F="$PWD/work/2026-12-14-vid-kiem-tien/render/vid1214.v1-hf.mp4"; ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 "$F" | grep -q "^1080,1920,30/1" && ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 "$F" | grep -q aac
qc=F="$PWD/work/2026-12-14-vid-kiem-tien/render/vid1214.v1-hf.mp4"; python3 -c "import subprocess,sys;d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','$F'],capture_output=True,text=True).stdout);print(d);sys.exit(0 if abs(d-104.967)<0.1 else 1)"
qc=test -s "$PWD/work/2026-12-14-vid-kiem-tien/qc/d5/luoi-54.jpg"
-->

## Mục tiêu
Render 54 cảnh đã dựng sẵn bằng HyperFrames (mã của Opus, KHÔNG sửa) thành clip, ghép theo thứ tự `plan.json` với tiếng A-roll, ra bản v1 cho anh soi ở D5. Chỉ cơ khí: render, ghép, mux, xuất lưới. Không thiết kế, không sửa HTML/CSS/py.

J = `work/2026-12-14-vid-kiem-tien`.

## Input (chỉ đọc)
- Danh sách cảnh: `J/work/p3/plan.json` → `scenes[]` theo thứ tự; mỗi cảnh có `row` (2 chữ số), `dur` (số khung, 30 fps). Tổng `total` = 3149 khung = 104,967 s.
- Thư mục HyperFrames mỗi cảnh: đúng MỘT trong `J/hf/d4/s<row>`, `J/hf/fs/s<row>`, `J/hf/m1/s<row>` có `index.html` (54/54 đã kiểm). Không chạy lại `d4.py`/`build.py`/`ui.py`/`tin.py`/`media.py`.
- Tiếng: `J/work/preprocessed_9x16.mp4` (102,467 s, bản cắt v18 anh duyệt). 2,5 s cuối (thẻ kết, cảnh 54) không có lời: đệm im lặng.

## Việc phải làm
0. Trước khi render: `bash tools/core/render-lock.sh status` trống thì lấy khoá theo cách dùng của script; có người giữ thì chờ, không chạy song song. Ổ trống ≥ 4 GiB (`df -g`), thiếu thì dừng, báo.
1. **Render từng cảnh, tuần tự:** `npx --no-install hyperframes render <thư mục cảnh> -o J/render/hf/c<row>.mp4 --fps 30 --quality delivery`. Log từng cảnh vào `.agents/runs/vid1214-p3-render-hf/logs/`. Cảnh lỗi: chạy lại tối đa 2 lần; vẫn lỗi thì ghi rõ cảnh + 20 dòng cuối log vào RESULT, không đoán sửa mã.
2. **Kiểm khung:** mỗi clip 1080×1920, số khung = `dur` ± 1 (`ffprobe -count_frames`). Lệch thì ghi bảng, KHÔNG kéo giãn/cắt bừa; lệch ≤ 1 khung thì khi ghép cắt/đệm khung cuối cho đúng `dur`.
3. **Ghép:** nối 54 clip theo thứ tự plan (filter concat hoặc concat demuxer, mã lại `libx264 -crf 16 -preset slow -pix_fmt yuv420p -r 30`), tổng đúng 3149 khung. Mux tiếng từ `preprocessed_9x16.mp4` (`-map 1:a`, `aac 192k`), đệm im lặng tới 104,967 s (`apad` + `-t 104.967`). Ra `J/render/vid1214.v1-hf.mp4`. Không đổi âm lượng.
4. **Lưới soi:** 54 khung, mỗi cảnh lấy khung giữa (`from + dur/2`) từ bản ghép, lưới 9 cột × 6 hàng, mỗi ô 240×427, ghi số cảnh góc trên trái → `J/qc/d5/luoi-54.jpg`. Thêm `J/qc/d5/noi-<row>.jpg` cho 6 nhát cắt A-roll ↔ cảnh toàn màn hình (cảnh 06→07, 13→14, 21→22, 42→43, 44→45, 49→50): 3 khung (cuối cảnh trước, đầu cảnh sau, +3 khung) ghép ngang.
5. **Nghe nhanh tiếng đã mux:** so `ffmpeg -af ebur128` của bản ghép và `preprocessed_9x16.mp4` trên 0–102,4 s: Integrated lệch ≤ 0,3 LU. Ghi số.

## Kết quả (RESULT.md ≤ 40 dòng)
Bảng cảnh lỗi/lệch khung (nếu có), thời gian render tổng, dung lượng, số LUFS 2 bản, đường dẫn bản ghép + lưới. Không tự chấm đẹp; chỉ huy soi.

## Dừng khi
Đủ qc xanh; hoặc 1 cảnh lỗi 3 lần (vẫn render các cảnh còn lại, báo); hoặc ổ < 4 GiB.
