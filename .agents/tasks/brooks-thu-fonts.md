# Task: PRO-07 Brooks v2, phần cơ khí 1: tải font ứng viên + bảng thử, a-roll xoá phụ đề kiểu mới, nghe K-LOI, tải b-roll ứng viên

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=75
risk=R1
approved_by=chi-huy (PHIEU-PRO-07 giao 14/12, R1, nội bộ không đăng)
approved_at=2026-12-14
resource=render
depends_on=
subagents=no
constitution=
map_note=khong-doi: chỉ dựng thử trong thư mục việc, không đổi hệ thống
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-12-brooks-thu/qc/font/ung-vien/**
write_scope=work/2026-12-12-brooks-thu/qc/font/goc-*.png
write_scope=work/2026-12-12-brooks-thu/qc/font/dau-viet.json
write_scope=work/2026-12-12-brooks-thu/qc/font/bang-thu.html
write_scope=work/2026-12-12-brooks-thu/qc/font/bang-thu.png
write_scope=work/2026-12-12-brooks-thu/qc/font/bang-thu.jpg
write_scope=work/2026-12-12-brooks-thu/public/aroll.v2.mp4
write_scope=work/2026-12-12-brooks-thu/dsh/**
write_scope=work/2026-12-12-brooks-thu/qc/xoa-phu-de.jpg
qc=python3 "$PWD/work/2026-12-12-brooks-thu/qc/check_v2_fonts.py"
-->

Pro (Opus) viết 14/12/2026. Mã, danh sách font, thiết kế bảng, bộ kiểm do Pro làm; DSH chỉ chạy. `J = work/2026-12-12-brooks-thu` (đường dẫn tuyệt đối: `$PWD/work/2026-12-12-brooks-thu`). Reel gốc của người khác: nội bộ, KHÔNG đăng, KHÔNG upload, KHÔNG gửi ai.
**CẤM sửa:** `J/ma/**`, `J/qc/*.py`, `J/qc/font/*.py`, `J/qc/font/fonts.json`, `J/remotion/**`, `J/public/aroll.mp4` và mọi file v1, `skills/**`, `work/2026-12-01-minimal-nang-cao/**` (chỉ đọc). Không hạ ngưỡng. Python có cv2/faster-whisper: `source ~/mth-env/env.sh && $MTH_PY …`.

## 1. Tải 13 font ứng viên (OFL) → `J/qc/font/ung-vien/<id>/`
- Danh sách: `J/qc/font/fonts.json` (`id`, `files`). Mỗi file: `curl -fL -o <đích> "https://raw.githubusercontent.com/google/fonts/main/ofl/<id>/<file mã hoá>"` (mã hoá `[`→`%5B`, `]`→`%5D`, `,`→`%2C`; tên file lưu giữ nguyên, có ngoặc). Kèm `OFL.txt` cùng thư mục repo (`.../ofl/<id>/OFL.txt`).
- Rồi: `cd J && python3 qc/font/kiem_dau_viet.py` (ghi `qc/font/dau-viet.json`).

## 2. Cắt 4 ô gốc 900x400 → `J/qc/font/goc-<từ>.png`
`ffmpeg -v error -ss <t> -i work/2026-12-01-minimal-nang-cao/reels/DfXtF3AlbTc.mp4 -frames:v 1 -vf "scale=1080:1920:flags=lanczos,crop=900:400:<x>:<y>" -y <đích>`
divorced t=1.0 x=90 y=1000 · hatred t=5.5 x=60 y=830 · painful t=12.6 x=90 y=860 · rejected t=22.4 x=90 y=740.

## 3. Bảng thử → `J/qc/font/bang-thu.jpg`
`cd J && python3 qc/font/bang_thu.py`; mở server gốc J: `python3 -m http.server 8765 --bind 127.0.0.1` (nền, nhớ PID, tắt sau); chụp `node "$PWD/tools/browse.mjs" http://127.0.0.1:8765/qc/font/bang-thu.html J/qc/font/bang-thu.png --w 3000 --h 3620 --wait 5000 --full` (chạy từ $WS); đổi sang `bang-thu.jpg` chất lượng 88 (PIL). Tự mở ảnh kiểm: hàng gốc có 4 ảnh, các hàng chữ không phải Times/Courier toàn bộ (font nạp được). Font không nạp → ghi tên vào RESULT, không tự đổi font.

## 4. A-roll xoá phụ đề kiểu mới → `J/public/aroll.v2.mp4`
- Một việc nặng mỗi lúc: `bash tools/core/render-lock.sh status` trống và không có `/tmp/mth-render.lock`; có thì chờ.
- `cd J && source ~/mth-env/env.sh && $MTH_PY ma/sach_phu_de.py > dsh/sach_phu_de.log 2>&1` (ghi `dsh/sach_phu_de.json`). Rồi đo: `$MTH_PY ma/do_vet_xoa.py > dsh/vet_xoa.log 2>&1` (ghi `dsh/vet_xoa.json`, `qc/xoa-phu-de.jpg`). TRƯỢT ngưỡng thì ghi số, KHÔNG sửa mã/ngưỡng.

## 5. K-LOI → `J/dsh/k_loi.json`
`cd J && $MTH_PY ma/nghe_k_loi.py > dsh/k_loi.log 2>&1` (tự tải mô hình tiny/medium nếu thiếu). Chép vào RESULT dòng nguyên văn từng mô hình từ 31,5 s kèm p từng từ.

## 6. Tải 5 b-roll ứng viên → `J/dsh/broll-v2/<id>.mp4`
- Pexels: 8724215 (a-woman-rolling-her-eyes), 6977189 (close-up-of-a-woman-rolling-her-eye), 8135467 (married-couple-arguing), 7640672 (man-and-woman-having-an-argument), 4110664 (couple-having-an-argument). Trang: `https://www.pexels.com/video/<slug>-<id>/`.
- Tải như phiếu `brooks-thu-p1` (`curl -L -A "Mozilla/5.0" https://www.pexels.com/download/video/<id>/`; chặn thì `tools/browse.mjs` lấy link `videos.pexels.com` ≥ 1080p). Chuyển `libx264 -crf 18 -an`; ngang thì `scale=-2:1920`, dọc thì `scale=1080:-2`.
- Mỗi clip 3 khung (1 s, giữa, cuối−0,5 s) rộng 540 → `J/dsh/broll-v2/xem/<id>_{1s,giua,cuoi}.jpg`.
- `J/dsh/broll-v2/NGUON.md`: mỗi clip 1 dòng `file · URL trang · Pexels License · tác giả (đọc trên trang) · độ phân giải gốc · dài · ngày tải`.

## Xong
Chạy `qc=`; `RESULT.md` ≤ 40 dòng: số F1–F8, font nạp lỗi (nếu có), số vết xoá v1/v2, K-LOI nguyên văn, clip tải được/không. Không tự nhận xét thẩm mỹ (Pro soi).
**Dừng:** ổ trống < 4 GiB; một font/clip bị chặn sau 2 cách (ghi lại, làm tiếp phần khác); `sach_phu_de.py` lỗi 2 lần (ghi 30 dòng cuối log); không sửa mã của Pro.
