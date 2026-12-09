# Task: Lồng ghép minimal vòng 2A: làm mờ hậu cảnh thẻ người nói + tờ so màu có dấu (chưa áp màu, chưa dựng cả bài), luồng 3

<!-- meta
mode=accept-edits
depth=spec 3 trang
model=
timeout_min=90
risk=R1
approved_by=anh-long-0112
resource=heavy
depends_on=lg-cl1
subagents=no
constitution=
approved_at=2026-12-01T12:40+07:00
map_note=khong-doi: dựng bản video luồng 3, không đổi hệ thống
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-01-minimal-long-ghep/**
qc=LG="$PWD/work/2026-12-01-minimal-long-ghep"; test -s "$LG/work/RESULT_cl2a.md" && test -s "$LG/qc/stills/v3/luoi_fst.v3.jpg" && test -s "$LG/qc/mau_mau/so_mau.v2.jpg" && test "$(ls "$LG"/qc/stills/v3/fst_*.png 2>/dev/null | wc -l)" -eq 8
qc=LG="$PWD/work/2026-12-01-minimal-long-ghep"; ~/mth-env/venv/bin/python -X utf8 ~/claude-bridge/checks/check-lg2.py nen-mo "$LG/qc/stills/v2" "$LG/qc/stills/v3"
qc=LG="$PWD/work/2026-12-01-minimal-long-ghep"; ~/mth-env/venv/bin/python -X utf8 ~/claude-bridge/checks/check-lg2.py font "$LG/remotion/public/fonts/be-vietnam-pro-600.ttf" "M0 gốc" "M1 ấm nhẹ" "M2 ấm + rõ" && grep -q "be-vietnam-pro" "$LG/pipeline/montage_so_mau.py"
qc=LG="$PWD/work/2026-12-01-minimal-long-ghep"; test "$(shasum -a 256 "$LG/output/luot2_longghep.v1.mp4" | cut -d" " -f1)" = "$(grep -o "v1 sha256 [0-9a-f]*" "$LG/work/RESULT_cl2a.md" | head -1 | cut -d" " -f3)"
qc=LG="$PWD/work/2026-12-01-minimal-long-ghep"; test ! -e "$LG/work/tmp-render" && test -z "$(find "${TMPDIR:-/tmp}" -maxdepth 1 -name 'remotion-webpack-bundle-*' 2>/dev/null | head -1)" && test "$(df -g / | awk 'NR==2{print $4}')" -ge 20
-->


> **Làm lại lần 2 (01/12 13:45).** Lần 1 FAIL 0/8 vì bộ kiểm đo cả viền thẻ; quản lý đã sửa `check-lg2.py` (cắt viền 30 px). Đo lại ảnh lần 1: nền 0,26-0,42 → 6/8 đạt, `fst_18` 0,40 và `fst_45` 0,42 sát ngưỡng. Việc còn lại: giữ nguyên `so_mau.v2.jpg`, `montage_so_mau.py`, `src/longghep_v3/`; chỉ chạy lại `card_blur.py` với `NENMO_SIGMA=60 NENMO_FEATHER=6` (viết sang `aroll_ngang_nenmo.mp4`, không đổi mặc định mã), dựng lại 8 ảnh v3, đo `nen-mo` phải 8/8 và mặt ≥ 0,75. Không sửa bộ kiểm.

## Mục tiêu
Sửa hai lỗi của lg-cl1 rồi dựng cả bài. Lỗi 1: thẻ người nói vẫn lộ túi đỏ và vali xanh sau lưng; làm mờ hậu cảnh trong thẻ bằng tách nền, giữ người nét. Lỗi 2: tiêu đề cột tờ so màu vỡ dấu tiếng Việt; vẽ lại bằng Be Vietnam Pro. Phiếu này CHỈ làm ảnh tĩnh và video thẻ làm mờ; việc áp màu M1 và dựng cả bài là phiếu `lg-cl2b`. Bằng chứng và số đo gốc của hai lỗi: `work/2026-12-01-minimal-long-ghep/team/loi-lg-cl1.md`.

## Vũ khí bắt buộc (router 01/12)
- `brainstorming`, `verification-before-completion` (`bash tools/skill-router.sh --for-task work/2026-12-01-minimal-long-ghep`). `registry plan` trả `unknown`, không có bước gợi ý. Công cụ thực tế trong `~/mth-env`: mediapipe, cv2, PIL, av, imageio_ffmpeg, fontTools.
- Không mở skill `ds-gu-anh-long`. Không ghi `skills/minimal-talking-head/**`; chỉ đọc khi `check-lg.py` trỏ tới.

## Input
- `remotion/src/longghep_v2/` (`FsT.tsx` có hằng số thẻ ở dòng 21-27; `Fs2.tsx`, `Main.tsx`, `layout.json`, `plan.json`), `remotion/src/Root.tsx` (đăng ký `Luot2LongGhepV2`), `render.sh`, `src_l2/luot2_master_v2.mp4`, `remotion/public/luot2/preprocessed_9x16.mp4`, video ngang của thẻ (đọc `FsT.tsx` để xác nhận tên file).
- Mốc so sánh: `qc/stills/v2/fst_{08,10,15,18,20,26,37,45}.png`. Tờ màu: `qc/mau_mau/` (`bo_loc.txt`, `m?_*.png`, `fst_18.png`).
- Mô hình: `~/mth-env/models/selfie_segmenter.tflite`. Font: `remotion/public/fonts/be-vietnam-pro-600.ttf` (có sẵn trong thư mục LG). Môi trường: `source ~/mth-env/env.sh`.
- Bộ kiểm có sẵn, đọc được nhưng không sửa: `~/claude-bridge/checks/check-lg.py` (8 khoảng FS-T ở dòng 19, mốc ngoài cảnh ở dòng 21).

## Việc phải làm
(Phiếu 2A: bước 1-5; ghi `work/RESULT_cl2a.md`, trong đó có dòng `v1 sha256 <64 hex>` của `output/luot2_longghep.v1.mp4`, và liệt kê sha256 8 ảnh `qc/stills/v2/` để chứng minh không đè.)
1. Đọc `FsT.tsx`, `render.sh`, `check-lg.py`. Ghi sha256 của `output/luot2_longghep.v1.mp4` và 8 ảnh `qc/stills/v2/` vào `work/RESULT_cl2.md` trước khi làm, để chứng minh không đè.
2. `pipeline/montage_so_mau.py` (mới, lưu lại): dựng `qc/mau_mau/so_mau.v2.jpg` cùng bố cục `so_mau.jpg` (3 cột × 5 hàng, ô 270×480, dải tiêu đề 40 px). Tiêu đề `M0 gốc`, `M1 ấm nhẹ`, `M2 ấm + rõ` vẽ bằng PIL và `remotion/public/fonts/be-vietnam-pro-600.ttf`; chuỗi viết ngay trong mã nguồn Python (UTF-8), không truyền qua shell. Giữ nguyên `so_mau.jpg`.
3. `pipeline/card_blur.py` (mới): với 8 khoảng FS-T (`check-lg.py` dòng 19), mỗi khung video ngang: mask người bằng `selfie_segmenter.tflite`, làm mượt mask theo thời gian (EMA) và mép (feather vài px), nền = Gaussian blur σ lớn, ghép `mask*khung + (1-mask)*nền_mờ`. Ghi `remotion/public/l2/aroll_ngang_nenmo.mp4` cùng độ phân giải, fps, thời lượng ±0,05 s; không đè nguồn; ghi thẳng bằng `av` hoặc `imageio_ffmpeg`, không lưu hàng nghìn PNG.
4. Chép `src/longghep_v2/` sang `src/longghep_v3/`, đăng ký `Luot2LongGhepV3` trong `Root.tsx` (thêm dòng, giữ v1 và v2), chỉ đổi nguồn video của thẻ sang `aroll_ngang_nenmo.mp4`. Dựng 8 ảnh tĩnh `qc/stills/v3/fst_*.png` (cùng 8 khung, cùng tên như v2) và lưới `qc/stills/v3/luoi_fst.v3.jpg` (2160×1920).
5. Tự đo: `check-lg2.py nen-mo "$LG/qc/stills/v2" "$LG/qc/stills/v3"` phải ra TONG 8/8. Chưa đạt thì chỉnh cường độ mờ hoặc ngưỡng mask, tối đa 2 vòng. Vẫn chưa đạt: `status=blocked`, ghi số đo, DỪNG, không sang giai đoạn 2.

Đã duyệt: không áp màu và không render cả bài ở phiếu này; chỉ ghi `RESULT.json` theo `.agents/WORKER.md`. Phần gu (viền tách nền, màu da, nhấp nháy) ghi "cần Opus/anh soi".

## Dọn bundle TMPDIR (bắt buộc, bẫy 01/12)
Ổ từng xuống 9 GB lúc 11:27 vì 16 bundle remotion (27 GB) chỉ được dọn cuối task. Mọi lệnh remotion và ffmpeg nặng trong phiếu này chạy với TMPDIR riêng:

```bash
R="$PWD/work/2026-12-01-minimal-long-ghep/work/tmp-render"; mkdir -p "$R"; export TMPDIR="$R"; trap 'rm -rf "$R"' EXIT
```

Sau mỗi lệnh render: ghi `ls "$R"` vào log (phải thấy bundle nằm trong `$R`), rồi `rm -rf "$R"/*`, rồi ghi `df -g /` vào log. Chỉ xoá thư mục `tmp-render` do chính phiếu này tạo; không xoá gì trong TMPDIR mặc định của máy. Nếu bundle vẫn xuất hiện ở TMPDIR mặc định (render.sh đặt lại TMPDIR): DỪNG, `status=blocked`, không tự xoá.

## Điều kiện dừng (status=blocked, ghi lý do, không tự sửa phiếu)
- `df -g /` < 20 GB trước render, hoặc `bash tools/core/render-lock.sh status` không trống.
- `check-lg2.py nen-mo` chưa TONG 8/8 sau 2 vòng chỉnh (ghi số đo).
- Muốn đạt phải ghi ngoài `write_scope`, đổi lời/nhịp/tiếng, dùng mạng hay cookie.
- Render hoặc ffmpeg hỏng 2 lần liên tiếp cùng lỗi (phiếu `fail2`).

## Acceptance (đo được)
- [ ] 8 ảnh `qc/stills/v3/fst_*.png` 1080×1920 và `luoi_fst.v3.jpg` 2160×1920; `check-lg2.py nen-mo` TONG 8/8 (ngưỡng đề xuất 0,40 và 0,75, chưa hiệu chuẩn; v2 so với chính nó ra 0/8).
- [ ] `so_mau.v2.jpg` 810×2440 chữ có dấu đúng; `check-lg2.py font` PASS; `pipeline/montage_so_mau.py` còn lại và dùng Be Vietnam Pro.
- [ ] `output/luot2_longghep.v1.mp4` và `qc/stills/v2/*.png` sha256 trước/sau trùng.
- [ ] Mọi `qc=` pass; không còn `work/tmp-render`; ổ ≥ 20 GB; không ghi ngoài `write_scope`.

## Ràng buộc
- Tiếng Việt đúng dấu; 9:16; 30 fps. Không nhạc/SFX, không đăng, không mạng, không gflow, không Telegram.
- Không sửa `check-*.py`, `gate-lock.json`. Một render/ffmpeg nặng tại một thời điểm.

## Lệch spec
- Mỗi chỗ làm khác spec: một dòng kèm lý do.
