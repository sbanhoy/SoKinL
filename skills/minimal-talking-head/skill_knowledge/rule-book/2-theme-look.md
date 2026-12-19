# Rule Book · The Look (màu, font, vùng an toàn, vị trí chữ)

**Áp cho:** skill con 2 Theme (D1) và preset chữ khi dựng. Không áp kit bylucus.
> Tách nguyên văn từ `skill_knowledge/Rule Book.md` ngày 18/12/2026 (anh Long gật); bản đủ cũ: `_lich-su/Rule Book.truoc-tach-1812.md`. Thứ tự ưu tiên, quy ước, mã cảnh: `rule-book/0-chung.md`.

## 1. The Look

### 1.1 Màu

- **L01 `CỨNG` — Một họ màu nhấn cho cả video.** Mọi đồ hoạ tự vẽ (vạch, gạch chân, hộp, viên thuốc, nét cọ, đường biểu đồ, nền thẻ) nằm trong MỘT họ màu (lệch sắc độ ≤ ±20° trên vòng màu, được đổi sáng/tối). Bằng chứng 11/11: cam đất P01-A09, cam đỏ P06-A02, teal P07-A04, đỏ rượu P11-A04, lime P09-A01, xanh cobalt P03-A03.
- **L02 `MẶC ĐỊNH` — Lấy màu nhấn từ chính cảnh quay**, theo thứ tự: (1) vật có màu mạnh nhất trên người/quanh người nói: logo trên mũ áo, chữ thêu, son, đèn, gỗ — 6/11 (P05-A02 miếng vá cam trên mũ, P10-A03 chữ thêu vàng chanh, P11-A07 son đỏ rượu, P01-A09 đèn + gỗ); (2) màu logo của sản phẩm chính đang nói tới — 3/11 (P03-A03 xanh logo, P04-A01 tím cam, P06-A03); (3) cảnh quay ấm mà không có vật màu nào → lấy màu đối nhiệt từ B-roll — 2/11 (P07-A07 teal phòng gym); (4) không có gì → `#FACE7C` (dự phòng của SKILL.md gốc). Cách đo: xem Lookbook.
- **L03 `CỨNG` — 4 token, không thêm token thứ 5:**
  - `ACCENT_BRIGHT`: màu nhấn sáng, bão hoà (vạch, gạch chân, hộp từ khoá, chữ nhấn chế độ "màu").
  - `ACCENT_DARK`: cùng họ, độ sáng 20–35 % (nền thẻ, chuyển sắc đáy B-roll, nét cọ, bóng). Ưu tiên lấy đúng tông tối cùng họ có sẵn trong cảnh (gỗ `#613E29` P06, đỏ rượu `#51201F` P11).
  - `WARM_WHITE`: `#FFFFFF` pha 6 % về màu nhấn (mọi chữ sáng, nền đồ hoạ sáng).
  - `WARM_BLACK`: `#000000` pha 6 % về màu nhấn (chữ trên nền sáng, chuyển sắc đáy khung, nền tối).
- **L04 `CỨNG` — Màu nhấn chiếm ít.** Trên mỗi khung A-roll: diện tích `ACCENT_BRIGHT` + `ACCENT_DARK` (đồ hoạ tự vẽ) ≤ 5 % khung. Trung bình cả video ≤ 8 %. Bằng chứng: màu nhấn KHÔNG lọt top-10 màu diện tích lớn ở 9/11 video (mỗi màu top-10 chiếm ≥ ~3 %); ngoại lệ P11 (`#51201F` 7,1 % vì dùng làm nền 2 cảnh), P10 (`#BDC792` 6,2 %).
- **L05 `CỨNG` — Chữ lời nói màu `WARM_WHITE`** trên A-roll và B-roll (11/11). Mỗi khối chữ tối đa MỘT cụm được khác màu.
- **L06 `CỨNG` (anh chốt 16/11: "Chữ trắng") — Chế độ từ khoá TRẮNG cho mọi video.** Chế độ MÀU bên dưới chỉ dùng khi anh yêu cầu cho một video cụ thể:
  - Chế độ **TRẮNG** (đã chốt): từ khoá đổi font (FONT_ACCENT) nhưng vẫn `WARM_WHITE`; màu nhấn chỉ nằm ở đồ hoạ nhỏ (vạch thẻ tên, gạch chân, hộp). 4/11: P06-A01, P08-A03, P01-A02, P04-A11. Đây là kiểu của 2 video anh chọn nhiều khung nhất (P06) và "text đẹp" (P04).
  - Chế độ **MÀU**: từ khoá tô `ACCENT_BRIGHT`. 4/11: P09-A01, P10-A03, P11-A08, P05-A02. Chỉ dùng khi `ACCENT_BRIGHT` đạt tương phản ≥ 4,5:1 trên vùng đặt chữ.
