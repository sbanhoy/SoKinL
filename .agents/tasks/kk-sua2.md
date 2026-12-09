# Task: Video Kin Kallaway — K4 SỬA VÒNG 2 (vùng giữa không được trống) + render v2 + tiếng
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=90
risk=R1
approved_by=anh-long-0112
resource=heavy
depends_on=kk-render
subagents=no
constitution=
approved_at=2026-12-01T02:10+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-12-01-kin-kallaway-the/**
qc=KK="$PWD/work/2026-12-01-kin-kallaway-the"; test -s "$KK/work/RESULT_k4.md" && test -s "$KK/qc/luoi_1s.v2.jpg" && test "$(cat "$KK/output/KHOA.txt")" = v2 && test -s "$KK/output/kin_kallaway.v1.mp4"
qc=KK="$PWD/work/2026-12-01-kin-kallaway-the"; source ~/mth-env/env.sh; python -X utf8 ~/claude-bridge/checks/check-kk.py "$KK" trong
qc=KK="$PWD/work/2026-12-01-kin-kallaway-the"; source ~/mth-env/env.sh; python -X utf8 ~/claude-bridge/checks/check-kk.py "$KK" render
qc=KK="$PWD/work/2026-12-01-kin-kallaway-the"; source ~/mth-env/env.sh; python -X utf8 ~/claude-bridge/checks/check-kk.py "$KK" canh
-->

**Bối cảnh:** điều phối soi `qc/luoi_1s.v1.jpg`. Thứ tự cảnh, chữ 1 từ và tiếng đều đạt. **Lỗi:** vùng giữa của cảnh đồ hoạ **trống hoặc quá tối 2–4 s**, trái nhịp Kallaway (phần tử mới khoảng 1 s/lần).

Bộ kiểm mới `check-kk.py <KK> trong` (T1) đo trên v1 ra các giây trống: **13, 14, 44, 45, 50–53, 62, 74–76**.
- **Đạt khi:** ≤ 3 giây lẻ và không có 2 giây liền.
- Phép đo: khung đồ hoạ mà < 0,6 % điểm ảnh vùng y 380–1300 sáng hơn mức 70/255 → tính là trống.

## Sửa (giữ nguyên mọi thứ khác)
1. **Cảnh 4 (giây 13–19):** điện thoại **sáng hơn**:
   - nền màn hình `#1F1F24`, viền trắng 22 %;
   - bong bóng tin nhắn rộng 440, nền `#2A2A31`, chữ trắng 30/28 px **hiện từ đầu cảnh**, mờ 60 %, sáng hẳn ở chữ "nhắn";
   - thẻ phong bì 240×170, biểu tượng 64 px.
2. **Cảnh 10 (44–49 s):** số "30.000.000 ₫" hiện **ngay đầu cảnh** (không chờ chữ "30"); viên thuốc xanh ở "rưỡi"; đếm xuống ở "28" như cũ.
3. **Cảnh 11 (50–61 s):** cột xám "28.500.000 ₫" hiện **ngay đầu cảnh** (mọc 600 ms); khối đỏ "+ lãi" ở "với"; số tổng ở "29" như cũ.
4. **Cảnh 12 (62–66 s):** khung 2 cột (viền mảnh trắng 25 % + nhãn) **hiện ngay đầu cảnh**, cột tô màu ở chữ kích hoạt như cũ.
5. **Cảnh 14 (74–79 s):**
   - ba hàng **hiện mờ 35 % ngay đầu cảnh** rồi sáng lên ở chữ kích hoạt;
   - hàng cao 120, chữ 44 px trắng, nền hàng `#1C1C21`, rộng 860;
   - thanh đỏ như cũ.

Đo lại bằng bộ kiểm `trong` sau khi render. Còn giây nào trống thì sửa đúng cảnh đó, tối đa 2 vòng.

## Render + tiếng
- `bash KK/render.sh v2` → `video/kin_hinh.v2.mp4`.
- Ghép **đúng bản tiếng trộn v1** (giọng + nhạc −18 dB, đã −14 LUFS; dùng lại file mix của K3, không trộn lại) → `output/kin_kallaway.v2.mp4`; `output/KHOA.txt` = `v2`.
- Bản `output/thu/v2_720.mp4`.
- Lưới `qc/luoi_1s.v2.jpg` (như v1).
- Giữ v1.

## Nộp
`KK/work/RESULT_k4.md` (≤ 25 dòng): sửa gì, giây trống trước/sau, TỔNG 3 bộ kiểm. Cộng `RESULT.md` + `RESULT.json` trong `.agents/runs/kk-sua2/`.
