# Task: PRO-07 Brooks v2, lượt sửa 2: a-roll v2d (xoá phụ đề, chỉ giữ dây tai nghe), render `v2-sachd`, lưới, nghe

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=chi-huy (PHIEU-PRO-07 giao 14/12, R1, nội bộ không đăng)
approved_at=2026-12-14
resource=render
depends_on=brooks-thu-v2c
subagents=no
constitution=
map_note=khong-doi: chỉ dựng thử trong thư mục việc, không đổi hệ thống
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-12-brooks-thu/public/aroll.v2d.mp4
write_scope=work/2026-12-12-brooks-thu/qc/xoa-phu-de.v2d.jpg
write_scope=work/2026-12-12-brooks-thu/out/brooks-thu.v2-sachd.mp4
write_scope=work/2026-12-12-brooks-thu/dsh/**
write_scope=work/2026-12-12-brooks-thu/qc/khung-v2/**
write_scope=work/2026-12-12-brooks-thu/qc/khung-v2-sach/**
write_scope=work/2026-12-12-brooks-thu/qc/so-brooks.v2*.jpg
write_scope=work/2026-12-12-brooks-thu/qc/so-brooks.v2*.json
write_scope=work/2026-12-12-brooks-thu/qc/nghe_ban_thu.v2*.json
qc=python3 "$PWD/work/2026-12-12-brooks-thu/qc/check_brooks_v2.py"
-->

Pro (Opus) viết 15/12/2026, sau khi soi RESULT `brooks-thu-v2c` (V2 trượt 0,43 % ở 19,45–20,95 s: nét dọc t/h/l lọt luật giữ vật đứng yên; Pro đã sửa mã thành v2d và căn lại b-roll 9,6 s). `J = $PWD/work/2026-12-12-brooks-thu`. Nội bộ, KHÔNG đăng/upload/gửi ai.
**CẤM sửa:** `J/remotion/**`, `J/ma/**`, `J/qc/*.py`, `J/qc/font/**`, `J/public/aroll.mp4`, `aroll.v2.mp4`, `aroll.v2b.mp4`, `aroll.v2c.mp4`, `out/brooks-thu.v1-thu.mp4`, `out/brooks-thu.v2-font.mp4`, `out/brooks-thu.v2-sach.mp4`, `skills/**`. Không xoá file. Không hạ ngưỡng.

## 0. Giữ bản lượt trước (đổi tên, không xoá)
`mv J/qc/so-brooks.v2.jpg J/qc/so-brooks.v2-sach.jpg`; `mv J/qc/so-brooks.v2.json J/qc/so-brooks.v2-sach.json`; `mv J/qc/khung-v2 J/qc/khung-v2-sach`; `mv J/qc/nghe_ban_thu.v2.json J/qc/nghe_ban_thu.v2-sach.json`.

## 1. A-roll v2c → `J/public/aroll.v2d.mp4`
`export REEL="$PWD/work/2026-12-12-brooks-thu/dsh/reel-goc/DfXtF3AlbTc.mp4"`; `render-lock` trống; `cd J && source ~/mth-env/env.sh && $MTH_PY ma/sach_phu_de.py > dsh/sach_phu_de.v2d.log 2>&1 && $MTH_PY ma/do_vet_xoa.py v2d > dsh/vet_xoa.v2d.log 2>&1`. TRƯỢT: ghi số, KHÔNG sửa mã, vẫn làm tiếp 2–3.

## 2. Render → `J/out/brooks-thu.v2-sachd.mp4`
Như phiếu `brooks-thu-v2` mục 3, đổi tên ra `../out/brooks-thu.v2-sachd.mp4`, log `../dsh/render-v2-sachd.log`.

## 3. Khung soi + lưới + nghe (như phiếu `brooks-thu-v2` mục 4, nguồn = `out/brooks-thu.v2-sachd.mp4`)
Ra đúng tên chuẩn: `J/qc/khung-v2/` (45 khung cảnh + 32 ảnh cặp), `J/qc/so-brooks.v2.{jpg,json}` (16 cặp cùng 16 giây), `J/qc/nghe_ban_thu.v2.json` (`qc/nghe_en.py`). Dùng lại `J/dsh/tao_khung_v2.py`.

## Xong
`qc=`; `RESULT.md` ≤ 30 dòng: số V1–V6, số vết xoá v2c (trung vị, min, sáng max, số khung vượt), giờ render. Không nhận xét thẩm mỹ.
**Dừng:** render lỗi 2 lần (30 dòng cuối log); ổ < 4 GiB.
