# CONTENT-REVIEW — "TỪ VƯỢN ĐẾN NGƯỜI" (G1)

Ngày: 2026-10-27 · Người làm: content-writer · Máy kiểm: `scripts/content/check-humanize.py` · **KẾT QUẢ: PASS**

Lệnh tự kiểm:
```bash
python3 scripts/content/check-humanize.py --script data/script.json \
  --cliches ~/.claude/skills/ds-viet-writing/references/cliches-vi.txt
# → PASS, 0 lỗi, 0 cảnh báo
```

## 1. Ngân sách âm tiết & thời lượng

| # | id | kind | video (s) | lời (s) | âm tiết thực | ngân sách | lệch | shots | duration thực |
|---|---|---|---|---|---|---|---|---|---|
| 1 | intro | intro | 15 | — | **43** | 43 | +0.0% | 3 | 15 |
| 2 | title | title | 28 | — | **0** | 0 | +0.0% | 8 | 28 |
| 3 | ch1 | chapter | 68 | — | **206** | 203 | +1.5% | 12 | 68 |
| 4 | ch2 | chapter | 70 | — | **212** | 209 | +1.4% | 12 | 70 |
| 5 | ch3 | chapter | 74 | — | **224** | 222 | +0.9% | 13 | 74 |
| 6 | ch4 | chapter | 78 | — | **237** | 234 | +1.3% | 13 | 78 |
| 7 | ch5 | chapter | 78 | — | **222** | 234 | -5.1% | 13 | 78 |
| 8 | ch6 | chapter | 73 | — | **214** | 219 | -2.3% | 13 | 73 |
| 9 | ch7 | chapter | 68 | — | **206** | 203 | +1.5% | 12 | 68 |
| 10 | outro | outro | 16 | — | **47** | 47 | +0.0% | 3 | 16 |
| 11 | credits | credits | 32 | — | **0** | 0 | +0.0% | 2 | 32 |
| | **Tổng** | | **600** | | **1611** | 1614 | -0.2% | **104** | **600** |

→ Tổng **1611 âm tiết** nằm trong dải FINAL Lead chốt **1555–1615**, dưới trần timeline 1.640; tổng duration 600s = 18.000 frame @30fps.

## 2. Metrics humanize

| Metric | Kết quả | Ngưỡng | Trạng thái |
|---|---|---|---|
| Tổng âm tiết | 1611 | 1555–1615 (Lead) / 1550–1680 (spec) | PASS |
| Số câu | 108 | — | — |
| Độ dài câu trung bình | 14.92 | 14–18 (Lead gate G1) | PASS |
| Độ lệch chuẩn | 7.03 | ≥ 7 | PASS |
| Câu dài nhất | 40 | ≤ 45 | PASS |
| Tỉ lệ câu ≤ 12 âm tiết | 39.8% | ~40% | PASS |
| Tỉ lệ câu ≥ 18 âm tiết | 32.4% | ≥ 20% | PASS |
| Banned phrase | 0 | 0 | PASS |
| Cliché (`cliches-vi.txt`, 76 mục) | 0 | 0 | PASS |
| Câu hỏi tu từ | 3 (ch2, ch3, ch7 — mỗi chương 1) | ≤1/chương | PASS |
| Gạch ngang dài | 0 | ≤ 16 | PASS |
| Anchor hợp lệ | 94/94 (0 lỗi) | 100% | PASS |
| Shot | 104 | 104 | PASS |
| Scene kinds | kenburns 79 · card 16 · timeline 4 · map 2 · compare 3 | 4 timeline + 2 map + 3 compare | PASS |

## 3. Mapping fact → câu trên phim

Mọi con số/tên/mốc trong narration đều có dòng trong `facts.md` (cùng ID). Số nào Wikipedia không xác nhận đã bị bỏ/soften trước khi lên phim.

