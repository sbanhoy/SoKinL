# Task: PRO-07 Brooks v3 (sau FAIL2 lỗi xoá phụ đề): render `v3-zoom`, đo vết xoá v3, khung soi, lưới, nghe

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=chi-huy (PHIEU-PRO-07; anh Long chọn hướng «linh hoạt 3 cách» 15/12, chỉ huy chuyển lời)
approved_at=2026-12-15
resource=render
depends_on=brooks-thu-v2c
subagents=no
constitution=
map_note=khong-doi: chỉ dựng thử trong thư mục việc, không đổi hệ thống
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-12-brooks-thu/out/brooks-thu.v3-zoom.mp4
write_scope=work/2026-12-12-brooks-thu/dsh/**
write_scope=work/2026-12-12-brooks-thu/qc/xoa-phu-de.v3.jpg
write_scope=work/2026-12-12-brooks-thu/qc/khung-v3/**
write_scope=work/2026-12-12-brooks-thu/qc/so-brooks.v3.jpg
write_scope=work/2026-12-12-brooks-thu/qc/so-brooks.v3.json
write_scope=work/2026-12-12-brooks-thu/qc/nghe_ban_thu.v3.json
qc=python3 "$PWD/work/2026-12-12-brooks-thu/qc/check_brooks_v3.py"
-->

Pro (Opus) viết 15/12/2026. Mã v3 Pro đã sửa xong (cận mặt s04/s11 trong `ARoll.tsx`, dời khung 9,6 s trong `Scenes.tsx`). `J = $PWD/work/2026-12-12-brooks-thu`. Nội bộ, KHÔNG đăng/upload/gửi ai.
**CẤM sửa:** `J/remotion/**`, `J/ma/**`, `J/qc/*.py`, `J/qc/font/**`, `J/public/**`, mọi `J/out/*.mp4` đã có (v1-thu, v2-font, v2-sach), `skills/**`. Không xoá file. Không hạ ngưỡng, không sửa bộ đo.

## 1. Render → `J/out/brooks-thu.v3-zoom.mp4`
Một render mỗi lúc: `bash tools/core/render-lock.sh status` trống và không có `/tmp/mth-render.lock`; có thì chờ.
`cd "$PWD/work/2026-12-12-brooks-thu/remotion" && export PATH=/opt/homebrew/bin:$PATH && perl -e 'alarm 1500; exec @ARGV' npx remotion render src/index.ts BrooksThu ../out/brooks-thu.v3-zoom.mp4 --codec=h264 --crf=18 --public-dir=../public < /dev/null > ../dsh/render-v3.log 2>&1; echo "exit=$?" >> ../dsh/render-v3.log`

## 2. Đo vết xoá v3
`cd J && source ~/mth-env/env.sh && export REEL="$PWD/dsh/reel-goc/DfXtF3AlbTc.mp4" && $MTH_PY ma/do_vet_xoa_v3.py out/brooks-thu.v3-zoom.mp4 > dsh/vet_xoa.v3.log 2>&1; echo "exit=$?" >> dsh/vet_xoa.v3.log`. TRƯỢT: ghi số, KHÔNG sửa mã, vẫn làm tiếp 3–4.

## 3. Khung soi + lưới
`cd J && source ~/mth-env/env.sh && export REEL="$PWD/dsh/reel-goc/DfXtF3AlbTc.mp4" && $MTH_PY qc/tao_khung_v3.py > dsh/tao_khung_v3.log 2>&1` → `qc/khung-v3/` (45 khung cảnh + 32 ảnh cặp), `qc/so-brooks.v3.{jpg,json}`.

## 4. Nghe
`cd "$PWD" && source ~/mth-env/env.sh && $MTH_PY work/2026-12-12-brooks-thu/qc/nghe_en.py work/2026-12-12-brooks-thu/out/brooks-thu.v3-zoom.mp4 work/2026-12-12-brooks-thu/qc/nghe_ban_thu.v3.json`.

## Xong
`qc=`; `RESULT.md` ≤ 30 dòng: kết quả từng mục V1–V6, dòng `tong` của `dsh/vet_xoa.v3.json`, giờ render, LUFS. Không nhận xét thẩm mỹ.
**Dừng:** render lỗi 2 lần (ghi 30 dòng cuối log, KHÔNG sửa mã Remotion); ổ < 4 GiB.
