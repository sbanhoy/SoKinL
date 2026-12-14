# Task: Video Kin phong cách Kallaway — K1 NỀN: dự án, thẻ người nói ngang, thành phần chung, ảnh tĩnh
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=100
risk=R1
approved_by=anh-long-0112
resource=heavy
depends_on=
subagents=no
constitution=
approved_at=2026-12-01T00:45+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-12-01-kin-kallaway-the/**
qc=KK="$PWD/work/2026-12-01-kin-kallaway-the"; test -s "$KK/render.sh" && test -s "$KK/work/RESULT_k1.md" && test -d "$KK/remotion/src/kin"
qc=KK="$PWD/work/2026-12-01-kin-kallaway-the"; source ~/mth-env/env.sh; python -X utf8 ~/claude-bridge/checks/check-kk.py "$KK" nen
-->

**Đọc trước:** `KK/BRIEF.md` (anh Long đã duyệt 1/12) → **`KK/DAC-TA.md`** (bắt buộc, làm đúng từng thông số) → ảnh tham chiếu ghi ở DAC-TA mục 0 (mở xem bằng đường dẫn tuyệt đối) → `J/remotion/src/gu/` (gu-kit: fonts, Text) và `J/render.sh` (mẫu khoá render).

- `KK` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-01-kin-kallaway-the`.
- `J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-11-30-dsh-talking-head-the` (**chỉ đọc**).
- Python: `source ~/mth-env/env.sh`.

## Việc
1. **Dự án:**
   - `cp -cR "$J/remotion" "$KK/remotion"` (bản clone APFS, không tốn ổ).
   - Tạo `KK/remotion/src/kin/`; thêm composition **`KinKallaway`** (1080×1920, 30 fps, 2645 khung) vào `KK/remotion/src/Root.tsx`.
   - Chép transcript vào `src/kin/transcript.json`; clone `preprocessed_9x16.mp4` vào `public/kin/`.
2. **Thẻ người nói ngang `public/kin/aroll_ngang.mp4`:**
   - Chép `J/pipeline/p1e_preprocess.py` (+ `common.py` nếu cần) vào `KK/pipeline/`.
   - Sửa bản chép: ra **1280×720 toàn khung ngang** (chỉ thu nhỏ, không cắt, không phóng); giữ **nguyên** mọi logic thời gian (cut_log, freeze, av_off, speed); có tiếng; ghi vào `KK`, **không ghi vào J**.
   - Độ dài phải khớp bản 9:16 (bộ kiểm N1, N2 đo).
3. **Thành phần chung** trong `src/kin/` theo DAC-TA mục 1: `NenCham` (nền chấm + vignette), `TieuDe`, `Chu1Tu` (đọc transcript), `TheNguoiNoi`, `ARollDay` (A0 + chữ HOA), `MinhHoa` (nhãn), các hàm chuyển động (bật, trượt, đếm số, vẽ đường, cột mọc).
   - Dòng thời gian 16 cảnh: khung giờ lấy từ chữ đầu câu trong transcript.
   - Cảnh chưa làm thì đặt chữ giữ chỗ "Cảnh NN".
   - Cảnh 3, 6, 9, 13 làm luôn A0 đầy đủ.
4. **`KK/render.sh <nhãn>`** (theo mẫu `J/render.sh`):
   - khoá `/tmp/mth-render.lock`;
   - **dọn bundle tạm**: ghi danh sách `$(getconf DARWIN_USER_TEMP_DIR)remotion-webpack-bundle-*` trước khi render, render xong xoá đúng các thư mục MỚI sinh (bẫy 30/11: 27 thư mục = 42 GB);
   - render **chỉ hình** (không tiếng) ra `KK/video/kin_hinh.<nhãn>.mp4`;
   - có chế độ `still <khung> <ra.png>`.
   - Gợi ý: `npx remotion bundle` một lần rồi `still`/`render` từ thư mục bundle (đọc `--help`).
5. **Ba ảnh tĩnh** `KK/qc/stills/nen_03s.png`, `nen_13s.png`, `nen_35s.png` (giây 3, 13, 35).
   - Mở xem bằng mắt: nền chấm, tiêu đề, chữ 1 từ, thẻ người nói (đầu trọn trong thẻ), A0.
   - Sau cùng không còn bundle tạm mới.
6. Chạy 2 lệnh qc. FAIL thì sửa, tối đa 2 vòng.

## Nộp
`KK/work/RESULT_k1.md` (≤ 40 dòng) gồm:
- làm gì;
- số đo `aroll_ngang` (độ dài, độ trễ tiếng);
- mô tả 3 ảnh;
- TỔNG bộ kiểm;
- thời gian;
- chỗ đặc tả khó / mơ hồ.

Cộng `RESULT.md` + `RESULT.json` trong `.agents/runs/kk-nen/`.