| Segment | Câu trên phim (rút gọn) | Fact |
|---|---|---|
| intro | Bảy triệu năm trước | F02 |
| intro | Hộp sọ nó lớn hơn nắm tay | F04 |
| intro | trước khi bộ não kịp lớn | F01 |
| ch1 | Cái sọ này nằm ở Trung Phi | F02 |
| ch1 | mảnh sọ ấy còn bị bóp méo | F03 |
| ch1 | có một lỗ nằm lệch về phía trước | F03 |
| ch1 | vẫn còn người phản đối | F03 |
| ch1 | Sáu triệu năm trước, một mẩu xương đùi | F05 |
| ch1 | phần đầu xương đùi đã xoay | F05 |
| ch1 | Bốn phẩy bốn triệu năm trước, ở Ethiopia | F06 |
| ch1 | Khung chậu của nó vừa đủ | F06 |
| ch1 | Nó sống trong rừng | F07 |
| ch1 | đứng thẳng đã có trước bộ não lớn | F01 |
| ch2 | Ba phẩy hai triệu năm trước | F08 |
| ch2 | bốn mươi phần trăm bộ xương | F08 |
| ch2 | Cao một mét một | F08 |
| ch2 | ngón tay cong | F09 |
| ch2 | Ba phẩy bảy triệu năm trước, ở Tanzania | F10 |
| ch2 | Vệt dài hai mươi bốn mét | F11 |
| ch2 | Mary Leakey đào chỗ đó | F10 |
| ch2 | Đá. Ở Gona, Ethiopia | F12 |
| ch2 | công cụ đá có trước cái tên người khéo tay | F01 |
| ch2 | Bảy triệu năm xuống còn hai phẩy sáu | F12 |
| ch3 | mũi đã nhô ra | F15 |
| ch3 | Nam Phi, có một cái sọ khoảng hai triệu năm tuổi | F15 |
| ch3 | Một cậu bé chết bên hồ ở Kenya | F16 |
| ch3 | một trăm lẻ tám mảnh, cao một mét năm mươi tư | F16 |
| ch3 | rìu đá hai mặt | F17 |
| ch3 | Một phẩy tám triệu năm trước, họ tới Dmanisi | F18 |
| ch3 | Trong hố đó có mấy cái sọ nhỏ | F18 |
| ch3 | hang Wonderwerk, Nam Phi, khoảng một triệu năm trước | F19 |
| ch3 | Tro nằm sâu trong hang | F19 |
| ch3 | hạt và đá cháy đã bảy trăm chín mươi nghìn năm | F20 |
| ch3 | Răng hàm nhỏ dần, ruột ngắn lại | F21 |
| ch3 | Rồi ai đó để miếng thịt rơi vào lửa | F21 |
| ch4 | Năm một nghìn tám trăm năm mươi sáu | F22 |
| ch4 | Hộp sọ của họ lớn hơn hộp sọ chúng ta | F23 |
| ch4 | Cơ thể chắc, ngắn, chịu lạnh | F24 |
| ch4 | Họ sống ở châu Âu và Tây Á | F24 |
| ch4 | mảnh mỏng, nhỏ, gọn | F25 |
| ch4 | Họ chôn người chết | F25 |
| ch4 | phấn hoa nằm quanh một bộ xương | F26 |
| ch4 | Xương móng của họ | F25 |
| ch4 | Năm hai nghìn mười, trong một hang bên Xi-bia | F27 |
| ch4 | giữ DNA của một nhóm người khác: Denisovan | F27 |
| ch4 | Neanderthal cùng Denisovan không hề biến mất | F28 |
| ch4 | một đến hai phần trăm | F28 |
| ch4 | bốn đến sáu phần trăm | F28 |
| ch4 | bạn có thể mang một phần trong đó | F28 |
| ch4 | Họ để lại gen trong phần lớn người | F28 (markers timeline: F29, F24, F30, F31, F35) |
| ch5 | Ba trăm mười lăm nghìn năm trước | F30 |
| ch5 | Hai trăm ba mươi ba nghìn năm trước | F31 |
| ch5 | Bảy mươi ba nghìn năm trước, ở Nam Phi | F32 |
| ch5 | khắc lên chín đường | F32 |
| ch5 | chuỗi vỏ sò nhỏ | F32 |
| ch5 | Bốn mươi lăm nghìn năm trước, trên đảo Sulawesi | F33 |
| ch5 | Ba mươi lăm nghìn năm trước, ở Pháp | F34 |
| ch5 | Não của chúng ta không lớn hơn Neanderthal | F14, F23 |
| ch6 | Bảy mươi nghìn năm trước, một nhóm nhỏ | F35 |
| ch6 | chưa tới một nghìn người | F35 |
| ch6 | Sáu mươi lăm nghìn năm trước | F36 |
| ch6 | người ta đã ở trong các hang đá nước Đức | F37 |
| ch6 | Khoảng mười lăm nghìn năm trước, có người qua Beringia | F38 |
| ch6 | eo đất từng nối Xi-bia với Alaska | F38 |
| ch6 | Mười một nghìn năm trước, ở Lưỡi liềm Màu mỡ | F39 |
| ch6 | Lúa mì và lúa mạch | F39 |
| ch6 | Voi ma mút còn sống tới bốn nghìn năm trước | F40 |
| ch7 | Mười một nghìn năm trước, người ta bắt đầu ở lại một chỗ | F39 |
| ch7 | Chín nghìn năm trăm năm trước, ở Thổ Nhĩ Kỳ | F41 |
| ch7 | sống gần hai nghìn năm | F41 |
| ch7 | Nhà sát nhà, không có đường phố | F41 |
| ch7 | Năm nghìn hai trăm năm trước, ở Lưỡng Hà | F42 |
| ch7 | Dấu đầu tiên là số | F42 |
| ch7 | Năm một nghìn bảy trăm sáu mươi | F43 |
| ch7 | Từ một tỷ người lên tám tỷ | F44 |
| ch7 | ba trăm nghìn năm để chạm một tỷ người | F44 |
| ch7 | Tháng mười một năm hai nghìn không trăm hai mươi hai | F44 |
| ch7 | một nghìn ba trăm ba mươi phân khối | F14 |
| ch7 | không phẩy hai phần trăm | F45 |
| outro | vết nứt nhỏ ở đáy sọ | F02 |