- **L07 `MẶC ĐỊNH` (anh chốt 16/11: "theo bản gốc") — Nền cảnh toàn màn hình là nền TỐI:** `WARM_BLACK` phủ kín + một quầng elip mềm `ACCENT_DARK` (tâm ở sau vật chính, rộng 60–80 % W, độ rõ 35–55 %, mép nhoè hết) — đúng mô tả SKILL.md gốc ("full-screen animation on WARM_BLACK with subtle ACCENT_DARK radial glow"). Mẫu nền tối trong 11 video để tham khảo cách làm: P11-A03, P04-A16, P09-A07, P11-A12, P08-A07. Nền SÁNG (`WARM_WHITE`, tối nhất ~`#E9EAE9`) là ngoại lệ, tối đa 2 cảnh trong 60 s, chỉ khi: (a) vật chính là giao diện / tài liệu / ảnh nền tối cần nổi; (b) ẩn dụ giấy, bảng, trang tài liệu. Ghi lý do trong bản kế hoạch. *Số đo từ video mẫu (9/10 video dùng nền sáng: P01-A10, P03-A14, P05-A10, P06-A03, P08-A15, P09-A17, P11-A17, P02-A10, P04-A19) chỉ còn để tham khảo bố cục và chuyển động.*
- **L08 `MẶC ĐỊNH` — Nền tối không phẳng lì:** ngoài quầng `ACCENT_DARK` (L07), thêm đúng MỘT lớp chiều sâu cho cả video, chọn trong: hạt phim mịn độ rõ 4–8 % · 2–3 vật mờ nhoè ở mép khung làm tiền cảnh (bản gốc: "blurred edge depth elements"; nhoè 20–40 px, độ rõ ≤ 30 %) · lưới chấm / lưới ô nét mảnh `WARM_WHITE` độ rõ 4–6 %. Cảnh nền sáng ngoại lệ dùng chất liệu: hạt giấy (P08-A15, P04-A01), lưới ô ~6 % W (P03-A14, P08-A19), bóng nắng chéo mềm (P01-A10), độ rõ 4–8 %.
- **L09 `CỨNG` — Chữ trên nền tối dùng `WARM_WHITE`** (không dùng `#FFFFFF` thuần); đường nét, trục, nhãn phụ dùng `WARM_WHITE` độ rõ 50–70 %; đúng 1 họ màu nhấn. Trên cảnh nền sáng ngoại lệ: chữ `WARM_BLACK` (hoặc `ACCENT_DARK`), không dùng `#000000` thuần, không dùng chữ trắng (P06-A17, P09-A17, P04-A19).
- **L10 `MẶC ĐỊNH` — Ba "thế giới màu" tách bạch** để người xem biết đang ở lớp nào: A-roll giữ màu ấm tự nhiên · B-roll chỉnh về một bộ (hạ bão hoà 15–30 %, thêm hạt phim, phủ chuyển sắc đáy) · đồ hoạ nền tối `WARM_BLACK` + quầng `ACCENT_DARK`. 5/11: P06-A10 (B-roll lục xám + hạt), P07-A07 (chuyển sắc teal đáy), P04-A10, P08-A17, P11-A11 (ấm → lạnh như hồi ức). (Chữ "preset" trong ghi chú của anh là thứ khác: xem L14.)
- **L11 `CỨNG` — Màu lạc họ chỉ được đến từ vật thật** (logo, ảnh chụp giao diện, ảnh, clip). Không tô lại logo sang màu nhấn; không tự vẽ thêm đồ hoạ màu thứ hai. P06-A03, P11-A05 (logo PRIME giữ xanh), P04-A01, P05-A14.
- **L12 `TUỲ CHỌN` — Màu nhấn phụ, đúng 1 ý trong cả video**, ≤ 2 cảnh, cho ý trái chiều hoặc đoạn cảm xúc tích cực duy nhất: P07-A09 (xanh lá cho "sai lầm"), P08-A19 (nền xanh lưới cho "bản tốt nhất"), P09-A13 (khối đỏ trên nền sáng). 3/11.
- **L13 `MẶC ĐỊNH` — Da người nói:** grade ấm, tương phản vừa, không làm mịn giả; mặt là vùng sáng nhất khung, nền sau lưng cùng tông ấm với da. Anh ghi "da đẹp" ở P06-A24.
- **L14 `CỨNG` (anh giải thích 16/11) — "Preset" = bộ CHỮ hoà hợp với nền.** Lời anh: "font + màu chữ đẹp và rất hợp với màu nền, độ sáng nền, cảnh". Cách làm, ở điểm dừng D1 cho từng video:
  1. Lấy 3 khung thật của video: 1 khung A-roll (vùng đặt chữ Y 44–66 %), 1 khung B-roll tiêu biểu, 1 nền đồ hoạ tối (L07).
  2. Đo vùng dưới chữ của từng khung: độ sáng trung bình (0–100 %) và màu chủ đạo.
  3. Chỉnh bộ chữ theo nền, vẫn trong 4 token và 2 họ font: nền dưới chữ sáng hơn 45 % → tăng chuyển sắc đáy (F13) hoặc dời khối chữ xuống vùng tối, không đổi chữ sang màu khác · nền bão hoà mạnh và khác họ với màu nhấn → hạ bão hoà B-roll (L10) cho tới khi `WARM_WHITE` và màu nhấn không chọi nền · bóng mềm của chữ lấy màu `WARM_BLACK` (đã pha màu nhấn), không lấy đen thuần · nét chữ dẫn 300 trên nền tối sạch, 400 trên nền nhiều chi tiết.
  4. Kiểm bằng số: tương phản chữ / nền ≥ 7:1 cho chữ dẫn, ≥ 4,5:1 cho chi tiết màu nhấn.
  5. Dựng 1 ảnh "preset" ghép 3 khung đó với đúng font, cỡ, màu → anh duyệt. Sau khi duyệt, cả video dùng đúng bộ này; cảnh nào nền lệch khỏi 3 mẫu thì chỉnh NỀN (grade, chuyển sắc), không đổi chữ.
  Bằng chứng anh thích: "preset đẹp", "bố cục, font, preset, màu", "góc quay, phối hợp, preset" (P07-A21), "text, bố cục, tông màu", "tương phản tốt".

