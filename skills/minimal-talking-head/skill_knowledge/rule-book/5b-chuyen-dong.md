# Rule Book · Chuyển động + bảng câu nói → cảnh

**Áp cho:** skill con 5 Animation: chọn chuyển động, mục 5.2 khi viết kế hoạch.
> Tách nguyên văn từ `skill_knowledge/Rule Book.md` ngày 18/12/2026 (anh Long gật); bản đủ cũ: `_lich-su/Rule Book.truoc-tach-1812.md`. Thứ tự ưu tiên, quy ước, mã cảnh: `rule-book/0-chung.md`.

## 4. Logic chuyển động chung

### 4.1 Bảng kiểu chuyển động

| Kiểu | Thời lượng chốt (khoảng đo) | Easing gợi ý | Dùng cho | Bằng chứng |
|---|---|---|---|---|
| Mờ → rõ (từ mới: 40–50 % → 100 %) | 150 ms (100–200) | tuyến tính | mọi từ của chữ dẫn, chữ nhấn | 8/11: P06-A01, P01-A07, P07-A02, P09-A01, P11-A07 |
| "Từ chờ": từ sắp nói hiện trước ở 40 % | sáng lên đúng lúc nói | tuyến tính | dòng dẫn trên B-roll / đồ hoạ | 3/11: P03-A17, P09-A10, P01-A10 |
| Nhoè → nét theo chữ cái, trái → phải | 350 ms (300–400) | `outCubic` | cụm nhấn lớn, 1 lần mỗi cảnh | 1/11: P08-A01, P08-A12 |
| Nhoè → nét cả khung (vào cảnh) | 250 ms (200–400), nhoè 16 → 0 px | `outCubic` | vào A-roll, đổi người nói | 5/11: P06-A04, P07-A06, P10-A03 |
| Phóng vào cảnh rồi thu về | 120 → 100 % trong 300 ms (A-roll); 150 → 100 % trong 500 ms (đồ hoạ) | `outExpo` | mở cảnh A-roll / cảnh toàn màn hình | 4/11: P09-A04, P10-A13, P10-A17, P01-A18 |
| Quét màu trái → phải (hộp, viên thuốc, khối nền, thanh) | 300 ms (200–600); nền trước chữ ~100 ms | `outCubic` | từ khoá trong hộp, nhãn, khối màu | 8/11: P03-A03, P07-A03, P09-A13, P06-A06, P04-A19, P10-A09 |
| Vẽ nét ngắn (gạch chân, mũi tên, đường kẻ dẫn chữ) | 200 ms (100–300); đường kẻ đi trước chữ ~100 ms | `outCubic` | sau từ bất ngờ; mở chương | 4/11: P11-A09, P11-A14, P09-A02, P06-A12 |
| Vẽ nét dài (biểu đồ, đường cong, đường nối) | 1000 ms (300–2000) = độ dài câu đang nói | `outCubic` hoặc tuyến tính | số liệu, quá trình | 6/11: P01-A03, P06-A23, P05-A13, P03-A07 |
| Đếm số "vẫn đang tăng" | chạy đều tới lúc cắt | tuyến tính | lượt xem, người dùng | 2/11: P01-A05, P03-A14 |
| Đếm số "cán đích" / lăn chữ số | 1000–1500 ms / 200–500 ms, giữ ≥ 300 ms | `outCubic` | mục tiêu, số được nói ra, năm | 3/11: P05-A11, P11-A22, P11-A17 |
| So le phần tử lặp (thẻ, logo, cột) | 100 ms/phần tử (100–200) | mỗi phần tử: phóng 90 → 100 % + mờ → rõ 200 ms | lưới thẻ, hàng logo, cột | 6/11: P01-A16, P06-A03, P05-A10, P03-A05 |
| So le theo lời (nhãn, viên thuốc, ảnh rơi) | đúng lúc nói từng ý (200–900 ms) | – | liệt kê N ý | 5/11: P01-A15, P07-A07, P09-A11, P08-A19 |
| Vật lớn vào chỗ | 600 ms (400–800) | `outExpo` (giảm tốc mạnh) | lưới bung, thẻ trượt, khung co | 6/11: P01-A05, P01-A13, P06-A17, P08-A07 |
| Trôi chậm sau khi vào chỗ | tới hết cảnh: 2–3 % cỡ hoặc 5–10 % W/giây | tuyến tính | mọi vật / ảnh / thẻ ở cảnh minh hoạ | 6/11: P06-A17, P08-A15, P10-A09 |
| Lia theo đường dẫn | 75 % W trong 2000 ms | `inOutCubic` (chữ S) | lộ trình nhiều mốc | 1/11: P01-A16 |
| Vệt sáng quét qua chữ/thẻ | 250 ms (200–300), tối đa 1 lần mỗi cảnh | tuyến tính | chốt một nhãn / thẻ quan trọng | 4/11: P01-A20, P03-A12, P11-A13, P04-A03 |
| Cắt nhảy đổi cỡ khung A-roll | 0 ms (cắt), 110–120 % | – | A-roll > 4 s; đổi vế | 5/11: P10-A17, P11-A08, P06-A19, P07, P01-A12 |
| Chữ khổng lồ trôi ngang làm hoạ tiết | 15–20 % W/giây | tuyến tính | chỉ cho kiểu tài liệu không người nói | 1/11: P04-A14 |