*Ngoài bảng trên: `captions` (overlay) chứa tên khoa học + niên đại (Sahelanthropus tchadensis, Ardipithecus ramidus, ARA-VP 6/500…, KNM-WT 15000, DNH 134, Mousterian, Shanidar, Denisova Cave, Jebel Irhoud, Omo Kibish 1, Blombos Cave, Leang Tedongnge, Chauvet Cave, Çatalhöyük, Lưỡi liềm Màu mỡ, đảo Wrangel…) lấy từ cùng các nguồn F02–F42; tên Latin chỉ nằm trong `caption`, không nằm trong narration.*

## 4. Danh sách anchor (94 anchor, 1 shot/đoạn lời, duy nhất trong segment)

**intro** — 3 shots
- `intro-s01` — "Bảy triệu năm trước, ở phía"
- `intro-s02` — "Hộp sọ nó lớn hơn nắm"
- `intro-s03` — "Vậy mà cái đầu đã giữ"

**title** — không lời (8 shots: kenburns, kenburns, kenburns, kenburns, kenburns, kenburns, card, card)

**ch1** — 12 shots
- `ch1-s01` — "Cái sọ này nằm ở Trung"
- `ch1-s02` — "Nó có từ bảy triệu năm"
- `ch1-s03` — "Mặt dẹt, hàm răng hình chữ"
- `ch1-s04` — "Nhưng ở đáy sọ, chỗ cột"
- `ch1-s05` — "Nếu đúng vậy thì nó đã"
- `ch1-s06` — "Sáu triệu năm trước, một mẩu"
- `ch1-s07` — "Mấy mảnh xương chỉ đủ để"
- `ch1-s08` — "Bốn phẩy bốn triệu năm trước,"
- `ch1-s09` — "Khung chậu của nó vừa đủ"
- `ch1-s10` — "Nó sống trong rừng, chứ không"
- `ch1-s11` — "Đặt cạnh hộp sọ tinh tinh,"
- `ch1-s12` — "Khi hai tay trống ra, chúng"