### 1.2 Font

- **F01 `CỨNG` — Tối đa 2 họ font cho chữ lời nói:** `FONT_BODY` (sans) + `FONT_ACCENT` (chữ nhấn). Được thêm 1 font mono CHỈ cho thẻ tên và nhãn kiểu giao diện (P06-A02, P05-A15, P02-A05). "Giọng chữ" khác nhau tạo bằng độ đậm / chữ hoa / hộp nền trong 2 họ đó, không thêm họ mới. Một video tối đa 4 giọng chữ, mỗi cảnh 1–2 giọng (P01: 4 giọng; P08: 3; P09: 3; P11 dùng 6 giọng — là mức trần đã thấy, không theo).
- **F02 `MẶC ĐỊNH` — `FONT_BODY`:** sans hình học/grotesque, nét 300–400 cho chữ dẫn, 600–700 cho từ khoá đậm và nhãn. 10/11 dùng sans cho chữ dẫn (P10 dùng serif hẹp). **Anh chốt 16/11: dùng đúng font của bản gốc.** SKILL.md gốc nêu cho `FONT_BODY`: `PP Neue Montreal`, `Urbanist`, `Montserrat` (nét 300–400). Thứ tự dùng: PP Neue Montreal nếu anh đã có file font → không có thì Urbanist (OFL, miễn phí) → Montserrat. Font lỗi dấu tiếng Việt: xem F04.
- **F03 `MẶC ĐỊNH` — `FONT_ACCENT`: serif NGHIÊNG tương phản nét cao, dáng hẹp.** 7/11: P01-A02, P03-A01, P06-A01, P08-A10, P10-A03, P11-A10, P02-A12. Biến thể đã thấy (`TUỲ CHỌN`, chọn 1 cho cả video): serif đứng hẹp kiểu Didone (P08-A03), script nét móc (P09-A01, P04-A04), không dùng serif — chỉ sans đậm cùng họ (P07-A04, P05-A09).
  **Font nhấn của bản gốc (anh chốt 16/11):** SKILL.md gốc nêu cho `FONT_ACCENT`: bản đậm 600–700 của chính `FONT_BODY`, hoặc `PP Editorial New Italic`, `Moguine Serif`, `ITC Bauhaus`. Chọn 1 cho cả video ở D1; ưu tiên `PP Editorial New Italic` (đúng lớp serif nghiêng đo được ở 7/11 video).
