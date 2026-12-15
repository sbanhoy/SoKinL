# Task: PRO-07 Brooks v6-sfx: trộn lại SFX sau khi Pro sửa 2 lỗi v5 (đỉnh thật, cú 21,2 s), không nhạc nền (anh: reel gốc đã có nhạc)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=40
risk=R1
approved_by=anh Long (15/12 trong chat Pro: «làm nhạc + SFX»; «có nhạc nền rồi» → chỉ SFX)
approved_at=2026-12-15
resource=render
depends_on=brooks-thu-v5-sfx
subagents=no
constitution=
map_note=khong-doi: chỉ dựng thử trong thư mục việc, không đổi hệ thống
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-12-brooks-thu/am-thanh/work/**
write_scope=work/2026-12-12-brooks-thu/am-thanh/master.v6-sfx.wav
write_scope=work/2026-12-12-brooks-thu/am-thanh/do.v6-sfx.json
write_scope=work/2026-12-12-brooks-thu/out/brooks-thu.v6-sfx.mp4
write_scope=work/2026-12-12-brooks-thu/qc/nghe_ban_thu.v6-sfx.json
write_scope=work/2026-12-12-brooks-thu/dsh/**
qc=python3 "$PWD/work/2026-12-12-brooks-thu/qc/check_am_thanh.py" v6-sfx
-->

Pro (Opus) viết 15/12/2026. Bảng cue `J/am-thanh/cues.json` (9 cú) và mã trộn `J/ma/tron_tieng.py` Pro đã viết. `J = $PWD/work/2026-12-12-brooks-thu`. Nội bộ, KHÔNG đăng/upload/gửi ai.
**CẤM sửa:** `J/remotion/**`, `J/ma/**`, `J/qc/*.py`, `J/am-thanh/cues.json`, `J/public/**`, mọi `J/out/*.mp4` đã có, `skills/**` (chỉ CHẠY script skill, không sửa, không ghi vào thư mục skill). Không xoá file. Không hạ ngưỡng.

## 1. SFX tự tổng hợp (đã có từ v5: có đủ 8 file `am-thanh/work/audio/src/sfx_*.wav` thì BỎ QUA bước này)
`cd J && source ~/mth-env/env.sh && MTH_JOB="$PWD/am-thanh" $MTH_PY -X utf8 ../../skills/minimal-talking-head/scripts/p4_sfx.py > dsh/p4_sfx.v5.log 2>&1` → `J/am-thanh/work/audio/src/sfx_*.wav` (8 file) + `J/am-thanh/work/p4/sfx_do.json`.

## 2. Trộn + ghép
`cd J && source ~/mth-env/env.sh && MTH_JOB="$PWD/am-thanh" $MTH_PY ma/tron_tieng.py --hinh out/brooks-thu.v4-in.mp4 --nhan v6-sfx > dsh/tron.v6-sfx.log 2>&1; echo "exit=$?" >> dsh/tron.v6-sfx.log`. TRƯỢT: ghi số, KHÔNG sửa mã.

## 3. Nghe
`cd "$PWD" && source ~/mth-env/env.sh && $MTH_PY work/2026-12-12-brooks-thu/qc/nghe_en.py work/2026-12-12-brooks-thu/out/brooks-thu.v6-sfx.mp4 work/2026-12-12-brooks-thu/qc/nghe_ban_thu.v6-sfx.json`; ghi vào RESULT 7 cụm V5 của `qc/check_brooks_v4.py` có/không trong lời chép.

## Xong
`qc=`; `RESULT.md` ≤ 30 dòng: kết quả A1–A7, dòng in cuối của `tron_tieng.py`, 7 cụm lời có/không. Không nhận xét thẩm mỹ.
**Dừng:** lỗi 2 lần cùng bước (ghi 30 dòng cuối log).