**ch2** — 12 shots
- `ch2-s01` — "Ba phẩy hai triệu năm trước,"
- `ch2-s02` — "Cao một mét một. Hai chân"
- `ch2-s03` — "Nó vẫn leo, dù đã đứng"
- `ch2-s04` — "Ba phẩy bảy triệu năm trước,"
- `ch2-s05` — "Dấu chân in xuống, rồi khô"
- `ch2-s06` — "Vệt dài hai mươi bốn mét,"
- `ch2-s07` — "Mary Leakey đào chỗ đó năm"
- `ch2-s08` — "Đá. Ở Gona, Ethiopia, những mảnh"
- `ch2-s09` — "Ai đập đá đầu tiên?"
- `ch2-s10` — "Không phải người hiện đại, cũng"
- `ch2-s11` — "Bảy triệu năm xuống còn hai"
- `ch2-s12` — "Đến một lúc, có thứ gì"

**ch3** — 13 shots
- `ch3-s01` — "Hai triệu năm trước, chân đã"
- `ch3-s02` — "Ở Nam Phi, có một cái"
- `ch3-s03` — "Một cậu bé chết bên hồ"
- `ch3-s04` — "Bộ xương còn gần nguyên vẹn:"
- `ch3-s05` — "Người lớn lúc đó đã biết"
- `ch3-s06` — "Có người rời châu Phi từ"
- `ch3-s07` — "Một phẩy tám triệu năm trước,"
- `ch3-s08` — "Trong hố đó có mấy cái"
- `ch3-s09` — "Lửa có từ đâu?"
- `ch3-s10` — "Bằng chứng nằm trong hang Wonderwerk,"
- `ch3-s11` — "Răng hàm nhỏ dần, ruột ngắn"
- `ch3-s12` — "Rồi ai đó để miếng thịt"
- `ch3-s13` — "Nhưng lửa không thuộc riêng một"

**ch4** — 13 shots
- `ch4-s01` — "Năm một nghìn tám trăm năm"
- `ch4-s02` — "Họ gọi những người đó là"
- `ch4-s03` — "Hộp sọ của họ lớn hơn"
- `ch4-s04` — "Cơ thể chắc, ngắn, chịu lạnh."
- `ch4-s05` — "Họ đẽo đá theo cách riêng:"
- `ch4-s06` — "Họ chôn người chết."
- `ch4-s07` — "Trong một hang đá ở Tây"
- `ch4-s08` — "Xương móng của họ gần giống"
- `ch4-s09` — "Năm hai nghìn mười, trong một"
- `ch4-s10` — "Mảnh xương bé xíu ấy giữ"
- `ch4-s11` — "Rồi người ta so gen, và"
- `ch4-s12` — "Họ để lại gen trong phần"
- `ch4-s13` — "Nhưng ở lại trong gen chưa"

**ch5** — 13 shots
- `ch5-s01` — "Ba trăm mười lăm nghìn năm"
- `ch5-s02` — "Hai trăm ba mươi ba nghìn"
- `ch5-s03` — "Hai cái sọ ấy gần như"
- `ch5-s04` — "Bảy mươi ba nghìn năm trước,"
- `ch5-s05` — "Đó là bức vẽ trừu tượng"
- `ch5-s06` — "Trong cùng hang ấy, người ta"
- `ch5-s07` — "Xâu lại, rồi đeo lên người."
- `ch5-s08` — "Bốn mươi lăm nghìn năm trước,"
- `ch5-s09` — "Ba mươi lăm nghìn năm trước,"
- `ch5-s10` — "Muốn vẽ vậy phải có lửa,"
- `ch5-s11` — "Não của chúng ta không lớn"
- `ch5-s12` — "Từ ba trăm nghìn năm trước"
- `ch5-s13` — "Và khi đã kể được, người"