### 4.2 Quy tắc

- **M01 `CỨNG` — Chữ lời nói chỉ vào bằng độ mờ (và nhoè), không đổi vị trí.** Không trượt, không nảy, không xoay, không phóng từng từ. 10/11 (P10-A05 có "bật vào hàng" trên tiêu đề B-roll, P02-A09 rải rồi gom — đều không phải chữ A-roll).
- **M02 `CỨNG` — Chữ không có hiệu ứng ra.** Bị thay tại chỗ, hoặc mất theo điểm cắt; nhiều nhất là mờ nhanh ≤ 100 ms (P07-A21). 11/11.
- **M03 `CỨNG` — Thứ tự lớp xuất hiện trong cảnh minh hoạ: nền (khung 0) → vật (0–600 ms) → chữ/nhãn (theo lời).** Hộp/viên thuốc: nền vào trước, chữ sau ~100 ms (P07-A08, P07-A14). Đường kẻ dẫn: đường trước, chữ sau ~100 ms (P11-A18). Nền không bao giờ vào sau vật.
- **M04 `CỨNG` — Đồ hoạ bắt đầu ngay khung đầu sau điểm cắt** (không chờ 0,3 s rồi mới động), trừ phần tử gắn với một từ cụ thể thì chờ đúng từ đó. P01, P06, P09.
- **M05 `MẶC ĐỊNH` — Vào nhanh, giảm tốc mạnh, rồi trôi:** mọi vật thể dùng `outExpo`/`outCubic`; không dùng tăng tốc dần (ease-in) cho động tác vào; không dùng nảy đàn hồi (ngoại lệ đã thấy: giỏ hàng nảy nhẹ P03-A16, nhãn dán emoji P11-A08 — `TUỲ CHỌN`, ≤ 1 lần).
- **M06 `MẶC ĐỊNH` — Đường nét luôn được VẼ dần theo chiều đọc trái → phải (hoặc dưới → trên), không hiện tức thì.** 7/11.
- **M07 `MẶC ĐỊNH` — Mỗi cảnh một động tác chính.** Cảnh minh hoạ có đúng 1 chuyển động lớn (bung lưới / thẻ trượt / đường vẽ / số đếm) + trôi nền; không chồng 2 động tác lớn cùng lúc. Ví dụ ở 2 khung anh chọn: P01-A05 (lưới bung từ tâm mở chỗ cho con số — một động tác giải thích cả bố cục), P06-A17 (chỉ một cú trôi của thẻ).
- **M08 `MẶC ĐỊNH` — Tương phản tĩnh – động:** khi hình nền đổi nhanh (chuỗi clip, B-roll nhoè) thì chữ đứng yên làm trục; khi hình đứng (A-roll) thì chữ đổi. P04-A18, P08-A17, P11-A21.
- **M09 `MẶC ĐỊNH` — Mô-típ lặp:** chọn 1–2 mô-típ đồ hoạ cho cả video và lặp ≥ 3 lần, có leo thang (đường kẻ đỏ P11 ×3; bộ đếm P01 ×3 tăng 755K → 57 triệu; viên thuốc teal P07; khối pixel P03 ×6). Không thêm mô-típ mới ở mỗi cảnh — đây chính là điều anh chê "hiệu ứng na ná, chọn không thông minh": ít kiểu, lặp có chủ đích, mỗi lần có lý do.
- **M10 `TUỲ CHỌN` — Vị trí mang nghĩa:** đặt chữ/nhãn theo nghĩa của từ (LEFT ở trái, RIGHT ở phải, CENTER ở giữa — P07-A03; "required" trồi từ đáy — P05-A09). Anh ghi "hiệu ứng" đúng ở P07-A03.