- **F04 `CỨNG` — Tiếng Việt (anh chốt 16/11):** mọi font phải qua bảng mẫu chữ có đủ dấu trước khi dùng. Font nào lỗi dấu (ô vuông, dấu rơi sang font khác, dấu lệch) → KHÔNG tự đổi font; báo anh đúng tên font + nét + ký tự lỗi, anh tìm bản đã Việt hoá rồi gửi; cài bản đó vào `fonts/` của dự án, ghi nguồn vào `SOURCES.md`, dựng lại bảng mẫu chữ. Trong lúc chờ: chữ nhấn dùng từ tiếng Anh / chữ số (anh đã dặn từ trước), chữ dẫn tiếng Việt dùng font bản gốc nào đã đủ dấu. Không bao giờ để font tự rơi về font hệ thống.
  **License (luật xưởng, anh cần xác nhận):** Urbanist và Montserrat là OFL. PP Neue Montreal, PP Editorial New, Moguine, ITC Bauhaus là font thương mại; Fable chưa kiểm điều khoản từng font. Trước khi dùng cho video đăng công khai hoặc video cho khách: anh xác nhận đã có license, ghi vào `SOURCES.md`. Bản thử nội bộ lượt 1 không đăng.
- **F05 `MẶC ĐỊNH` — Chữ thường** (viết hoa đầu câu hoặc toàn chữ thường) cho chữ dẫn và chữ nhấn. 9/11. CHỮ HOA dùng cho: nhãn đồ hoạ, thẻ, tiêu đề cảnh toàn màn hình, và ≤ 2 cụm "khẩu hiệu" mỗi video (P09-A16 "LIGHT BULB MOMENT", P10-A11 "IN POWER"). `TUỲ CHỌN`: cả video chữ hoa (P06, P07 — 2/11) — với tiếng Việt cần anh duyệt vì dấu trên chữ hoa dễ chạm dòng trên (suy luận của Fable).
- **F06 `CỨNG` — Không viền chữ, không hộp phụ đề kiểu karaoke, không bóng cứng.** 11/11. Được phép: bóng mềm (nhoè 12–24 px, độ rõ 25–40 %, lệch 0–2 px) P06-A01, P07, P11; quầng sáng mềm quanh chữ nhấn (nhoè 20–40 px, độ rõ ≤ 35 %) P01-A02, P09-A01, P03-A17.
- **F07 `CỨNG` — Bảng cỡ chữ (1080×1920).** Số đo từ P06–P11; cột "chốt" là giá trị dùng.

