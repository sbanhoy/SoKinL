# Task: PRO-06 dựng thử Brooks, phần cơ khí: cắt a-roll + xoá phụ đề in sẵn, tải 3 tài sản, render v1, khung soi + lưới so, nghe lại

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=chi-huy (PHIEU-PRO-06 giao 12/12, R1, nội bộ không đăng)
approved_at=2026-12-12
resource=render
depends_on=
subagents=no
constitution=
map_note=khong-doi: chỉ dựng thử trong thư mục việc, không đổi hệ thống
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-12-brooks-thu/public/**
write_scope=work/2026-12-12-brooks-thu/out/**
write_scope=work/2026-12-12-brooks-thu/dsh/**
write_scope=work/2026-12-12-brooks-thu/qc/khung/**
write_scope=work/2026-12-12-brooks-thu/qc/so-brooks.jpg
write_scope=work/2026-12-12-brooks-thu/qc/so-brooks.json
write_scope=work/2026-12-12-brooks-thu/qc/nghe_ban_thu.json
write_scope=work/2026-12-12-brooks-thu/SOURCES.md
qc=python3 "$PWD/work/2026-12-12-brooks-thu/qc/check_brooks_thu.py"
-->

Pro (Opus) viết 13/12/2026. Mã cảnh, bảng cảnh, bộ kiểm do Pro làm; DSH chỉ chạy cơ khí. `J = work/2026-12-12-brooks-thu`. Reel gốc là của người khác: chỉ dùng nội bộ, KHÔNG đăng, KHÔNG gửi ai, KHÔNG upload.
**CẤM sửa:** `J/remotion/**` (mã của Pro), `J/qc/check_brooks_thu.py`, `J/qc/nghe_en.py`, `skills/**`, `work/2026-12-01-minimal-nang-cao/**` (chỉ đọc). Không xoá file; bản cũ giữ bằng hậu tố.

## 1. Cắt a-roll + xoá phụ đề in sẵn → `J/public/aroll.mp4`
- Nguồn: `work/2026-12-01-minimal-nang-cao/reels/DfXtF3AlbTc.mp4` (1008x1792, 29,97 fps). Lấy 0,00–33,55 s (dừng sau «…roll my eyes.» 33,42 s, trước «No» 33,66 s).
- Reel có phụ đề trắng in sẵn ở a-roll. Đo dải chữ: trên khung gốc mỗi 0,25 s trong 5 cửa sổ a-roll **[0–3,10] [6,84–8,44] [16,28–17,52] [19,20–21,20] [26,40–31,60]**, tìm bbox điểm luma > 235 trong y 48–74 % chiều cao; hợp các bbox + đệm 14 px = dải. Ghi dải vào `J/dsh/delogo.json`.
- `delogo=x:y:w:h` chỉ bật trong 5 cửa sổ (`enable='between(t,0,3.1)+between(t,6.84,8.44)+…'`), rồi `scale=1080:1920:flags=lanczos,fps=30`; tiếng `loudnorm` 2 lượt I=−14, TP=−1,5; `libx264 -crf 14 -pix_fmt yuv420p`, `aac 192k 48 kHz`.
- Đo lại sau delogo trên **chính các khung đo** (≥ 40 khung): tỉ lệ điểm luma > 235 trong dải / diện tích dải → `delogo.json` mục `khung: [{t, ti_le_sang_sau}]`. Cần < 0,2 % mọi khung.

## 2. Tải 3 tài sản (license rõ) → `J/public/`
- `b1-couple.mp4` ← Pexels 5698823 «Sad Husband and Wife Sitting Apart after Argument» (https://www.pexels.com/video/sad-husband-and-wife-sitting-apart-after-argument-5698823/).
- `b2-alone.mp4` ← Pexels 8458662 «Man Afraid Of Being Alone» (https://www.pexels.com/video/man-afraid-of-being-alone-8458662/).
- Cách tải: `curl -L -A "Mozilla/5.0" https://www.pexels.com/download/video/<id>/`; bị chặn thì `node tools/browse.mjs` mở trang lấy link file `videos.pexels.com` bản ≥ 1080p. Chuyển `libx264 -crf 18 -an`, giữ hướng gốc. Mỗi clip chụp 3 khung (1 s, giữa, cuối) vào `J/dsh/broll-xem/` để Pro soi.
- `mri.jpg` ← `https://commons.wikimedia.org/wiki/Special:FilePath/MRI_Brain_T1_Sag_(4).jpg` (trang `File:MRI_Brain_T1_Sag_(4).jpg`, CC BY-SA 4.0).
- `J/SOURCES.md`: mỗi tài sản 1 dòng `file · URL · license · tác giả · ngày tải` (tác giả đọc trên trang). Ghi thêm dòng reel gốc «nội bộ, đối chứng, không đăng».

## 3. Render v1 → `J/out/brooks-thu.v1-thu.mp4`
- Một render mỗi lúc: `bash tools/core/render-lock.sh status` trống và không có `/tmp/mth-render.lock`; có thì chờ, không chồng.
- `cd "$PWD/work/2026-12-12-brooks-thu/remotion" && export PATH=/opt/homebrew/bin:$PATH && perl -e 'alarm 1500; exec @ARGV' npx remotion render src/index.ts BrooksThu ../out/brooks-thu.v1-thu.mp4 --codec=h264 --crf=18 --public-dir=../public < /dev/null > ../dsh/render.log 2>&1; echo "exit=$?" >> ../dsh/render.log` (`node_modules` là symlink sang skill, chỉ đọc).

## 4. Khung soi + lưới so + nghe lại
- `J/qc/khung/<sid>_<giây>.jpg` (rộng 540): mỗi cảnh trong `remotion/src/brooks/timeline.ts` (SCENES, 15 cảnh) lấy 3 khung: from+0,35 s, giữa, to−0,15 s.
- `J/qc/so-brooks.jpg`: 16 cặp, mỗi cặp **trái bản ta, phải reel gốc cùng giây**, nhãn giây; giây: 1.0 3.9 5.5 7.6 9.6 11.3 12.6 15.0 17.2 18.2 18.9 20.5 22.4 25.9 29.0 33.3. Ảnh cặp lưu `J/qc/khung/so_<giây>_{ta,goc}.jpg`; `J/qc/so-brooks.json` = `{"cap":[{"t":1.0,"ta":"qc/khung/so_1.0_ta.jpg","goc":"qc/khung/so_1.0_goc.jpg"},…]}`.
- Nghe lại: `source ~/mth-env/env.sh && $MTH_PY work/2026-12-12-brooks-thu/qc/nghe_en.py work/2026-12-12-brooks-thu/out/brooks-thu.v1-thu.mp4 work/2026-12-12-brooks-thu/qc/nghe_ban_thu.json`.
- **K-LOI** (ghi RESULT): whisper nghe 32,3–33,5 s là «oh, I didn't roll my eyes» hay «all I did was roll my eyes»? Chép nguyên văn + xác suất từng từ.

## Xong
Chạy `qc=`; RESULT.md ≤ 40 dòng: số đo từng K, dải delogo, link tải thật, giờ render, K-LOI. Không tự nhận xét thẩm mỹ (Pro soi).
**Dừng:** ổ trống < 4 GiB; tải bị chặn sau 2 cách; K3 trượt sau 1 lần nới đệm +10 px (ghi số đo, không tự hạ ngưỡng); render lỗi 2 lần (ghi 30 dòng cuối log).