## 5. Chuyển động theo lời nói

### 5.1 Đồng bộ chữ – tiếng

- **S01 `CỨNG` — Chữ hiện từng từ, khớp mốc bắt đầu của từ trong transcript: sớm 0–100 ms, không bao giờ trễ quá 100 ms.** Chốt: sớm 2 khung (67 ms). Đo: lệch ≤ 100–200 ms ở 10/10 video có lời, thường sớm hơn mốc whisper một chút (P01, P09 khớp ±100 ms). SKILL.md gốc ghi sớm 100–300 ms → chốt hẹp hơn.
- **S02 `CỨNG` — Cụm nhấn rơi đúng lúc nói từ đó** (không hiện trước cả câu). Phần tử đồ hoạ gắn với một từ (logo, nhãn, khung chọn, số) xuất hiện trong ≤ 300 ms quanh từ đó (P11-A04 logo đúng "Skims"; P03-A07 nhãn đúng "Mac mini"; P05-A12 cột chạm đỉnh đúng "scale").
- **S03 `CỨNG` — Chữ trên màn hình được BIÊN TẬP, không chép nguyên lời:** bỏ từ đệm ("like", "you know", "so", "and" → tiếng Việt: "ờ", "thì", "là", "kiểu như", "nói chung"); viết số bằng chữ số ("6 or 8" P05-A03, "$5,000" P05-A11); sửa từ nghe sai, viết đúng tên riêng (P11-A06 "Feastables", P09-A13); được viết rõ điều người nói chỉ ám chỉ ("that" → "followers" P01-A12). 9/10. KHÔNG được đổi nghĩa, không thêm ý người nói không nói.
- **S04 `MẶC ĐỊNH` — Câu là đơn vị của chữ, không phải cảnh:** khối chữ bắc qua điểm cắt, không reset khi hình đổi giữa câu (P09-A18, P08-A18, P06-A10, P07-A23).
- **S05 `MẶC ĐỊNH` — Hình đã có chữ thật thì bỏ chữ** (biển hiệu, logo): P04-A09.

### 5.2 Bảng quyết định: câu nói → cảnh