| Vai trò | Đo được (% H = cao chữ) | Chốt cao chữ | Chốt font-size | Khoảng cho phép (font-size) |
|---|---|---|---|---|
| Chữ dẫn (lời thường) | 1,0–2,3 % (P06 1,3 · P07 2 · P08 2 · P09 1,5 · P10 1,7 · P11 1,2) | 31 px (1,6 %) | 44 px | 40–52 px |
| Chữ nhấn (từ khoá) | 2,5–7 % (P06 4 · P07 4,5 · P08 6 · P09 5 · P10 3,5 · P11 3) | 84 px (4,4 %) | 120 px | 96–160 px |
| Từ khoá hook / thuật ngữ chính (1 lần) | 4–7 % (P09-A01 6 · P08-A01 7 · P07-A06 7) | 105 px (5,5 %) | 150 px | 120–190 px |
| Thẻ tên — tên | 1,6–4 % (P06 1,7 · P08 1,6 · P09 2,5 · P07 3 · P11 4) | 44 px (2,3 %) | 60 px | 48–76 px |
| Thẻ tên — chức danh | 0,8–1,5 % | 19 px (1,0 %) | 28 px | 26–34 px |
| Nhãn đồ hoạ / chữ trong viên thuốc | 1,2–2,2 % | 27 px (1,4 %) | 38 px | 30–46 px |
| Tiêu đề cảnh toàn màn hình (dòng đậm) | 2,5–4 % (P06-A23, P08-A19) | 58 px (3,0 %) | 82 px | 64–110 px |
| Số lớn (năm, tiền, bộ đếm) | 4–5 % (P06-A06 5 · P11-A22 4,5 · P11-A17 4) | 96 px (5,0 %) | 136 px | 110–180 px |
| Số/chữ "ma" sau chủ thể | 18–22 % (P11-A04); khung ngang 35–40 % (P05-A02) | 380 px (20 %) | 540 px | 420–620 px |

- **F08 `CỨNG` — Không chữ nào có font-size < 26 px** (cao chữ < 18 px) trên khung 1080×1920. Mức nhỏ nhất đã thấy là ~0,8–0,9 % H (chức danh P06-A02, P11-A09) và nó đã khó đọc trên điện thoại.
- **F09 `MẶC ĐỊNH` — Tỉ lệ chữ nhấn / chữ dẫn = 2,5–3 lần** (trung vị 6 video dọc ~2,7: P06 ~3 · P07 ~2,3 · P08 ~3 · P09 ~3,5 · P10 ~2 · P11 ~2,5). Tỉ lệ 4–5 lần chỉ có ở khung ngang (P01) — không dùng cho 9:16.
- **F10 `MẶC ĐỊNH` — Hai dòng dính thành MỘT khối (khoảng dòng âm):** chân dòng dẫn cách đỉnh chữ nhấn −4 px đến +8 px (chạm hoặc gần chạm). 10/11: P06-A01, P08-A03, P09-A01, P07-A06, P11-A11, P01-A02. **Điều chỉnh cho tiếng Việt (suy luận của Fable):** khoảng cách tính từ chân dòng dẫn tới DẤU CAO NHẤT của dòng nhấn, tối thiểu 6 px; nếu dòng nhấn có chữ hoa mang dấu (Ế, Ở, Ũ) thì dùng +8 px.
- **F11 `MẶC ĐỊNH` — Khoảng chữ khít:** letter-spacing −2 % đến −4 % cho cả dẫn lẫn nhấn (P01, P06, P07, P08, P04 — 5/11). `TUỲ CHỌN`: giãn TỪ (khoảng trắng rộng gấp 2–3) cho dòng dẫn chậm rãi (P01-A12, P09-A05, P11-A07).
- **F12 `MẶC ĐỊNH` — Căn giữa theo trục X 50 %** cho mọi khối chữ trên 9:16. 6/6 video dọc (P06-A01, P08-A03, P09-A01, P10-A03, P11-A10; P07 trộn giữa/trái). Chỉ căn lệch khi mặt người lệch hẳn một nửa khung (cắt nhảy phóng sát) → chữ sang nửa trống (P11-A08).
- **F13 `MẶC ĐỊNH` — Chuyển sắc đáy khung thay cho hộp nền chữ:** trên A-roll phủ `WARM_BLACK` từ độ rõ 0 % ở Y 60 % (1152 px) tới 90 % ở Y 100 %. 3/6 video dọc làm rõ (P06-A01, P09-A01, P10-A03); 2/6 còn lại dựa vào áo đen (P08-A01, P11-A09). Nếu áo anh Long tối (độ sáng vùng Y 44–72 % < 25 %) thì giảm chuyển sắc còn 50 %. Trên B-roll: chuyển sắc `ACCENT_DARK` (hoặc `WARM_BLACK`) phủ 45–55 % dưới khung (P07-A07, P11-A15).

