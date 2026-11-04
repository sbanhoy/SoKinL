# CONTENT-SPEC — "TỪ VƯỢN ĐẾN NGƯỜI" (10 phút, Discovery style, tiếng Việt)

Dành cho **content-writer**. Đọc `CONTRACTS.md` trước. File này chốt nội dung; Lead duyệt G1.

## 0. Sản phẩm cần nộp
1. `facts.md` — bảng dữ kiện: mỗi con số/tên/mốc có URL Wikipedia + ngày truy cập (`2026-10-27`).
2. `data/script.json` — đúng schema CONTRACTS §2.1 (đủ 11 segment).
3. `data/shotlist.json` — flatten từ script.json (CONTRACTS §2.2).
4. `content-review.md` — bảng tự kiểm: số âm tiết từng segment, metrics humanize, mapping fact→câu, anchor list.
5. `scripts/content/check-humanize.py` — script kiểm tự động (chạy được, in JSON).

## 1. Ngân sách thời lượng & âm tiết (tổng phim = 600,0 s, 18000 frame @30fps)
Tốc độ đọc đo thật: **3,08 âm tiết/giây** (voz VieNeu "Thiền Tâm Đức"). Âm tiết = 1 token tiếng Việt (đếm bằng `len(text.split())`).

| # | id | kind | số | tiêu đề | video (s) | lời (s) | âm tiết (±8%) | shots |
|---|---|---|---|---|---|---|---|---|
| 1 | intro | intro | 0 | Lời mở | 15 | 14,0 | 43 | 3 |
| 2 | title | title | — | (title sequence) | 28 | 0 | 0 | 8 |
| 3 | ch1 | chapter | 1 | ĐỨNG DẬY | 68 | 66,0 | 203 | 12 |
| 4 | ch2 | chapter | 2 | BÀN TAY VÀ HÒN ĐÁ | 70 | 68,0 | 209 | 12 |
| 5 | ch3 | chapter | 3 | LỬA | 74 | 72,0 | 222 | 13 |
| 6 | ch4 | chapter | 4 | NGƯỜI ANH EM KHÁC LOÀI | 78 | 76,0 | 234 | 13 |
| 7 | ch5 | chapter | 5 | TRÍ TƯỞNG TƯỢNG | 78 | 76,0 | 234 | 13 |
| 8 | ch6 | chapter | 6 | ĐI KHẮP HÀNH TINH | 73 | 71,0 | 219 | 13 |
| 9 | ch7 | chapter | 7 | CHÚNG TA | 68 | 66,0 | 203 | 12 |
| 10 | outro | outro | — | Kết | 16 | 15,4 | 47 | 3 |
| 11 | credits | credits | — | Credit | 32 | 0 | 0 | 2 |
| | | | | **Tổng** | **600** | **524,4** | **1614** | **104** |

Ghi chú: `chapter` có 1,4 s chapter card (không lời) + 0,6 s tail; `intro` có 1 s lead. Vì vậy cột "lời" nhỏ hơn video.
Sai số âm tiết mỗi segment ±8%; tổng 1550–1680. **Không vượt 1700** (video sẽ dài quá 10:00).

## 2. Nội dung từng segment (beats + dữ kiện phải có + nguồn phải verify)

> Mọi dữ kiện dưới đây là **gợi ý của Lead** — content-writer **phải mở Wikipedia kiểm lại từng con số**, ghi URL vào
> facts.md; nếu Wikipedia ghi khác, **theo Wikipedia** và ghi chú. Không có nguồn = không được lên phim.

### intro — "Lời mở" (43 âm tiết, 3 shots)
Beat: mở bằng hình ảnh hộp sọ cổ nhất; 1 câu hook + 1 câu đặt câu hỏi lớn; kết bằng câu dẫn vào title.
Phải có: mốc ~7 triệu năm trước; địa điểm Chad (Trung Phi); ý "đứng thẳng trước, não lớn sau".
Shots: `kenburns` hộp sọ Sahelanthropus · `kenburns` ảnh chân dung/ảnh phục dựng · `card` chữ (SoKinL AI + tiêu đề nhỏ).
Nguồn: vi/en Wikipedia "Tiến hóa loài người", "Sahelanthropus".

