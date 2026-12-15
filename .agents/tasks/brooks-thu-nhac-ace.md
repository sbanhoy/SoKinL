# Task: PRO-07 Brooks: sinh 3 bản nhạc nền bằng ACE-Step local theo prompt của Pro

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=90
risk=R1
approved_by=anh Long (15/12 trong chat Pro: «làm nhạc + SFX»; luật L3 skill: nhạc ACE-Step)
approved_at=2026-12-15
resource=render
depends_on=brooks-thu-v5-sfx
subagents=no
constitution=
map_note=khong-doi: chỉ dựng thử trong thư mục việc, không đổi hệ thống
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-12-brooks-thu/am-thanh/nhac/**
write_scope=work/2026-12-12-brooks-thu/dsh/**
qc=python3 "$PWD/work/2026-12-12-brooks-thu/qc/check_nhac.py"
-->

Pro (Opus) viết 15/12/2026. Prompt + hạt giống nằm trong `J/ma/tao_nhac.py` (Pro viết). `J = $PWD/work/2026-12-12-brooks-thu`. Nội bộ, KHÔNG đăng/upload/gửi ai.
**CẤM sửa:** `J/ma/**`, `J/qc/*.py`, mọi file ngoài write_scope; `ace-step-local/**` chỉ CHẠY, không sửa, không cài thêm gói. Không xoá file.

## 0. Chờ ACE-Step cài xong
Pro đã chạy `tools/ace-step-install.sh` lúc 10:23. Chờ tới khi `ace-step-local/logs/install.log` có `RESULT=` (tối đa 60 phút, mỗi 30 s đọc 1 dòng cuối). `RESULT=FAIL` thì dừng, chép 30 dòng cuối log vào RESULT.md. Server thử của script cài (cổng 7865) nếu còn chạy thì tắt đúng PID của nó trước bước 1 (đỡ tốn RAM).

## 1. Sinh nhạc
Một việc nặng mỗi lúc: `bash tools/core/render-lock.sh status` trống. `cd J && perl -e 'alarm 3000; exec @ARGV' "$PWD/../../ace-step-local/venv/bin/python" ma/tao_nhac.py > dsh/tao_nhac.log 2>&1; echo "exit=$?" >> dsh/tao_nhac.log` → `am-thanh/nhac/nhac_s{11,23,47}.wav` + `nhac.json`.

## Xong
`qc=`; `RESULT.md` ≤ 25 dòng: giờ cài xong, giờ sinh từng bản, kết quả N1–N3. Không nhận xét thẩm mỹ.
**Dừng:** lỗi 2 lần (30 dòng cuối log); ổ < 4 GiB.
