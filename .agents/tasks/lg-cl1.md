# Task: Nâng chất lượng bản minimal + lồng ghép — vòng 1 (bố trí FS-T, thẻ người nói, chữ nhoè, 3 mẫu màu) — CHƯA render cả bài
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=120
risk=R1
approved_by=anh-long-0112
resource=heavy
depends_on=lg-thu
subagents=no
constitution=
approved_at=2026-12-01T07:45+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-12-01-minimal-long-ghep/**
qc=LG="$PWD/work/2026-12-01-minimal-long-ghep"; test -s "$LG/work/RESULT_cl1.md" && test -s "$LG/qc/stills/luoi_fst.v2.jpg" && test -s "$LG/qc/mau_mau/so_mau.jpg" && test -s "$LG/qc/mau_mau/bo_loc.txt" && test -s "$LG/qc/stills/luoi_fst.jpg"
qc=LG="$PWD/work/2026-12-01-minimal-long-ghep"; n=$(ls "$LG"/qc/stills/v2/fst_*.png 2>/dev/null | wc -l); test "$n" -ge 8
-->

**Anh Long 1/12:** bản lồng ghép "tạm ổn, giờ nâng cao chất lượng lên nữa là đẹp".
- Bản v1 (`output/luot2_longghep.v1.mp4`, lưới `qc/stills/luoi_fst.jpg`) **giữ nguyên**.
- Làm trong composition mới **`Luot2LongGhepV2`** (chép `src/longghep/` → `src/longghep_v2/`).

`LG` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-01-minimal-long-ghep`. Mẫu tham chiếu Kallaway: `$WS/work/2026-11-30-tham-khao-kallaway/grids/kiem/mau_0*.jpg`.

## Việc
1. **Bố trí lại từng cảnh FS-T** (8 cảnh; v1 thu đều 0,80 nên còn khoảng trống lớn giữa đồ hoạ và chữ theo lời):
   - với **từng cảnh**, tính khung bao nội dung FS (tiêu đề, đồ hoạ, chú thích) rồi **phóng + dời** cho khối nội dung **lấp vùng y 110 → 1320**: rộng ≤ 960, canh giữa X;
   - khoảng trống dọc lớn nhất giữa các phần tử **≤ 160 px**;
   - tỉ lệ từng cảnh có thể khác nhau (0,80–1,05);
   - chú thích (vd "*tuỳ ngân hàng, tuỳ loại thẻ", "*ví dụ minh hoạ") đặt ngay trên chữ theo lời, **≥ 26 px**, không đè đồ hoạ;
   - giữ nguyên chữ, số, mốc bật, chuyển động.
2. **Thẻ người nói gọn hơn:**
   - 900×500 (x 90, y 1395), bo 24, viền trắng 2 px, bóng như v1;
   - khung lấy **theo tâm mặt** (mediapipe đã đo ở v1: tâm X ≈ 0,61), phóng 1,35–1,45× sao cho **mép trái không còn vali xanh / túi đỏ** (hoặc còn rất ít, mờ trong vignette);
   - đỉnh đầu cách mép trên 6–10 %, không cắt cằm;
   - thêm **vignette trong thẻ** (mép tối 12 %) và vệt sáng trong mảnh 1 px ở mép trên;
   - thẻ vẫn **đứng yên**, giống hệt giữa các cảnh.
3. **Chữ theo lời trên thẻ** dùng đúng **preset chữ v2** của minimal cho từng từ: nhoè 14 px → 0, tuyến tính 220 ms; độ rõ 0 → 1 outQuad 150 ms (xem `remotion/src/gu/presetChuV2.ts` hoặc tương đương). Cỡ 42 px, đậm 600, màu chữ đậm của look.
4. **Ba mẫu màu cho A-roll + thẻ** (chỉ ảnh tĩnh, KHÔNG áp vào video):
   - Lấy 4 khung A-roll ở giây 3, 30, 66, 95 từ `remotion/public/luot2/preprocessed_9x16.mp4` + ảnh tĩnh FS-T giữa cảnh 18 của bản v2.
   - Làm 3 phương án bằng chuỗi lọc ffmpeg, ghi đúng chuỗi lọc vào `qc/mau_mau/bo_loc.txt`:
     - **M0 gốc** (không lọc);
     - **M1 ấm nhẹ:** cân trắng kéo khỏi xanh lá, ấm lên vừa phải, sáng +0,1–0,2 EV, giữ da tự nhiên;
     - **M2 ấm + rõ:** M1 + tương phản S nhẹ + làm nét nhẹ (unsharp vừa phải) + giảm nhiễu nhẹ.
   - Mục tiêu: da ấm tự nhiên, **hợp tông kem/nâu của đồ hoạ**, không cháy sáng, không đỏ cam giả.
   - Ghép `qc/mau_mau/so_mau.jpg`: 3 cột (M0 · M1 · M2) × 5 hàng (4 khung A-roll + 1 FS-T), ô 270×480, ghi nhãn cột, ≤ 400 KB.
5. **Ảnh tĩnh bản v2** (chưa lọc màu):
   - giữa mỗi cảnh FS-T → `qc/stills/v2/fst_NN.png`;
   - lưới `qc/stills/luoi_fst.v2.jpg` (4×2).
   - **Tự soi** so với `luoi_fst.jpg` (v1): bố cục đầy hơn, thẻ gọn, chữ không tràn.
6. **CHƯA render cả bài.** Chờ anh chọn màu rồi điều phối giao vòng sau.

## Cấm
- Không đụng `S`, `KK`, bản v1.
- Không đổi lời / tiếng / chữ / số.
- Không tải gì từ mạng.
- Một render mỗi lúc + dọn bundle tạm.

## Nộp
`LG/work/RESULT_cl1.md` (≤ 35 dòng) gồm:
- mỗi cảnh FS-T: tỉ lệ + khoảng trống lớn nhất trước/sau;
- khung thẻ người nói (phóng, tâm);
- 3 chuỗi lọc màu + nhận xét ngắn;
- thời gian.

Cộng `RESULT.md` + `RESULT.json` trong `.agents/runs/lg-cl1/`.