### title — title sequence (0 lời, 8 shots)
Chữ trên hình: "7.000.000 NĂM" → "TỪ VƯỢN ĐẾN NGƯỜI" → "Một bộ phim tài liệu của SoKinL AI".
Shots: 6 `kenburns` ảnh cổ (Commons) + 2 `card` (title/subtitle). Không cần anchor.

### ch1 — "ĐỨNG DẬY" (203 âm tiết, 12 shots), 68 s
Turn: đứng thẳng **trước** khi có bộ não lớn — ngược trực giác.
Phải có (verify):
- Sahelanthropus tchadensis ~7 Ma, Chad, biệt danh Toumaï; lỗ chẩm (foramen magnum) lệch trước → gợi ý đi thẳng (còn tranh luận).
- Orrorin tugenensis ~6 Ma, Kenya ("Người thiên niên kỷ"), xương đùi gợi ý đi hai chân.
- Ardipithecus ramidus "Ardi" ~4,4 Ma, Ethiopia: khung chậu vừa đi vừa leo.
- Bàn chân/ngón chân còn thích nghi leo; so với tinh tinh.
Shots: 10 `kenburns` (hộp sọ Toumaï, ảnh phục dựng, bàn tay, rừng châu Phi cổ, Ardi…) + 1 `compare`
(hộp sọ tinh tinh vs hộp sọ hominin đầu tiên) + 1 `card` chuyển chương.
Nguồn: en/vi "Sahelanthropus", "Orrorin", "Ardipithecus ramidus", "Bipedalism", "Human evolution".

### ch2 — "BÀN TAY VÀ HÒN ĐÁ" (209 âm tiết, 12 shots), 70 s
Turn: công cụ đá xuất hiện trước Homo habilis; tay và mắt học cách "lập trình" vật chất.
Phải có:
- Australopithecus afarensis: Lucy AL 288-1, ~3,18 Ma, Hadar Ethiopia, ~40% bộ xương, cao ~1,07 m.
- Dấu chân Laetoli, Tanzania: 3,66 Ma, Mary Leakey 1978, ~3,6 m dấu chân của 3 cá thể đi song song.
- Oldowan ~2,6 Ma (Gona, Ethiopia): mảnh đá sắc cạnh.
- Homo habilis ~2,4–1,6 Ma, não ~600 cc (so với tinh tinh ~400 cc, người hiện đại ~1.350 cc).
Shots: 9 `kenburns` (Lucy, Laetoli, Oldowan, Homo habilis KNM-ER 1813…) + 1 `timeline` (mốc 7 Ma → 2 Ma) + 1
`compare` optional (não/hộp sọ) + 1 `card`.
Nguồn: "Australopithecus afarensis", "Lucy (Australopithecus)", "Laetoli", "Oldowan", "Homo habilis".

### ch3 — "LỬA" (222 âm tiết, 13 shots), 74 s
Turn: lửa không phải phát minh của Homo sapiens — nó có trước chúng ta rất lâu; nấu ăn làm cơ thể đổi hình.
Phải có:
- Homo erectus ~1,9 Ma; Turkana Boy (KNM-WT 15000) ~1,6 Ma, ~8–9 tuổi, cao ~1,6 m.
- Acheulean rìu tay ~1,7 Ma (hai mặt, đối xứng).
- Dmanisi (Georgia) ~1,85 Ma — di cốt người cổ nhất ngoài châu Phi.
- Bằng chứng lửa: Wonderwerk Cave (Nam Phi) ~1,0 Ma (tro + xương cháy); Gesher Benot Ya'aqov (Israel) ~790 ka hạt/đá cháy.
- Giả thuyết nấu ăn (Wrangham): hàm/răng nhỏ đi, ruột ngắn lại, năng lượng cho não.
Shots: 10 `kenburns` + 1 `map` (ra khỏi châu Phi lần đầu: Đông Phi → Dmanisi → Đông Á; mốc ~1,8 triệu năm) + 2 `card`.
Nguồn: "Homo erectus", "Turkana Boy", "Acheulean", "Dmanisi", "Wonderwerk Cave", "Control of fire by early humans", "Cooking hypothesis".

