# Task: PRO-07 Brooks v2, phần cơ khí 2: đưa font + b-roll đã chọn vào public, render v2, khung soi, lưới so 16 cặp, nghe lại

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=75
risk=R1
approved_by=chi-huy (PHIEU-PRO-07 giao 14/12, R1, nội bộ không đăng)
approved_at=2026-12-14
resource=render
depends_on=brooks-thu-fonts
subagents=no
constitution=
map_note=khong-doi: chỉ dựng thử trong thư mục việc, không đổi hệ thống
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-12-brooks-thu/public/aroll.v2b.mp4
write_scope=work/2026-12-12-brooks-thu/qc/xoa-phu-de.v2b.jpg
write_scope=work/2026-12-12-brooks-thu/public/b3-eyeroll.mp4
write_scope=work/2026-12-12-brooks-thu/public/b4-hatred.mp4
write_scope=work/2026-12-12-brooks-thu/SOURCES.md
write_scope=work/2026-12-12-brooks-thu/out/brooks-thu.v2-font.mp4
write_scope=work/2026-12-12-brooks-thu/dsh/**
write_scope=work/2026-12-12-brooks-thu/qc/khung-v2/**
write_scope=work/2026-12-12-brooks-thu/qc/so-brooks.v2.jpg
write_scope=work/2026-12-12-brooks-thu/qc/so-brooks.v2.json
write_scope=work/2026-12-12-brooks-thu/qc/nghe_ban_thu.v2.json
qc=python3 "$PWD/work/2026-12-12-brooks-thu/qc/check_brooks_v2.py"
-->

Pro (Opus) viết 15/12/2026. Chọn font, chọn clip, mã cảnh, bộ kiểm do Pro làm; DSH chỉ chạy. `J = $PWD/work/2026-12-12-brooks-thu`. Reel gốc của người khác: nội bộ, KHÔNG đăng/upload/gửi ai.
**CẤM sửa:** `J/remotion/**`, `J/ma/**`, `J/qc/*.py`, `J/qc/font/**`, `J/public/aroll.mp4`, `J/public/aroll.v2.mp4`, mọi file v1 (`out/brooks-thu.v1-thu.mp4`, `qc/so-brooks.*`, `qc/khung/`), `skills/**`, `work/2026-12-01-minimal-nang-cao/**`. Không xoá file. Không hạ ngưỡng.

## 0. Reel gốc (đã bị dọn khỏi `work/2026-12-01-minimal-nang-cao/reels/` ngày 14/12)
`mkdir -p J/dsh/reel-goc && cp /tmp/reel-restore/DfXtF3AlbTc.mp4 J/dsh/reel-goc/` (mất thì trích lại từ tar Drive như phiếu `brooks-thu-fonts` mục Lệch spec 1; đúng 9.907.496 B). Mọi lệnh dùng reel: `export REEL="$PWD/work/2026-12-12-brooks-thu/dsh/reel-goc/DfXtF3AlbTc.mp4"` (mã của Pro đọc biến REEL). Chạy thẳng trong J, không cần workdir tạm.

## 1. A-roll xoá phụ đề bản v2b → `J/public/aroll.v2b.mp4`
- Font đã chọn Pro đã chép vào `J/public/fonts/` (Noto Serif Display + Inter, kèm OFL): KHÔNG làm gì với font.
- Một việc nặng mỗi lúc (`render-lock` trống). `cd J && source ~/mth-env/env.sh && $MTH_PY ma/sach_phu_de.py > dsh/sach_phu_de.v2b.log 2>&1`, rồi `$MTH_PY ma/do_vet_xoa.py v2b > dsh/vet_xoa.v2b.log 2>&1` (ghi `dsh/vet_xoa.v2b.json`, `qc/xoa-phu-de.v2b.jpg`). Lỗi/TRƯỢT: ghi số, không sửa mã, vẫn làm tiếp bước 2–4.

## 2. B-roll đã chọn → `J/public/`
- `cp J/dsh/broll-v2/8724215.mp4 J/public/b3-eyeroll.mp4` và `cp J/dsh/broll-v2/7640672.mp4 J/public/b4-hatred.mp4`.
- Thêm vào `J/SOURCES.md` mỗi clip 1 dòng (chép từ `J/dsh/broll-v2/NGUON.md`, đổi tên file): `public/<tên> · URL trang pexels.com/video/… · Pexels License (free, không cần ghi công) · tác giả · 2026-12-15`.

## 3. Render v2 → `J/out/brooks-thu.v2-font.mp4` (không đè v1)
- Một render mỗi lúc: `bash tools/core/render-lock.sh status` trống và không có `/tmp/mth-render.lock`; có thì chờ, không chồng.
- `cd "$PWD/work/2026-12-12-brooks-thu/remotion" && export PATH=/opt/homebrew/bin:$PATH && perl -e 'alarm 1500; exec @ARGV' npx remotion render src/index.ts BrooksThu ../out/brooks-thu.v2-font.mp4 --codec=h264 --crf=18 --public-dir=../public < /dev/null > ../dsh/render-v2.log 2>&1; echo "exit=$?" >> ../dsh/render-v2.log`

## 4. Khung soi + lưới so + nghe lại
- `J/qc/khung-v2/<sid>_<giây>.jpg` (rộng 540): mỗi cảnh trong `remotion/src/brooks/timeline.ts` (SCENES, 15 cảnh) 3 khung: from+0,35 s, giữa, to−0,15 s (cách làm như `J/dsh/tao_khung.py` của phiếu p1, đổi nguồn + thư mục ra).
- `J/qc/so-brooks.v2.jpg`: 16 cặp **trái v2, phải reel gốc (`$REEL`, scale 1080x1920) cùng giây**, nhãn giây, bố cục y như `qc/so-brooks.jpg`; giây: 1.0 3.9 5.5 7.6 9.6 11.3 12.6 15.0 17.2 18.2 18.9 20.5 22.4 25.9 29.0 33.3. Ảnh cặp `J/qc/khung-v2/so_<giây>_{ta,goc}.jpg`; `J/qc/so-brooks.v2.json` = `{"cap":[{"t":1.0,"ta":"qc/khung-v2/so_1.0_ta.jpg","goc":"qc/khung-v2/so_1.0_goc.jpg"},…]}`.
- Nghe: `cd "$PWD" && source ~/mth-env/env.sh && $MTH_PY work/2026-12-12-brooks-thu/qc/nghe_en.py work/2026-12-12-brooks-thu/out/brooks-thu.v2-font.mp4 work/2026-12-12-brooks-thu/qc/nghe_ban_thu.v2.json`.

## Xong
Chạy `qc=`; `RESULT.md` ≤ 40 dòng: số V1–V6, giờ render, 10 dòng cuối `render-v2.log`. Không tự nhận xét thẩm mỹ (Pro soi).
**Dừng:** ổ trống < 4 GiB; render lỗi 2 lần (ghi 30 dòng cuối log, KHÔNG sửa mã Remotion); tải bị chặn sau 2 cách.