### 1.3 Vùng an toàn

- **V01 `CỨNG` — Không chữ nào** trong 90 px mép trái/phải (X < 8,3 % hoặc > 91,7 %), 180 px trên cùng (Y < 9,4 %), 240 px dưới cùng (Y > 87,5 %). Lấy từ SKILL.md gốc; khớp số đo P06 (chữ X 8–90 %), P09 (X 10–90 %).
- **V02 `MẶC ĐỊNH` — Không đặt chữ lời nói hay thẻ tên dưới Y 76 % (1460 px).** Điểm thấp nhất đã thấy trên A-roll dọc: thẻ tên P09-A01 Y 75 %, chữ P07-A06 Y 78 %. Vùng dưới đó bị giao diện Reels/Shorts che.
- **V03 `TUỲ CHỌN` — Được tràn mép có chủ ý** cho: chữ/số "ma" làm hoạ tiết (P04-A14, P11-A07), thẻ giao diện "ló vào" bị mép cắt 15–25 % (P06-A17, P01-A06), nhãn trượt từ mép (P09-A11). Chữ MANG NGHĨA chính của câu thì không được tràn.

### 1.4 Vị trí chữ (Y %)

| Lớp | Tâm khối (chốt) | Dải cho phép | Đo được |
|---|---|---|---|
| Chữ lời nói trên A-roll | Y 54 % (1037 px), X 50 % | Y 44–66 % (845–1267 px) | P06 56–62 · P07 50–60 · P08 48–64 · P09 47–58 · P10 52–60 · P11 40–58 |
| Thẻ tên | Y 69 % (1325 px), mép trái X 8 % (86 px) | Y 63–75 % | P06 66–70 · P09 67–75 · P07 63–67 · P08 58–66 · P11 54–63 |
| Chữ trên B-roll | Y 54 %, X 50 % | Y 37–66 %; hoặc vùng tối đối diện chủ thể | P06 51–56 · P08 57–61 · P09 49–54 · P11 37–55 · P07 58–82 (căn trái) |
| Tiêu đề cảnh toàn màn hình | Y 26 % (500 px) | Y 19–36 % | P06 19–36 · P08 20–27 · P09 22–28 |
| Vật chính cảnh toàn màn hình | Y 52 % | Y 33–78 % | P06 37–78 · P08 33–65 · P11 36–63 |

- **V04 `CỨNG` — Chữ không che mặt:** mép trên của khối chữ thấp hơn cằm người nói ≥ 40 px. Mắt người nói ở Y 21–29 % (400–560 px), cằm ≤ Y 42 % (806 px) — đo ở P06 (mặt Y 5–33 %), P09 (5–35 %), P08 (8–30 %). Chữ được đè lên micro và áo (P07-A02, P09-A01).
- **V05 `MẶC ĐỊNH` — Bề ngang khối chữ ≤ 80 % W (864 px)**, thường 35–70 % W. Đo: P06 ≤ 85 %, P09 30–55 %, P10 25–35 %, P08 20–64 %.
- **V06 `MẶC ĐỊNH` — Một "điểm đọc" cố định:** suốt video, tâm khối chữ lời nói không lệch quá ±6 % H giữa hai cảnh A-roll liền nhau; khối mới thay tại đúng chỗ khối cũ. P08 giữ điểm đọc Y 55–64 % suốt 43 s; P06 Y 56–62 %; P01-A04.