### ch4 — "NGƯỜI ANH EM KHÁC LOÀI" (234 âm tiết, 13 shots), 78 s
Turn: họ không tuyệt chủng hoàn toàn — họ còn trong gen của phần lớn người sống hôm nay.
Phải có:
- Neanderthal (Homo neanderthalensis) ~400–40 ka; phát hiện 1856 ở thung lũng Neander (Đức); não ~1.500 cc.
- Công cụ Mousterian; chôn cất (Shanidar Cave, Iraq); xương móng (hyoid) gợi ý khả năng nói.
- Denisovan: Denisova Cave (Siberia), mảnh xương ngón tay 2010, genome ~40 ka.
- Lai giống: người ngoài châu Phi ~1,5–2% DNA Neanderthal; Melanesia có thêm ~4–6% DNA Denisovan.
Shots: 10 `kenburns` (hộp sọ Neanderthal, phục dựng, hang, rìu Mousterian…) + 1 `timeline` (400 ka → 40 ka: 3 loài
chồng lấn) + 1 `compare` (hộp sọ Neanderthal vs người hiện đại) + 1 `card`.
Nguồn: "Neanderthal", "Denisovan", "Denisova Cave", "Shanidar Cave", "Archaic humans", "Interbreeding between archaic and modern humans".

### ch5 — "TRÍ TƯỞNG TƯỢNG" (234 âm tiết, 13 shots), 78 s
Turn: não người hiện đại không lớn hơn Neanderthal — nhưng chúng ta kể chuyện, vẽ biểu tượng, tin vào thứ không nhìn thấy.
Phải có:
- Jebel Irhoud (Maroc) ~315 ka — hộp sọ gần giống người hiện đại.
- Omo Kibish (Ethiopia) ~233 ka (verify số mới).
- Blombos Cave (Nam Phi): khắc ochre ~73 ka, chuỗi vỏ sò ~75 ka.
- Nghệ thuật hang: Sulawesi (Indonesia) ~51 ka (Leang Karampuang) / ~44 ka (Leang Bulu' Sipong 4); Chauvet (Pháp) ~36 ka.
- Ngôn ngữ phức tạp: giả thuyết, không khẳng định ngày chính xác.
Shots: 10 `kenburns` (Jebel Irhoud, Blombos, Chauvet, Sulawesi…) + 1 `compare` (hộp sọ Jebel Irhoud vs hiện đại) + 1
`timeline` (300 ka → 36 ka) + 1 `card`.
Nguồn: "Homo sapiens", "Jebel Irhoud", "Omo Kibish", "Blombos Cave", "Cave painting", "Chauvet Cave", "Sulawesi cave art".

### ch6 — "ĐI KHẮP HÀNH TINH" (219 âm tiết, 13 shots), 73 s
Turn: chúng ta không phải loài mạnh nhất — chỉ là loài đi xa nhất, và mang theo ngọn lửa.
Phải có:
- Ra khỏi châu Phi lần lớn ~60–70 ka (theo di truyền).
- Australia ~65 ka (Madjedbebe).
- Châu Âu ~45 ka; châu Mỹ ~15–16 ka qua Beringia (White Sands ~23 ka còn tranh luận — nếu nêu phải ghi rõ tranh luận).
- Nông nghiệp khởi đầu ~11.500 năm trước ở Lưỡi liềm Màu mỡ.
- Tuyệt chủng voi ma mút lông dài ở đảo Wrangel ~4.000 năm trước.
Shots: 10 `kenburns` + 1 `map` (hành trình toàn cầu: Đông Phi → Australia 65k → châu Âu 45k → châu Mỹ 15k) + 2 `card`.
Nguồn: "Early human migrations", "Out of Africa theory", "Madjedbebe", "Peopling of the Americas", "Neolithic Revolution", "Woolly mammoth".

### ch7 — "CHÚNG TA" (203 âm tiết, 12 shots), 68 s
Turn: 12.000 năm cuối chỉ là 0,2% thời gian của dòng họ — nhưng thay đổi nhiều hơn cả 7 triệu năm trước đó.
Phải có:
- Nông nghiệp → làng → thành phố: Çatalhöyük ~9.500–7.700 năm trước.
- Chữ viết ~5.200 năm trước (Sumer, Lưỡng Hà).
- Cách mạng công nghiệp ~1760 (Anh).
- Dân số thế giới 8 tỷ (11/2022).
- Não người hiện đại ~1.350 cc; DNA cổ còn trong chúng ta.
Kết: câu hỏi mở "10.000 năm nữa, hậu duệ của chúng ta sẽ nhìn lại chúng ta thế nào?" — dẫn outro.
Shots: 9 `kenburns` + 1 `timeline` (11.500 năm → 2026) + 2 `card`.
Nguồn: "Neolithic Revolution", "Çatalhöyük", "History of writing", "Industrial Revolution", "World population".

### outro — "Kết" (47 âm tiết, 3 shots)
Beat: trở lại hộp sọ đầu tiên; 2 câu kết đọng; tiết lộ: "câu chuyện này vẫn đang được viết".
Shots: 2 `kenburns` (hộp sọ → ảnh người hiện đại) + 1 `card` (logo SoKinL AI).

### credits — 32 s, 2 shots
`card`: logo SoKinL AI + "Nguồn hình ảnh & dữ kiện: Wikimedia Commons, Wikipedia" + "Chỉ dùng giấy phép PD/CC0/CC BY/CC BY-SA" + credit ngắn (không liệt kê 100 dòng; credit đầy đủ trong CREDITS.md).
`card`: dòng cuối "SoKinL AI — Làm video từ những gì bạn có." + URL editor.kimminso.com.

## 3. Luật viết (humanize / anti-AI — bắt buộc)
1. **Giọng kể chuyện trực tiếp**, ngôi thứ hai đan xen ("bạn", "chúng ta"), thì hiện tại khi kể hành động.
2. **Câu ngắn dài đan xen**: 40% câu ≤ 12 âm tiết; không câu nào > 45 âm tiết; độ lệch chuẩn độ dài ≥ 8.
3. **Chi tiết cụ thể thay vì tính từ**: tên đất, mốc năm, kích thước, mùi, âm thanh, cảm giác tay.
4. **Mỗi chương một turn** — nêu ở câu 1/3 cuối chương dưới dạng phát hiện, không dùng "bất ngờ là".
5. **Không** dùng các từ/cấu trúc AI (0 hit):
   không chỉ… mà còn · hãy cùng · chính là · điều kỳ diệu · phép màu · bí ẩn · hành trình kỳ thú · vô cùng ·
   tuyệt vời · đáng kinh ngạc · không thể tin nổi · mãi mãi · trang sử · dấu ấn · cánh cửa · mảnh ghép ·
   câu chuyện của chúng ta · kể từ đó · như chúng ta đã biết · hơn bao giờ hết · góp phần · tạo nên · mở ra ·
   minh chứng · sự kết hợp hoàn hảo · thay đổi cuộc chơi · bức tranh toàn cảnh · chìa khoá · nguồn cảm hứng.
   Đồng thời 0 hit trong `~/.claude/skills/ds-viet-writing/references/cliches-vi.txt`.
6. **Tối đa 1 câu hỏi tu từ mỗi chương**; không dùng gạch ngang dài quá 1 lần/100 âm tiết.
7. **Không lặp mở đầu câu**: 3 câu liên tiếp không cùng từ mở đầu.
8. **Không dùng tên Latin trong `narration`**; tên khoa học để trong `caption` overlay (render lấy từ `caption` field của shot).
9. Số viết bằng chữ ("chín nghìn năm trăm" — TTS-safe). Riêng năm lớn có thể dùng "năm 2022" (đọc được).
10. Đoạn chuyển chương: câu cuối chương này móc sang chương sau; câu đầu chương sau trả lời/kéo dài.
11. `narration` của segment = **một chuỗi liền**, phân cách câu bằng dấu chấm; không xuống dòng giữa câu; không markdown.
12. Giọng nam kể chuyện, không "chúng ta hãy", không rao giảng đạo đức; kết bằng hình ảnh, không bằng bài học.

Ví dụ giọng đúng:
> "Bảy triệu năm trước, ở chỗ mà ngày nay là sa mạc Chad, một sinh vật bé xíu đã đứng dậy. Hộp sọ nó chỉ lớn hơn
> nắm tay người lớn một chút. Nhưng ở đáy sọ có một chi tiết nhỏ: lỗ chẩm lệch về phía trước. Cái đầu được giữ
> thẳng trên cột sống."

## 4. Shot & anchor
- `anchor` = 4–8 từ đầu tiên của đoạn lời shot đó phủ, **copy nguyên văn từ narration**, duy nhất trong segment.
- Tổng `durationSec` của shots mỗi segment = "video (s)" ở bảng trên (sai số ±1 s). Render sẽ co giãn theo audio thật.
- `imageQuery` viết **tiếng Anh**, cụ thể cho Commons, có gợi ý loại ảnh:
  `"Sahelanthropus tchadensis skull reconstruction"`, `"Laetoli footprints fossil"`, `"Lucy Australopithecus skeleton"`,
  `"Oldowan stone tools"`, `"Homo erectus Turkana Boy skeleton"`, `"Acheulean hand axe"`, `"Wonderwerk Cave excavation"`,
  `"Neanderthal skull La Chapelle-aux-Saints"`, `"Neanderthal reconstruction museum"`, `"Denisova Cave"`,
  `"Jebel Irhoud skull"`, `"Blombos Cave ochre engraving"`, `"Chauvet Cave painting horse"`, `"Sulawesi cave painting"`,
  `"early human migration map"`, `"Çatalhöyük reconstruction"`, `"Sumerian cuneiform tablet"`, `"woolly mammoth"`.
- `camera`: `push-in` | `pull-out` | `pan-left` | `pan-right` | `tilt-up` | `tilt-down` | `slow-pan`. Mỗi chương đa dạng, không 3 shot liên tiếp cùng camera.
- `focus`: [x,y] trong 0..1 — tâm điểm zoom (mặt/hộp sọ thường 0.5,0.4).
- Ảnh chân dung phục dựng nên xen với ảnh hiện vật (hộp sọ, công cụ, hang, bản đồ) — tỉ lệ ~40/60.
- Special scenes (bắt buộc, đúng số lượng):
  - `timeline` ch2, ch4, ch5, ch7 (4 shot) — `sceneData.markers` 5–7 mốc, `label` + `year` ngắn ≤ 28 ký tự.
  - `map` ch3, ch6 (2 shot) — `sceneData.routes` 3–4 route, mỗi route `{from,to,year}` (render có gazetteer sẵn).
  - `compare` ch1, ch4, ch5 (3 shot) — `sceneData.left/right = {imageQuery,label,sub}`.
- `card` shots: `cardTitle` + `cardSub` ngắn.

## 5. `facts.md` (bắt buộc)
Bảng markdown: `| ID | Dữ kiện | Giá trị trên phim | Nguồn (URL Wikipedia) | Ngày |`. Mỗi câu có số/tên trong phim phải có
dòng tương ứng; script ghi `factIds` ở `content-review.md` (ánh xạ câu → fact). Nếu không verify được → **bỏ**, không
đoán.

## 6. Tự kiểm (chạy trước khi báo Lead)
```bash
python3 scripts/content/check-humanize.py --script data/script.json --cliches ~/.claude/skills/ds-viet-writing/references/cliches-vi.txt
# in JSON: syllables/segment, banned hits, cliche hits, sentence stats, anchors valid, total duration estimate
```
Điều kiện PASS: tổng âm tiết 1550–1680; 0 banned; 0 cliché; anchor 100% có trong narration & duy nhất; mỗi segment
≥ 2 shots; shots `durationSec` khớp bảng; có đủ 4 timeline + 2 map + 3 compare; không shot nào `imageQuery` rỗng
(trừ card/timeline). Ghi kết quả vào `content-review.md`.
