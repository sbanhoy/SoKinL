# Task: vid1214 P3 thu asset phần A (tách nền, Pexels, tái dùng, chữ thật)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=90
risk=R1
approved_by=chi-huy
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-16T16:20+07:00
map_note=khong-doi: chỉ thu asset cho 1 video, không đổi hệ thống
muc_tieu_cha=M1208-TAP1
write_scope=work/2026-12-14-vid-kiem-tien/assets/**
write_scope=.agents/runs/vid1214-p3-asset-a/**
qc=A="$PWD/work/2026-12-14-vid-kiem-tien/assets"; for s in 07 14 17 34 38 50; do test -s "$A/tachnen/c$s.webm" && test -s "$A/tachnen/c$s.soi.jpg" || { echo "thieu tachnen c$s"; exit 1; }; done
qc=A="$PWD/work/2026-12-14-vid-kiem-tien/assets"; for s in 07 14 17 34 38 50; do ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height -of csv=p=0 "$A/tachnen/c$s.webm" | grep -q "^vp9,1080,1920" || { echo "sai dinh dang c$s"; exit 1; }; done
qc=A="$PWD/work/2026-12-14-vid-kiem-tien/assets"; n=$(ls "$A"/pexels/c33-*.mp4 2>/dev/null | wc -l); m=$(ls "$A"/pexels/c37-*.mp4 2>/dev/null | wc -l); test $n -ge 2 && test $m -ge 2 && grep -q "pexels.com/video/" "$A/SOURCES.md"
qc=A="$PWD/work/2026-12-14-vid-kiem-tien/assets"; for f in "$A"/pexels/*.mp4; do h=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$f" | tr , '\n' | sort -n | head -1); test "$h" -ge 1080 || { echo "duoi 1080p $f"; exit 1; }; done
qc=A="$PWD/work/2026-12-14-vid-kiem-tien/assets"; test -s "$A/taidung/veo-hero.mp4" && test $(ls "$A"/taidung/banana-*.png "$A"/taidung/banana-*.jpg 2>/dev/null | wc -l) -ge 4 && test -s "$A/kin2/luoi.jpg"
qc=A="$PWD/work/2026-12-14-vid-kiem-tien/assets"; for f in git-status.txt log-v18.txt phieu-v18.md cay-repo.txt; do test -s "$A/chu/$f" || { echo "thieu $f"; exit 1; }; done; ! grep -rEn '[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z.]{2,}|(\+84|\b0)[1-9][0-9]{8}\b|cost_usd|\$ ?[0-9]+[.,][0-9]|sk-[A-Za-z0-9]{8}|credit[s]?[ :=]+[0-9]' "$A/chu/"
-->

## Mục tiêu
Gom asset máy làm được cho P3 video Kin 14/12 (đăng công khai) vào `J/assets/` (J = `work/2026-12-14-vid-kiem-tien`). Chỉ cơ khí: tách nền, tải, chép, trích, xuất chữ thật. Không thiết kế, không dựng cảnh.

## Input
- A-roll đã cắt: `J/work/preprocessed_9x16.mp4` (1080×1920, 30 fps, 102,47 s). Mốc cảnh tính trên file này.
- Bảng cảnh: `J/work/planning_document.md` (chỉ đọc).
- Máy KHÔNG có quyền chụp màn hình (`screencapture` báo «could not create image from display"): không chụp app, không thử cấp quyền, không mở GUI.

## Việc phải làm
1. **Tách nền A-roll (RobustVideoMatting ONNX):** `source ~/mth-env/env.sh` (có onnxruntime + cv2). Tải `https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx` vào `.agents/runs/vid1214-p3-asset-a/`. Cách gọi mẫu: `skills/dance-lyric-fx-9x16/scripts/lite.py` (chỉ đọc, chép hàm sang thư mục run). Chạy theo khúc, nới 0,3 s mỗi bên, cho 6 cảnh (giây trên A-roll): c07 12,93–14,87 · c14 27,40–29,13 · c17 33,47–35,47 · c34 69,00–70,87 · c38 75,50–76,93 · c50 96,10–97,47. Giữ trạng thái hồi quy (rec) liên tục trong khúc; downsample_ratio 0,25. Xuất `J/assets/tachnen/cNN.webm` VP9 có alpha (`-c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 24`, 1080×1920, 30 fps, không tiếng) + `cNN.soi.jpg` = 3 khung (đầu, giữa, cuối) đặt trên nền xanh `#0A58FA` ghép ngang.
2. **Pexels (giấy phép Pexels):** mỗi cảnh tải 2–3 ứng viên ≥ 1080p, không watermark, không chữ/logo rõ:
   - c33 «nội dung thời sự»: máy in báo đang chạy (giấy báo chạy qua trục), tìm `https://www.pexels.com/search/videos/printing%20press/` và `newspaper printing`.
   - c37 «tin tức»: bàn tay lướt tin trên điện thoại, không thấy mặt, tìm `scrolling news phone`.
   Cách tải: `curl -L -A "Mozilla/5.0" https://www.pexels.com/download/video/<id>/`; bị chặn thì `node tools/browse.mjs` mở trang lấy link `videos.pexels.com` ≥ 1080p. Chuyển `libx264 -crf 18 -an`, giữ hướng gốc, tên `J/assets/pexels/c33-<id>.mp4`, `c37-<id>.mp4`; mỗi file 1 ảnh `…soi.jpg` 3 khung. Ghi `J/assets/SOURCES.md`: cảnh, id, tiêu đề, link trang, tác giả, «Pexels License».
3. **Tái dùng (chép, không sửa):**
   - `work/2026-12-07-kin-tap1-broll-flow/clip/hero.v2-1080p.mp4` → `J/assets/taidung/veo-hero.mp4`.
   - Ảnh Nano Banana thật: `work/2026-12-06-kin-tap2-dung/work/flow/still/{aotuong-a.png,aotuong-b.png,doi.jpg}`, `work/2026-12-07-kin-tap1-broll-flow/still/prompt_0_0.png` → `J/assets/taidung/banana-<tên gốc>`.
   - Ghi nguồn từng file vào `SOURCES.md` (mục «Tái dùng, nội dung AI của xưởng»).
4. **Kin 2 v7 hiệu ứng:** từ `work/2026-12-06-kin-tap2-dung/work/p4/kin2.v7-hieuung.hinh.mp4` làm `J/assets/kin2/luoi.jpg`: lưới khung mỗi 2 s, ghi mốc giây lên từng ô (chỉ để chỉ huy chọn đoạn, KHÔNG tự chọn, KHÔNG cắt).
5. **Chữ thật (để chỉ huy dựng giao diện):** ghi vào `J/assets/chu/`:
   - `git-status.txt` = `git status --short` của repo lúc chạy (tối đa 400 dòng đầu, dòng 1 ghi tổng số dòng).
   - `log-v18.txt` = 150 dòng cuối `.agents/runs/vid1214-p1-cat-v18/out.txt`.
   - `phieu-v18.md` = bản chép `.agents/tasks/vid1214-p1-cat-v18.md`.
   - `cay-repo.txt` = cây thư mục repo sâu 2 cấp (`find . -maxdepth 2 -type d`, bỏ `.git`, `node_modules`, `.claims`), sắp xếp.
   **Che trước khi ghi:** thay email, số điện thoại, số credit, chi phí ($, cost_usd), khoá/token bằng `█████`. Đường dẫn `/Users/<tên>` thay bằng `~`.
6. Ghi `.agents/runs/vid1214-p3-asset-a/RESULT.md` (≤ 40 dòng): bảng file đã tạo, thông số đo (ffprobe), id Pexels, chỗ đã che, việc không làm được + lý do.

## Acceptance (đo được)
- [ ] Mọi `qc=` xanh khi chạy lại độc lập.
- [ ] Tách nền: viền tóc/vai không lẹm vào nền trên 3 khung soi (tự soi `cNN.soi.jpg`, ghi nhận xét 1 dòng/cảnh).
- [ ] Không ghi ngoài `write_scope`; không đụng `J/work/`, thư mục skill.

## Điều kiện dừng
- Tải RVM hoặc Pexels lỗi 2 lần → ghi lý do vào RESULT, làm tiếp phần khác, không thay nguồn khác.
- Không tự chọn đoạn Kin 2, không chọn ảnh «đẹp nhất», không chụp app.
