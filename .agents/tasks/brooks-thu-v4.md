# Task: PRO-07 Brooks v4 (v3 anh Long PASS + hiệu ứng chữ «in» 7,5 s): render `v4-in`, đo vết xoá, khung soi, lưới, nghe

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=anh Long (15/12 trong chat Pro: PASS v3, «tiếp tục», gợi ý hiệu ứng chữ «in»)
approved_at=2026-12-15
resource=render
depends_on=brooks-thu-v3
subagents=no
constitution=
map_note=khong-doi: chỉ dựng thử trong thư mục việc, không đổi hệ thống
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-12-brooks-thu/out/brooks-thu.v4-in.mp4
write_scope=work/2026-12-12-brooks-thu/dsh/**
write_scope=work/2026-12-12-brooks-thu/qc/xoa-phu-de.v4.jpg
write_scope=work/2026-12-12-brooks-thu/qc/khung-v4/**
write_scope=work/2026-12-12-brooks-thu/qc/so-brooks.v4.jpg
write_scope=work/2026-12-12-brooks-thu/qc/so-brooks.v4.json
write_scope=work/2026-12-12-brooks-thu/qc/nghe_ban_thu.v4.json
qc=python3 "$PWD/work/2026-12-12-brooks-thu/qc/check_brooks_v4.py"
-->

Pro (Opus) viết 15/12/2026. Mã v4 Pro đã sửa xong (hiệu ứng «in»: `ui.tsx` vaoStyle, `timeline.ts` fx; zoom v3 giữ nguyên). `J = $PWD/work/2026-12-12-brooks-thu`. Nội bộ, KHÔNG đăng/upload/gửi ai.
**CẤM sửa:** `J/remotion/**`, `J/ma/**`, `J/qc/*.py`, `J/qc/font/**`, `J/public/**`, mọi `J/out/*.mp4` đã có (v1-thu, v2-font, v2-sach, v3-zoom), `skills/**`. Không xoá file. Không hạ ngưỡng, không sửa bộ đo.

## 1. Render → `J/out/brooks-thu.v4-in.mp4`
Một render mỗi lúc: `bash tools/core/render-lock.sh status` trống và không có `/tmp/mth-render.lock`; có thì chờ.
`cd "$PWD/work/2026-12-12-brooks-thu/remotion" && export PATH=/opt/homebrew/bin:$PATH && perl -e 'alarm 1500; exec @ARGV' npx remotion render src/index.ts BrooksThu ../out/brooks-thu.v4-in.mp4 --codec=h264 --crf=18 --public-dir=../public < /dev/null > ../dsh/render-v4.log 2>&1; echo "exit=$?" >> ../dsh/render-v4.log`

## 2. Đo vết xoá (bộ đo v3, nhãn v4)
`cd J && source ~/mth-env/env.sh && export REEL="$PWD/dsh/reel-goc/DfXtF3AlbTc.mp4" && $MTH_PY ma/do_vet_xoa_v3.py out/brooks-thu.v4-in.mp4 v4 > dsh/vet_xoa.v4.log 2>&1; echo "exit=$?" >> dsh/vet_xoa.v4.log`. TRƯỢT: ghi số, KHÔNG sửa mã, vẫn làm tiếp 3–4.

## 3. Khung soi + lưới
`cd J && source ~/mth-env/env.sh && export REEL="$PWD/dsh/reel-goc/DfXtF3AlbTc.mp4" && $MTH_PY qc/tao_khung_v4.py > dsh/tao_khung_v4.log 2>&1` → `qc/khung-v4/` (45 khung cảnh + 32 ảnh cặp), `qc/so-brooks.v4.{jpg,json}`.

## 4. Nghe
`cd "$PWD" && source ~/mth-env/env.sh && $MTH_PY work/2026-12-12-brooks-thu/qc/nghe_en.py work/2026-12-12-brooks-thu/out/brooks-thu.v4-in.mp4 work/2026-12-12-brooks-thu/qc/nghe_ban_thu.v4.json`.

## Xong
`qc=`; `RESULT.md` ≤ 30 dòng: kết quả từng mục V1–V7, dòng `tong` của `dsh/vet_xoa.v4.json`, giờ render, LUFS. Không nhận xét thẩm mỹ.
**Dừng:** render lỗi 2 lần (ghi 30 dòng cuối log, KHÔNG sửa mã Remotion); ổ < 4 GiB.
