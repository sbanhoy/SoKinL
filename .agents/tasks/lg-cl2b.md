# Task: Lồng ghép minimal vòng 2B: áp màu M1 vào A-roll + thẻ, dựng cả bài, luồng 3

<!-- meta
mode=accept-edits
depth=spec 3 trang
model=
timeout_min=120
risk=R1
approved_by=anh-long-0112
resource=heavy
depends_on=lg-cl2a
subagents=no
constitution=
approved_at=2026-12-01T12:40+07:00
map_note=khong-doi: dựng bản video luồng 3, không đổi hệ thống
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-01-minimal-long-ghep/**
qc=LG="$PWD/work/2026-12-01-minimal-long-ghep"; test -s "$LG/work/RESULT_cl2b.md" && test -s "$LG/output/luot2_longghep.v2-nenmo-m1.mp4" && test -s "$LG/output/thu/v2-nenmo-m1_720.mp4"
qc=LG="$PWD/work/2026-12-01-minimal-long-ghep"; ~/mth-env/venv/bin/python -X utf8 ~/claude-bridge/checks/check-lg2.py video "$LG" v2-nenmo-m1 M1
qc=LG="$PWD/work/2026-12-01-minimal-long-ghep"; test ! -e "$LG/work/tmp-render" && test -z "$(find "${TMPDIR:-/tmp}" -maxdepth 1 -name 'remotion-webpack-bundle-*' 2>/dev/null | head -1)" && test "$(df -g / | awk 'NR==2{print $4}')" -ge 20
-->

## Mục tiêu
Áp chuỗi màu **M1** (anh chọn 01/12; nguyên văn dòng `M1 = ...` trong `qc/mau_mau/bo_loc.txt`) vào A-roll và thẻ người nói (đã làm mờ nền ở `lg-cl2a`), rồi dựng cả bài 1080×1920 30 fps. Đồ hoạ FS không lọc màu. Bản giao `v2-nenmo-m1`, bản mốc so sánh `v1`.

## Điều kiện bắt đầu
- `lg-cl2a` đã `done` và `check-lg2.py nen-mo` 8/8; `remotion/public/l2/aroll_ngang_nenmo.mp4` và `src/longghep_v3/` có sẵn. Thiếu thì `status=blocked`.

## Vũ khí bắt buộc
- `brainstorming`, `verification-before-completion`. Không mở `ds-gu-anh-long`, không ghi `skills/minimal-talking-head/**`.

## Input
- `src_l2/luot2_master_v2.mp4`, `remotion/public/luot2/preprocessed_9x16.mp4`, `remotion/public/l2/aroll_ngang_nenmo.mp4`, `remotion/src/longghep_v3/`, `render.sh`, `qc/mau_mau/bo_loc.txt`.
- Python: `~/mth-env/venv/bin/python`.

## Việc phải làm
6. Tạo A-roll và video thẻ đã lọc màu bằng ffmpeg. Chuỗi lọc lấy NGUYÊN VĂN từ `qc/mau_mau/bo_loc.txt` cho `M1` , áp cho cả A-roll và thẻ như cột FS-T ở `so_mau.jpg`. Không tự chỉnh số trong chuỗi. Max kênh < 250 ở 4 khung 3, 30, 66, 95 s.
7. Dựng cả bài theo `render.sh` (đọc cách gọi trước). Đầu ra `output/luot2_longghep.v2-nenmo-m1.mp4` và `output/thu/v2-nenmo-m1_720.mp4`; 1080×1920, 30 fps, dài bằng master luot 2 v2 ±0,05 s. Tiếng: lấy nguyên luồng audio của `src_l2/luot2_master_v2.mp4` (`-c:a copy`), md5 luồng audio phải trùng. Không đổi lời, nhịp cắt, thời điểm cảnh.
8. Ghi `work/RESULT_cl2.md` (≤ 50 dòng): bản giao `v2-nenmo-m1`, bản mốc so sánh `v1` (`output/luot2_longghep.v1.mp4`), khác nhau ở đâu, số đo từng cổng, sha256 trước và sau, lệch spec. Rồi ghi `RESULT.json` theo hợp đồng ở `.agents/WORKER.md`.

Dựng bằng composition `Luot2LongGhepV3` (đọc `render.sh` trước để biết cách chọn composition và nhãn). Ghi `work/RESULT_cl2b.md` (≤ 50 dòng) và `RESULT.json`. Phần gu (màu da, viền tách nền, nhịp) ghi "cần Opus/anh soi".

## Dọn bundle TMPDIR (bắt buộc, bẫy 01/12)
Ổ từng xuống 9 GB lúc 11:27 vì 16 bundle remotion (27 GB) chỉ được dọn cuối task. Mọi lệnh remotion và ffmpeg nặng trong phiếu này chạy với TMPDIR riêng:

```bash
R="$PWD/work/2026-12-01-minimal-long-ghep/work/tmp-render"; mkdir -p "$R"; export TMPDIR="$R"; trap 'rm -rf "$R"' EXIT
```

Sau mỗi lệnh render: ghi `ls "$R"` vào log (phải thấy bundle nằm trong `$R`), rồi `rm -rf "$R"/*`, rồi ghi `df -g /` vào log. Chỉ xoá thư mục `tmp-render` do chính phiếu này tạo; không xoá gì trong TMPDIR mặc định của máy. Nếu bundle vẫn xuất hiện ở TMPDIR mặc định (render.sh đặt lại TMPDIR): DỪNG, `status=blocked`, không tự xoá.

## Điều kiện dừng (status=blocked, ghi lý do, không tự sửa phiếu)
- `df -g /` < 20 GB hoặc `render-lock.sh status` không trống trước một lần render.
- Muốn đạt phải đổi lời, A-roll, nhịp cắt hay tiếng; ghi ngoài `write_scope`; dùng mạng/cookie.
- Render/ffmpeg hỏng 2 lần liên tiếp cùng lỗi. Tối đa 2 lần render cả bài.

## Acceptance (đo được)
- [ ] `check-lg2.py video "$LG" v2-nenmo-m1 M1` TONG 6/6 (1080×1920, 30 fps, dài khớp master ±0,05 s, md5 tiếng trùng, ngoài cảnh đổi giống master đã lọc M1, thẻ có chuyển động).
- [ ] Max kênh < 250 ở 4 khung 3, 30, 66, 95 s.
- [ ] `v1` giữ nguyên (sha256 trước/sau ghi trong RESULT).
- [ ] Mọi `qc=` pass; không còn `work/tmp-render`; ổ ≥ 20 GB; không ghi ngoài `write_scope`.

## Ràng buộc
- Tiếng Việt đúng dấu; 9:16; 30 fps; không nhạc/SFX, không đăng, không mạng. Không sửa `check-*.py`.

## Lệch spec
- Mỗi chỗ làm khác spec: một dòng kèm lý do.
