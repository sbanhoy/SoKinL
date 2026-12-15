# Task: PRO-07 Brooks v2, lượt sửa: a-roll v2c (xoá phụ đề, sửa lỗi giữ nhầm chữ), render lại `v2-sach`, lưới, nghe

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=chi-huy (PHIEU-PRO-07 giao 14/12, R1, nội bộ không đăng)
approved_at=2026-12-14
resource=render
depends_on=brooks-thu-v2
subagents=no
constitution=
map_note=khong-doi: chỉ dựng thử trong thư mục việc, không đổi hệ thống
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-12-brooks-thu/public/aroll.v2c.mp4
write_scope=work/2026-12-12-brooks-thu/qc/xoa-phu-de.v2c.jpg
write_scope=work/2026-12-12-brooks-thu/out/brooks-thu.v2-sach.mp4
write_scope=work/2026-12-12-brooks-thu/dsh/**
write_scope=work/2026-12-12-brooks-thu/qc/khung-v2/**
write_scope=work/2026-12-12-brooks-thu/qc/khung-v2-font/**
write_scope=work/2026-12-12-brooks-thu/qc/so-brooks.v2*.jpg
write_scope=work/2026-12-12-brooks-thu/qc/so-brooks.v2*.json
write_scope=work/2026-12-12-brooks-thu/qc/nghe_ban_thu.v2*.json
qc=python3 "$PWD/work/2026-12-12-brooks-thu/qc/check_brooks_v2.py"
-->

Pro (Opus) viết 15/12/2026, sau khi soi RESULT `brooks-thu-v2` (V2b trượt đúng như DSH báo: mã v2b giữ nhầm chữ đứng yên cả đoạn; Pro đã sửa mã thành v2c và sửa 3 cảnh). `J = $PWD/work/2026-12-12-brooks-thu`. Nội bộ, KHÔNG đăng/upload/gửi ai.
**CẤM sửa:** `J/remotion/**`, `J/ma/**`, `J/qc/*.py`, `J/qc/font/**`, `J/public/aroll.mp4`, `aroll.v2.mp4`, `aroll.v2b.mp4`, `out/brooks-thu.v1-thu.mp4`, `out/brooks-thu.v2-font.mp4`, `skills/**`. Không xoá file. Không hạ ngưỡng.

## 0. Giữ bản lượt trước (đổi tên, không xoá)
`mv J/qc/so-brooks.v2.jpg J/qc/so-brooks.v2-font.jpg`; `mv J/qc/so-brooks.v2.json J/qc/so-brooks.v2-font.json`; `mv J/qc/khung-v2 J/qc/khung-v2-font`; `mv J/qc/nghe_ban_thu.v2.json J/qc/nghe_ban_thu.v2-font.json`.

## 1. A-roll v2c → `J/public/aroll.v2c.mp4`
`export REEL="$PWD/work/2026-12-12-brooks-thu/dsh/reel-goc/DfXtF3AlbTc.mp4"`; `render-lock` trống; `cd J && source ~/mth-env/env.sh && $MTH_PY ma/sach_phu_de.py > dsh/sach_phu_de.v2c.log 2>&1 && $MTH_PY ma/do_vet_xoa.py v2c > dsh/vet_xoa.v2c.log 2>&1`. TRƯỢT: ghi số, KHÔNG sửa mã, vẫn làm tiếp 2–3.

## 2. Render → `J/out/brooks-thu.v2-sach.mp4`
Như phiếu `brooks-thu-v2` mục 3, đổi tên ra `../out/brooks-thu.v2-sach.mp4`, log `../dsh/render-v2-sach.log`.

## 3. Khung soi + lưới + nghe (như phiếu `brooks-thu-v2` mục 4, nguồn = `out/brooks-thu.v2-sach.mp4`)
Ra đúng tên chuẩn: `J/qc/khung-v2/` (45 khung cảnh + 32 ảnh cặp), `J/qc/so-brooks.v2.{jpg,json}` (16 cặp cùng 16 giây), `J/qc/nghe_ban_thu.v2.json` (`qc/nghe_en.py`). Dùng lại `J/dsh/tao_khung_v2.py`.

## Xong
`qc=`; `RESULT.md` ≤ 30 dòng: số V1–V6, số vết xoá v2c (trung vị, min, sáng max, số khung vượt), giờ render. Không nhận xét thẩm mỹ.
**Dừng:** render lỗi 2 lần (30 dòng cuối log); ổ < 4 GiB.
