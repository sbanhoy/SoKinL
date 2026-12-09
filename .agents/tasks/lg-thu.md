# Task: Bản thử minimal lượt 2 + LỒNG GHÉP (cảnh FS có thẻ người nói) — dựng, render, ghép nguyên tiếng lượt 2
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=150
risk=R1
approved_by=anh-long-0112
resource=heavy
depends_on=
subagents=no
constitution=
approved_at=2026-12-01T07:00+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-12-01-minimal-long-ghep/**
qc=LG="$PWD/work/2026-12-01-minimal-long-ghep"; test -s "$LG/work/RESULT_lg.md" && test -s "$LG/qc/luoi_1s.v1.jpg" && test -s "$LG/qc/stills/luoi_fst.jpg"
qc=LG="$PWD/work/2026-12-01-minimal-long-ghep"; source ~/mth-env/env.sh; python -X utf8 ~/claude-bridge/checks/check-lg.py "$LG"
-->

**Anh Long duyệt 1/12:**
- **minimal vẫn là xương sống**; chỉ học Kallaway **cách lồng ghép A-roll ↔ đồ hoạ**.
- Bản thử giữ nguyên bản minimal **lượt 2** bài thẻ tín dụng (lời, A-roll, look, tiếng). **Chỉ đổi 8 cảnh toàn màn hình (FS) thành FS-T**: đồ hoạ minimal ở trên + thẻ người nói ở đáy.

Đọc trước:
1. `$WS/work/2026-11-30-tham-khao-kallaway/` gồm:
   - `grids/chuyen/chuyen_01..05.jpg`: dải khung chỗ chuyển cảnh Kallaway, 10 khung/giây;
   - `grids/kiem/mau_0*.jpg`.
2. Đặc tả bên dưới.

## Đường dẫn
- `LG` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-01-minimal-long-ghep`.
- `S` = `$WS/skills/minimal-talking-head`: **chỉ đọc** (§16); mã lượt 2 ở `S/remotion/src/luot2/` (Main.tsx, Fs2.tsx, plan.json, common.ts), footage `S/remotion/public/luot2/`.
- `LG/src_l2/`: `cut_log.json`, `transcript_ms.json`, `planning_document.md` của lượt 2 + `luot2_master_v2.mp4` (bản anh đã xem, có tiếng).
- Mẫu đã chạy được ở bài Kallaway `KK = $WS/work/2026-12-01-kin-kallaway-the`:
  - `KK/pipeline/aroll_ngang.py` (footage ngang khớp mốc, trễ 0 ms);
  - `KK/render.sh` (khoá + dọn bundle);
  - thành phần `TheNguoiNoi` trong `KK/remotion/src/kin/Common.tsx`.
- Python: `source ~/mth-env/env.sh`.

## Việc
1. **Dự án:**
   - `cp -cR "$S/remotion" "$LG/remotion"`.
   - Composition mới **`Luot2LongGhep`** = chép `src/luot2/` → `src/longghep/`, cùng số khung với `Luot2`. Đăng ký trong `LG/remotion/src/Root.tsx`.
   - **Trước khi sửa:** render 3 ảnh tĩnh ở giây 6, 24,5, 70 và so với `luot2_master_v2.mp4` cùng giây (PSNR ≥ 33). Nếu lệch là mã hiện tại khác bản v6 đã khoá → **dừng, ghi lý do**.
2. **Footage ngang khớp mốc lượt 2** `LG/remotion/public/l2/aroll_ngang.mp4`:
   - chép `KK/pipeline/aroll_ngang.py`, trỏ `LG/src_l2/cut_log.json` + raw `~/mth-env/media/luot2-1959.mp4`;
   - 1280×720, có tiếng; độ dài khớp `S/remotion/public/luot2/preprocessed_9x16.mp4`.
   - Định dạng `cut_log` lượt 2 có thể cũ hơn; đọc kỹ và ghi chỗ khác.
3. **Đổi 8 cảnh sang FS-T** (giây theo `planning_document` lượt 2):
   | dòng | giây | nội dung |
   |---|---|---|
   | 08 | 13,90–17,10 | tin nhắn, mail |
   | 10 | 20,17–23,27 | mức thanh toán tối thiểu |
   | 15 | 30,67–33,93 | còn 28 triệu 500 |
   | 18 | 38,20–44,07 | gốc nợ + 900 ngàn |
   | 20 | 47,17–49,33 | 29 triệu 400 |
   | 26 | 56,87–62,77 | gold / platinum / 28–30 % |
   | 37 | 82,03–87,77 | sao kê 5 triệu, trả 7/10/20 triệu |
   | 45 | 100,37–102,87 | CTA Theo dõi Kin |

   **Dòng 12 (25,97–27,73) GIỮ NGUYÊN FS** làm nhát nhấn.

   Đặc tả FS-T, giữ **look minimal** (nền kem, nhấn vàng, Be Vietnam Pro, chuyển động y như FS lượt 2):
   - **Nội dung FS cũ** (tiêu đề + đồ hoạ + chú thích, giữ nguyên chữ/số/thời điểm bật) đặt trong vùng **y 60–1340**: thu tỉ lệ cả cụm (khoảng 0,72–0,80) và canh giữa theo X. Không cắt mất chữ; chú thích "*tuỳ ngân hàng…" vẫn đọc được (≥ 24 px sau khi thu).
   - **Thẻ người nói:**
     - x 90, y 1400, 900×480, bo 24 px, viền trắng 2 px, bóng mềm `0 16px 40px rgba(60,40,0,.18)`;
     - nội dung `aroll_ngang.mp4` đúng mốc, phóng khoảng 1,5× tâm vào mặt (đầu + vai, đỉnh đầu cách mép trên 6–10 %), không thấy vali/cả phòng.
     - **Thẻ đứng yên** (không trượt, không phóng) suốt cảnh và giống hệt nhau giữa các cảnh FS-T.
   - **Chữ theo lời** (sợi chỉ nối): ngay trên thẻ, tâm X, y ≈ 1355, Be Vietnam Pro 600 / 40 px, màu chữ đậm của look lượt 2; hiện **đúng từ đang nói** (theo `LG/src_l2/transcript_ms.json`); đổi tức thì.
   - **Chuyển cảnh A-roll ↔ FS-T:** **cắt thẳng** như lượt 2 (giữ luật "vào cảnh nhoè → nét 200 ms" của lượt 2 cho phần đồ hoạ). Thẻ người nói có mặt **ngay khung đầu** của FS-T.
   - Ngoài 8 cảnh trên: **không đổi gì** (bộ kiểm so PSNR với bản lượt 2).
4. **Ảnh tĩnh:**
   - giữa mỗi cảnh FS-T → `LG/qc/stills/fst_NN.png` (540×960);
   - ghép `LG/qc/stills/luoi_fst.jpg` (4 cột × 2 hàng, ≤ 400 KB).
   - **Tự soi bằng mắt:** chữ không bị cắt, thẻ đúng mặt, look vẫn là minimal.
5. **Render + tiếng:**
   - render hình qua `render.sh` của em (khoá `/tmp/mth-render.lock` + dọn bundle mới, mẫu KK);
   - **ghép NGUYÊN luồng tiếng** của `luot2_master_v2.mp4` (`-c:a copy`, không trộn lại) → `LG/output/luot2_longghep.v1.mp4`; `LG/output/KHOA.txt` = `v1`;
   - bản `LG/output/thu/v1_720.mp4`;
   - lưới 1 khung/giây `LG/qc/luoi_1s.v1.jpg` (8 cột, ô 135×240, ≤ 400 KB).
6. Chạy 2 lệnh qc. FAIL thì sửa đúng chỗ, tối đa 2 vòng. Bộ kiểm `check-lg.py` của Claude, **không sửa**.

## Cấm
- Không ghi vào `S` hay `KK`.
- Không đổi lời / tiếng / A-roll / look ngoài 8 cảnh.
- Không tải gì từ mạng. Một render mỗi lúc.

## Nộp
`LG/work/RESULT_lg.md` (≤ 40 dòng) gồm:
- PSNR kiểm "mã = v6" ở bước 1;
- số đo `aroll_ngang`;
- mỗi cảnh FS-T 1 dòng (tỉ lệ thu, lệch gì);
- TỔNG bộ kiểm;
- thời gian.

Cộng `RESULT.md` + `RESULT.json` trong `.agents/runs/lg-thu/`.
