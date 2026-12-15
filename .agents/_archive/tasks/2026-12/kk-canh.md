# Task: Video Kin phong cách Kallaway — K2 MƯỜI SÁU CẢNH + ảnh tĩnh để điều phối soi
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=180
risk=R1
approved_by=anh-long-0112
resource=heavy
depends_on=kk-nen
subagents=no
constitution=
approved_at=2026-12-01T00:45+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-12-01-kin-kallaway-the/**
qc=KK="$PWD/work/2026-12-01-kin-kallaway-the"; test -s "$KK/work/RESULT_k2.md" && test -s "$KK/work/canh_moc.json"
qc=KK="$PWD/work/2026-12-01-kin-kallaway-the"; source ~/mth-env/env.sh; python -X utf8 ~/claude-bridge/checks/check-kk.py "$KK" canh
-->

**Đọc trước:**
1. `KK/DAC-TA.md` (mục 2: 16 cảnh, chữ kích hoạt; mục 3: cấm).
2. `KK/work/RESULT_k1.md` (pha trước của em).
3. Ảnh tham chiếu đúng loại cho từng cảnh:
   - `$WS/work/2026-11-30-tham-khao-kallaway/grids/nguon/loai_15.jpg` (lịch);
   - `loai_06.jpg` (biểu đồ, số);
   - `loai_02.jpg` (điện thoại);
   - `loai_01.jpg` (vật thật);
   - `loai_04.jpg` (danh sách);
   - `loai_16.jpg` (ẩn dụ);
   - `loai_17.jpg` (CTA);
   - `.../grids/kiem/mau_0*.jpg` (khung reels thật).
   
   Xem trước khi làm cảnh tương ứng.

`KK` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-01-kin-kallaway-the`. Dùng thành phần chung K1 đã làm. Một render mỗi lúc qua `KK/render.sh` (có khoá + dọn bundle).

## Việc
1. **Ghi `KK/work/canh_moc.json`:**
   - cho 16 cảnh: `{"canh", "bat_dau", "ket_thuc", "phan_tu": [{"ten", "chu_kich_hoat", "t0_chu", "khung_bat"}]}`;
   - mốc lấy từ `transcript.json`; chữ kích hoạt đúng như DAC-TA.
   - Không tìm thấy chữ nào thì ghi `"khong_thay": true` + chữ gần nhất em dùng.
2. **Dựng đủ 16 cảnh** theo DAC-TA mục 2:
   - mỗi cảnh một file `src/kin/canh/CanhNN.tsx`;
   - màu chỉ dùng token DAC-TA mục 1;
   - **mỗi cảnh tối đa một vật đỏ**;
   - số hiển thị kiểu Việt (dấu chấm ngăn nghìn, "₫").
3. **Ảnh tĩnh:**
   - `KK/qc/stills/canh_NN.png` (540×960, NN = 01…16) tại `ket_thuc − 0,3 s` của mỗi cảnh (mọi phần tử đã vào);
   - thêm `canh_01_giua.png`, `canh_07_giua.png`, `canh_11_giua.png` ở giữa cảnh;
   - ghép `KK/qc/stills/luoi_canh.jpg`: 4 cột × 4 hàng, ô 270×480, góc ô in số cảnh, ≤ 400 KB.
4. **Tự soi lưới bằng mắt** (em xem ảnh được), sửa trước khi nộp:
   - chữ không tràn khung hay thẻ;
   - đủ dấu tiếng Việt;
   - đúng chữ/số như DAC-TA;
   - mỗi cảnh một vật đỏ;
   - đầu người nói trọn trong thẻ.
5. **Chưa render cả bài** (điều phối soi ảnh xong mới giao pha render). Chạy 2 lệnh qc; FAIL thì sửa, tối đa 2 vòng.

## Nộp
`KK/work/RESULT_k2.md` (≤ 50 dòng) gồm:
- mỗi cảnh 1 dòng: làm gì, lệch đặc tả chỗ nào;
- chữ kích hoạt không tìm thấy;
- TỔNG bộ kiểm;
- thời gian.

Cộng `RESULT.md` + `RESULT.json` trong `.agents/runs/kk-canh/`.