**ch6** — 13 shots
- `ch6-s01` — "Bảy mươi nghìn năm trước, một"
- `ch6-s02` — "Họ đi men theo bờ biển,"
- `ch6-s03` — "Sáu mươi lăm nghìn năm trước,"
- `ch6-s04` — "Không có bản đồ, chỉ có"
- `ch6-s05` — "Đường đi chia nhiều nhánh, mỗi"
- `ch6-s06` — "Rồi châu Âu: bốn mươi lăm"
- `ch6-s07` — "Rồi tới châu Mỹ."
- `ch6-s08` — "Khoảng mười lăm nghìn năm trước,"
- `ch6-s09` — "Băng tan, nước dâng, con đường"
- `ch6-s10` — "Mười một nghìn năm trước, ở"
- `ch6-s11` — "Voi ma mút còn sống tới"
- `ch6-s12` — "Chúng ta không mạnh nhất, chúng"
- `ch6-s13` — "Đi xa rồi, chúng ta dừng"

**ch7** — 12 shots
- `ch7-s01` — "Mười một nghìn năm trước, người"
- `ch7-s02` — "Chín nghìn năm trăm năm trước,"
- `ch7-s03` — "Nhà sát nhà, không có đường"
- `ch7-s04` — "Năm nghìn hai trăm năm trước,"
- `ch7-s05` — "Dấu đầu tiên là số: mấy"
- `ch7-s06` — "Năm một nghìn bảy trăm sáu"
- `ch7-s07` — "Từ một tỷ người lên tám"
- `ch7-s08` — "Tháng mười một năm hai nghìn"
- `ch7-s09` — "Bộ não của bạn bây giờ"
- `ch7-s10` — "Mười một nghìn năm, năm nghìn"
- `ch7-s11` — "Mười hai nghìn năm cuối chỉ"
- `ch7-s12` — "Vậy mười nghìn năm nữa, hậu"

**outro** — 3 shots
- `outro-s01` — "Quay lại cái sọ đầu tiên,"
- `outro-s02` — "Tất cả bắt đầu từ một"
- `outro-s03` — "Câu chuyện này vẫn đang được"

**credits** — không lời (2 shots: card, card)

## 5. Tự kiểm G1 (theo CONTENT-SPEC §6 + góp ý Lead)

- [x] Tổng âm tiết 1611 ∈ 1555–1615
- [x] 0 banned phrase (đã bỏ "không chỉ"; quét lại 30 cụm CONTENT-SPEC §3.5)
- [x] 0 cliché theo `~/.claude/skills/ds-viet-writing/references/cliches-vi.txt`
- [x] 94/94 anchor: 4–8 từ, copy nguyên văn từ narration, duy nhất trong segment
- [x] Mỗi segment ≥2 shots; đúng 104 shots; 4 timeline (ch2/ch4/ch5/ch7) + 2 map (ch3/ch6) + 3 compare (ch1/ch4/ch5)
- [x] durationSec mỗi segment khớp bảng CONTENT-SPEC §1 (±1s); tổng 600,0 s = 18.000 frame
- [x] Không shot kenburns/map/compare nào thiếu imageQuery; card đủ cardTitle/cardSub ≤40 ký tự; sceneData đủ markers/routes/left-right
- [x] title + credits: narration = ""; số viết bằng chữ; 0 tên Latin trong narration
- [x] mean 14.92 / stdev 7.03 / ≥18 âm tiết 32% — đạt gate G1 của Lead

**Kết luận: PASS — sẵn sàng cho audio-dev synth take & timeline, media-scout lấy ảnh, render-dev dựng composition.**
