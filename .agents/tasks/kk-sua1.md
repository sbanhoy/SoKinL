# Task: Video Kin Kallaway — K2b SỬA HÌNH theo điều phối soi lưới (vòng 1)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=120
risk=R1
approved_by=anh-long-0112
resource=heavy
depends_on=kk-canh
subagents=no
constitution=
approved_at=2026-12-01T01:30+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-12-01-kin-kallaway-the/**
qc=KK="$PWD/work/2026-12-01-kin-kallaway-the"; test -s "$KK/work/RESULT_k2b.md" && test -s "$KK/qc/stills/luoi_canh.v2.jpg" && test -s "$KK/qc/stills/luoi_canh.v1.jpg"
qc=KK="$PWD/work/2026-12-01-kin-kallaway-the"; source ~/mth-env/env.sh; python -X utf8 ~/claude-bridge/checks/check-kk.py "$KK" canh
-->

**Bối cảnh:** điều phối soi `qc/stills/luoi_canh.jpg` (K2). Bố cục đúng (tiêu đề, chữ 1 từ, thẻ người nói, A0, chú thích, không số cấm). Nhưng **hình chưa đạt phong cách Kallaway**. Mở lại `$WS/work/2026-11-30-tham-khao-kallaway/grids/kiem/mau_01..03.jpg` để so độ to, độ sáng của hình giữa.

Giữ bản cũ:
- `luoi_canh.jpg` → `luoi_canh.v1.jpg`;
- ảnh `canh_NN.png` cũ → `qc/stills/v1/`.

## Sửa CHUNG (mọi cảnh đồ hoạ)
1. **Hình giữa to:**
   - vật chính rộng **≥ 820 px** (≈ 76 % khung), dùng hết vùng y 380 → 1300;
   - chữ trong hình: nhãn chính **≥ 34 px**, chữ phụ **≥ 26 px**, số lớn **≥ 110 px**.
   - Không còn khoảng đen lớn giữa tiêu đề và hình.
2. **Quầng sáng sâu** sau vật chính: tỏa tròn trắng 6–8 % (hoặc đỏ 18 % nếu vật chính là vật đỏ), mờ 120 px. Viền thẻ trắng 14 %.
3. **Tiêu đề** to hơn: dòng 1 = 62 px, dòng 2 = 74 px, chữ khoá vẫn trong hộp đỏ.
4. **Thẻ người nói** cắt sát:
   - phóng video ngang khoảng 1,7× trong thẻ, tâm vào mặt người nói (mặt ở khoảng x 60–72 %, y 25–55 % khung ngang — kiểm bằng ảnh);
   - trong thẻ thấy rõ **đầu + vai**, đỉnh đầu cách mép trên thẻ khoảng 6–10 %;
   - **không** thấy cả căn phòng / vali.
5. **Cảnh A0** (3, 6, 9, 13): chữ HOA dời xuống **y ≈ 1640** (dưới cằm); thêm dải tối dần ở đáy khung (y 1400 → 1920, đen 0 → 70 %) để chữ nổi. Chữ **không được đè mắt hay miệng**.

## Sửa RIÊNG
- **Cảnh 2:** thẻ biểu đồ rộng 860, cao 560. Đường đỏ dày 5 px có quầng sáng; trục trái ghi "30 tr"; nhãn "không giảm" 34 px.
- **Cảnh 4:**
  - điện thoại rộng 520, sáng hơn (viền trắng 20 %);
  - bong bóng tin nhắn chữ 30 px, hai dòng "Thanh toán thành công" / "số tiền thanh toán tối thiểu";
  - thẻ phong bì 220×160 bên phải điện thoại;
  - dấu tích xanh 96 px.
- **Cảnh 5:** bỏ bẫy chuột. Thay bằng **lưỡi câu** nét trắng mảnh (dây câu từ trên xuống, lưỡi chữ J có ngạnh), cao khoảng 600 px; **mồi** là thẻ nhỏ "Tối thiểu" treo trên lưỡi câu, **đỏ phát sáng** ← chữ "tối". Đây là vật đỏ duy nhất.
- **Cảnh 7:**
  - lịch rộng 860, số ngày 30 px;
  - "Gốc" / "Lãi" thành viên thuốc 34 px cạnh ô 30;
  - nhãn "Chốt sao kê" và "Hạn trả" 34 px.
- **Cảnh 8:** thẻ sao kê rộng 860; số 64 px, nhãn 30 px.
- **Cảnh 10:** số 120 px; viên thuốc xanh 40 px.
- **Cảnh 11:** cột rộng 280, cao tối đa 600; nhãn "+ lãi" 40 px; số tổng 110 px.
- **Cảnh 12:** hai cột rộng 240, cao 600 / 240; nhãn cột 32 px.
- **Cảnh 14:** hàng cao 120, chữ 44 px, rộng 860.
- **Cảnh 16:** thẻ CTA rộng 860; "Kin" 120 px, "người làm ngân hàng" 36 px; viên thuốc "Phần sau: thấu chi" 38 px; quầng sáng trắng.

Mọi luật DAC-TA vẫn giữ: mỗi cảnh tối đa một vật đỏ, không số cấm, nhãn Minh hoạ, không tên ngân hàng.

## Nộp
- Ảnh `canh_NN.png` mới + `luoi_canh.v2.jpg` (bản `luoi_canh.jpg` cũng cập nhật = v2).
- **Tự soi bằng mắt** so với `mau_0*.jpg` trước khi nộp.
- `KK/work/RESULT_k2b.md` (≤ 35 dòng): sửa gì từng mục, lệch chỗ nào, TỔNG bộ kiểm.
- Cộng `RESULT.md` + `RESULT.json` trong `.agents/runs/kk-sua1/`.