| Nếu câu nói là… | Dùng cảnh | Cách xử lý | Ví dụ |
|---|---|---|---|
| **Câu mở đầu video** | `HOOK` + `SPK` | cụm khoá cỡ hook; thẻ tên chạy song song | P06-A01, P09-A01 |
| **Số liệu / tiền / số lượng lớn** | `FS2`; hoặc số nổi trên `BODY` nếu < 1,5 s | số là chữ lớn nhất cảnh; bộ đếm "cán đích" dừng đúng số được nói; số có nguồn | P06-A06, P05-A11, P11-A22 |
| **Mốc năm / thời điểm** | số lăn trong `FS4`/`BODY`; hoặc `TRANS` thẻ chữ trơn | lăn chữ số 200–500 ms rồi đứng | P11-A17, P05-A12, P04-A03 |
| **Danh từ riêng** (người, thương hiệu, sản phẩm) | `FS4` (1 vật giữa) hoặc `BR2` (clip + tên + logo) | logo/ảnh THẬT bật ≤ 300 ms quanh lúc nói tên; tên người dùng giọng chữ khác | P11-A17, P11-A04, P04-A04 |
| **Vật cụ thể đang thấy trong clip** | `BR3` | khung chọn + nhãn | P08-A04 |
| **Liệt kê N mục** (N ≤ 4) | N nhãn/viên thuốc trên `BODY` hoặc `BR2`; N ví dụ có tên → N cảnh cùng khuôn | mỗi mục bật đúng lúc nói mục đó; cùng một khuôn cho mọi mục; đánh số nếu là ví dụ | P01-A15, P07-A17, P09-A11, P11-A04–A06 |
| **Hành động / cảnh nhìn thấy được, chuyện quá khứ** | `BR1` (cụm 2–5 clip) | clip khớp nghĩa đen + tâm trạng; chữ nhỏ, giữ qua điểm cắt | P07-A14, P11-A11, P08-A17 |
| **Ẩn dụ** ("mental peace", "pieces", "define you") | `FS3`/`FS4` ẩn dụ bằng vật thật; hoặc vật biến hình trên `BODY` | hình biến đổi theo diễn tiến câu; không chép lời bằng chữ to | P08-A07, P10-A13, P05-A14, P09-A17 |
| **Khái niệm trừu tượng / quan hệ** ("duplicate", "everyone will have…") | `FS4` nhiều nút | đường nối chụm về / toả ra 1 điểm | P06-A03, P03-A02 |
| **Hành động trên mạng, suy nghĩ "tìm cách"** | `FS3` giao diện thật; hoặc ô nhập liệu nhỏ trên `BODY` | chữ gõ dần vào ô | P06-A17, P11-A16, P11-A18 |
| **Bằng chứng / "tôi đã làm được"** | `FS3` (ảnh chụp thật, clip thật, bài báo thật) | 1 vật thật + trôi chậm | P01-A05, P09-A07, P11-A21 |
| **Phủ định / "không phải X"** | `BODY` | từ bị phủ định là cụm nhấn; 2 vế phủ định song song dùng cùng một giọng chữ, vế khẳng định dùng giọng khác | P10-A17, P08-A03, P07-A16 |
| **Câu trả lời 1 từ** ("Không.") | `BODY` | xoá sạch khối cũ, 1 chữ đậm ở tâm, dấu chấm màu nhấn | P07-A05 |
| **Câu bản lề / chuyển ý** ("nhưng thật ra", "đó là lúc", "ví dụ") | `BODY` với từ rẽ ý làm cụm nhấn; hoặc tiêu đề có đường kẻ; hoặc `TRANS` thẻ chuyển ý ≤ 1 s | đường kẻ đi trước chữ 100 ms; thẻ chuyển ý ≤ 2 lần/video | P01-A04, P11-A18, P11-A14, P11-A03 |
| **Từ gây bất ngờ / cảm xúc mạnh** | `BODY` + gạch chân | gạch chân vẽ 200 ms ngay sau từ | P11-A09 |
| **Câu chốt / mệnh lệnh / lời khuyên** | `BODY` đổi hẳn giọng chữ (chữ HOA đậm, thanh màu), hoặc A-roll thu thành thẻ (`FS3`) | đổi kiểu trình bày thay vì chỉ phóng to chữ | P01-A09, P01-A13, P09-A19, P05-A09 |
| **Câu hỏi tu từ** | thẻ câu hỏi nguyên văn trên `BODY` toàn cảnh, hoặc `BODY` | thẻ mở trái → phải 300 ms, chữ gõ; ≤ 1 lần | P10-A07 |
| **Trích lời người khác / lời giả lập** | `BR1` minh hoạ hoặc `FS3` giao diện tương ứng | vế trích dùng FONT_ACCENT | P09-A05, P06-A17, P11-A11 |
| **Câu "nói thêm bên lề"** | `FS3` (A-roll thu vào khung/TV) | tách khỏi A-roll chính | P01-A10 |
| **Câu dẫn dài, ít nghĩa** | `BODY` | chỉ chữ dẫn, KHÔNG nhấn; hoặc 1 từ/lần | P08-A06, P09-A09, P10-A14 |
| **Đổi người nói** | `SPK` (lần đầu) + vào nhoè → nét | thẻ tên 1 lần/người | P06-A04, P06-A05 |
| **Người nói ngừng ≥ 0,8 s** | cắt bỏ; hoặc `BR1`/cảnh người nghe ≤ 1 s | không giữ mặt đang im | P08-A02, P10-A04 |
| **Kết luận cuối / câu cuối** | `BODY` (khép vòng với hook) | lặp từ khoá + kiểu chữ của hook; giữ 0,6–0,9 s; cắt hết | P06-A28, P10-A17, P08-A22 |

- **S06 `CỨNG` — Câu không khớp dòng nào ở bảng trên → `BODY`.** Không tự nghĩ loại cảnh mới.
- **S07 `MẶC ĐỊNH` — Cảnh toàn màn hình không chép lại lời thoại bằng chữ to;** lời (nếu hiện) là tiêu đề nhỏ ở Y 19–36 % (P06-A17), hoặc không hiện (P01-A16, P03-A14).
- **S08 `MẶC ĐỊNH` — Từ khoá lặp có chủ đích:** từ chủ đề của video xuất hiện ≥ 2 lần với ĐÚNG một kiểu chữ ("Alcohol" ×3 P08; "artist" mở và kết P10; "unicorn" P11).
