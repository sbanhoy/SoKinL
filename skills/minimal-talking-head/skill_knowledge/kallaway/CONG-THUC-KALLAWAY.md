# Công thức Kallaway, rút từ 20 reel (Opus, 05/12/2026)

Mục đích: học **cái gì làm người xem ở lại** và cách đem sang Kin (tài chính cá nhân, tiếng Việt), không chép giao diện.

**Nguồn số liệu (chạy lại được):**
- `python3 scripts/phan_tich.py` → `scripts/so_lieu_cong_thuc.json` (lời whisper + nhãn cảnh `nhan.jsonl` đã áp `sua.json` + Kin v3).
- `python3 scripts/lang.py` → `scripts/lang.json` (khoảng lặng đo trên âm thanh, thô).
- Mốc nhịp (hook xong, đặt tên, lời hứa, gom, CTA) là **nhãn tay** của Opus trong `scripts/nhip_tay.json`, mỗi mốc là giây đầu dòng tương ứng trong `loi/all.txt`, kiểm lại được.

**Nhãn độ chắc:** CHẮC = ≥ 12/20 reel · HAY GẶP = 6-11/20 · HIẾM = < 6/20. Trích dẫn `reel @ mm:ss` theo `loi/all.txt`.

Mẫu: 20 reel, dài trung vị 90,7 s (33,2-134,2). 15 reel kiểu "dạy một khung", 2 giới thiệu công cụ, 1 tin tức, 1 clip podcast (`De15DVxN10c`), 1 clip nói tự do (`DgJoQL2BlwV`).

---

## 1. Khung nhịp (đo từ dữ liệu)

| # | Nhịp | Làm gì | Mốc (trung vị, khoảng) | Có ở | Nhãn | Bằng chứng |
|---|---|---|---|---|---|---|
| 1 | **HOOK** | 1 câu: chủ đề + kết quả/mức độ | hook xong 4,05 s (3,0-6,5); ≤ 5 s ở 17/20; câu đầu xong 3,68 s, 13,5 từ | 20/20 | CHẮC | `Dfc59rPsETD @ 00:00.0`, `DfmjvZ4MN6e @ 00:00.0` |
| 2 | **KHOÁ** (lock-in) | 1-2 câu ngay sau hook: đặt tên khung, hứa kết quả, hoặc khoe uy tín | có ít nhất một trong ba ở ≤ 8 s: 16/20 | 16/20 | CHẮC | `De_5mQ0R8PE @ 00:04.0` "This is called the triple hook method" → `@ 00:05.7` "it will hypnotize a viewer" |
| 2a | ↳ đặt tên khung | "It's called X" | 3,9 s (3,3-5,1) | 11/20 | HAY GẶP | `De1qb_cRtbO @ 00:03.3` "It's called the story ladder" |
| 2b | ↳ lời hứa | "if you do this right, …" | 5,1 s (3,0-19,4) | 13/20 | CHẮC | `DfHxna7R17Q @ 00:04.7` |
| 2c | ↳ uy tín trong 10 s | "I have two million followers" | — | 4/20 | HIẾM | `DfR434rRxcI @ 00:04.9`, `DfN6UEfuvQZ @ 00:04.2` |
| 3 | báo trước số phần | "five levels", "three elements" | 10,9 s (4,8-20,9) | 5/20 | HIẾM | `DfmjvZ4MN6e @ 00:10.9`, `DgSlEnvsDRk @ 00:20.9` |
| 4 | **THÂN** | vào nội dung đầu tiên | 9,75 s (3,0-27,6); ≤ 12 s ở 17/20 | 20/20 | CHẮC | `DfFWzxGxWWH @ 00:10.0` "Number one is…" |
| 4a | ↳ chia bước đánh số | ≥ 2 mốc "step/number/phase/first…" | khoảng giữa 2 bước 18,4 s (1,4-43,6; n = 34) | 11/20 | HAY GẶP | `De1qb_cRtbO @ 00:11.9 / 00:27.4 / 00:43.2 / 01:01.9 / 01:23.7` |
| 5 | **MÓC LẠI** trong thân | xem §3 | vị trí trung vị 41 % thời lượng | 14/20 | CHẮC | `DfXMwncxfPu @ 00:31.6` "Now here's the interesting part" |
| 6 | **GOM** | 1 câu tóm khung / bài học | 78 % thời lượng (45-96 %) | 17/20 | CHẮC | `DfCoW_VRgNI @ 01:44.8` "Those four steps combine together…" |
| 7 | **CTA** | "Comment <từ> and I'll send…" | bắt đầu ở 87,7 % (71-93 %), dài 12,5 s (3,9-19,9) | 17/20 | CHẮC | `DfFWzxGxWWH @ 01:32.8` |

**Vì sao chạy được (diễn giải của em, không phải số đo):** hook bán *kết quả* chứ không bán *chủ đề*; câu khoá biến lời hứa thành một "vật" có tên (khung, phương pháp) nên người xem có cái để chờ; thân đánh số cho người xem biết mình đang ở đâu và còn bao nhiêu; câu gom trả nợ lời hứa đầu bài rồi mới xin hành động.

**Anh ấy NÓI và anh ấy LÀM có khớp không:**
- Nói "lock-in zone, 2-3 câu ngay sau hook" (`DfzlY0XMeeN @ 00:04.0`) → làm: 16/20. **Khớp.**
- Nói "body block, re-hook, body block, re-hook" (`DfzlY0XMeeN @ 00:09.7`) → câu móc lại kiểu "here's…" rõ ràng chỉ 4/20; nếu tính mọi thiết bị giữ chân (§3) thì 14/20. **Khớp lỏng:** móc lại thường là câu nhấn mạnh hoặc ví dụ, ít khi là câu "đây mới là phần hay".
- Nói "context phải có ngay câu đầu" (`De_5mQ0R8PE @ 00:19.8`) → câu đầu có từ chủ đề: 19/20. **Khớp.**
- Nói "contrarian snapback" là bước kiếm tiền (`De_5mQ0R8PE @ 01:27.7`) → 0/20 reel có "but" trong 10 s đầu. **Không khớp:** hook của chính anh ấy là context + lean (lời hứa cực đại), cú đảo chiều nằm trong thân.
- Nói "proof anchor" bắt buộc (`DfmjvZ4MN6e @ 01:04.4`) → uy tín trong 10 s đầu chỉ 4/20; có uy tín ở bất kỳ đâu 7/20. **Không khớp** với các reel dạy nghề; proof thường là ví dụ chứ không phải khoe số.

---

## 2. Hook: 20 câu mở, 8 kiểu

Câu đầu (nguyên văn) và loại hình của cảnh đầu (`types_first3`). Mã cảnh theo `the-phan-loai.md`.

| Kiểu | n/20 | Câu mở (nguyên văn) | Cảnh đầu |
|---|---|---|---|
| **CÁCH LÀM** "This is how / Here's how to <kết quả>" | 6 | `De1qb_cRtbO` "This is how you get people truly addicted to your storytelling." · `De_5mQ0R8PE` "Here's how to write a hook so good it is scientifically impossible to skip." · `Df4rQ4IM-S1` "Here's how to plan your next 60 days of content as a business owner." · `DfCoW_VRgNI` "This is how to get people addicted to your storytelling, even if you talk about super boring topics." · `Dfc59rPsETD` "Here's how to write a hook so good, it is basically unskippable." · `DgVAw6Ns5r0` "This is how to turn Claude into an expert level storyteller." | 01, 02, 15, 12, 05, 02 |
| **NHẤT** "This is the best / ultimate / easiest X" | 5 | `DfHxna7R17Q` "This is the ultimate storytelling hack for educational content." · `DfPXiP0RhNl` "This is the best database in the world for short form video references." · `DfZmV6px5n3` "This is the easiest way to use AI to find new content formats." · `DfzlY0XMeeN` "This is the ultimate script writing format for short form video." · `DgKyckoxQfg` "This is the best storytelling hack for educational content." | 03, 01, 10, 05, 03 |
| **NẾU MUỐN** "If you want <kết quả>, this is the only/best…" | 3 | `DfN6UEfuvQZ` "If you want to grow faster on social media, there are only three things that actually matter." · `DfR434rRxcI` "If you wanna grow faster with your content, this is the best approach to quality versus quantity." · `DgSlEnvsDRk` "If you want to get people truly addicted to your content, this is the only framework you should use." | 04, 07+A0, 04 |
| **CHỈ CẦN N** "These are the only N things you need" | 2 | `DfFWzxGxWWH` "These are the only six words you need to make your hooks impossible to skip." · `DfmjvZ4MN6e` "These are the only three things you need in your hook if you want your videos to drive more sales." | 02, 05 |
| **TIN MỚI** (người có quyền vừa nói gì) | 1 | `DfXMwncxfPu` "The CEO of Instagram just gave the entire playbook for how to hack the algorithm in 2026." | 01, 06 |
| **XU HƯỚNG** (cái này đang thắng) | 1 | `DfUhxJqxLxP` "Storytelling content like these is outperforming everything else." | 07, A0 |
| **Ý KIẾN** (khẳng định mạnh) | 1 | `De15DVxN10c` "The beauty of YouTube, why YouTube's the goat, is because…" | 99, A0, 02 |
| **BÍ MẬT** (chưa nói ở đâu) | 1 | `DgJoQL2BlwV` "I don't think I've talked about this anywhere." | A0, A0, 01 |

**Điểm chung đo được ở câu đầu:**
- Có từ chủ đề (hook, story, content, social media…): **19/20 CHẮC**.
- Có từ cực đại (best, only, ultimate, easiest, impossible, truly…): **17/20 CHẮC**.
- Có "you/your": 9/20 HAY GẶP. Có con số: 5/20 HIẾM.
- Câu đầu xong lúc trung vị 3,68 s; **cảnh đầu giữ nguyên suốt hook ở 15/20 (CHẮC)**, nhát cắt đầu tiên rơi trong ±0,5 s quanh cuối câu đầu ở 10/20.
- Cảnh đầu **là đồ hoạ, không phải mặt đầy khung**: chỉ 1/20 mở bằng A0 (`DgJoQL2BlwV`); có đồ hoạ trong 3 s đầu: 20/20; cảnh đầu có thẻ người nói ở đáy: 16/20 (CHẮC). Hình giữa minh hoạ đúng vật của câu hook: `Df4rQ4IM-S1 @ 00:00.0` "60 days" → lịch (15); `DgKyckoxQfg` "storytelling" → nhiều video quanh tâm (03).

**Bản Kin (viết mới, không dịch).** Lưu ý tài chính: từ cực đại phải có thật, không hứa lợi nhuận.

| Kiểu | Câu Kin |
|---|---|
| CÁCH LÀM | "Đây là cách trả dứt 30 triệu nợ thẻ trong một năm mà không vay chỗ khác." · "Cách để lương 12 triệu vẫn dư ra 2 triệu cuối tháng." |
| NHẤT | "Đây là dòng quan trọng nhất trên sao kê thẻ, và gần như không ai đọc." · "Cách rẻ nhất để có tiền gấp mà không đụng tới thẻ tín dụng." |
| NẾU MUỐN | "Nếu bạn đang trả góp 0 %, đây là ba chỗ trong hợp đồng phải đọc trước khi ký." · "Nếu bạn muốn hết nợ thẻ trước Tết, chỉ có một thứ tự trả là đúng." |
| CHỈ CẦN N | "Chỉ cần nhìn hai con số trên sao kê là biết thẻ đang ăn bạn bao nhiêu." · "Ba câu hỏi phải hỏi nhân viên ngân hàng trước khi mở thẻ." |
| TIN MỚI | "Từ tháng này ngân hàng đổi cách tính <X>, và đây là điều nó làm với ví của bạn." (chỉ dùng khi có văn bản nguồn) |
| XU HƯỚNG | "Ai cũng đang mua vàng nhẫn tháng này. Đây là phép tính ít người làm trước khi mua." |
| Ý KIẾN | "Trả góp 0 % là món hời thật, và cũng là cái bẫy êm nhất của ngân hàng." |
| BÍ MẬT / người trong nghề | "Làm ngân hàng mấy năm, có một dòng trên hợp đồng vay mình chưa thấy khách nào hỏi." |

---

## 3. Thiết bị giữ chân

Tìm theo cụm trên dòng whisper (`REHOOK`, `STK` trong `phan_tich.py`). Trung vị 2,5 thiết bị/reel; vị trí trung vị 41 % thời lượng. **Có ít nhất một thiết bị giữa hook và CTA: 14/20 (CHẮC).**

| Thiết bị | Có ở | Nhãn | Mốc ví dụ |
|---|---|---|---|
| **Mức cược / nỗi đau** ("the reason…", "without…", "falls flat", "waste") | 13/20 | CHẮC | `DgKyckoxQfg @ 00:05.2` "The reason your retention chart looks like this…" · `DfCoW_VRgNI @ 01:40.5` "Without proof, your wild claim… may fall flat" · `DgSlEnvsDRk @ 01:12.1` |
| **Ví dụ cụ thể** ("for example", "let's say", "something like this") | 8/20 | HAY GẶP | `DfCoW_VRgNI @ 00:17.3` (uống nước) · `Dfc59rPsETD @ 00:18.2` · `DfHxna7R17Q @ 00:45.3` |
| **Nhấn mạnh thứ hạng** ("most important", "this is the big one", "I'm telling you") | 7/20 | HAY GẶP | `DfFWzxGxWWH @ 01:00.1` "this one is the most important in the entire stack" · `DfN6UEfuvQZ @ 01:15.0` |
| **Sự thật bất ngờ** ("it turns out", "the truth is") | 5/20 | HIẾM | `DgVAw6Ns5r0 @ 00:28.1` "It turns out every time I said turn Claude into…" · `DfCoW_VRgNI @ 00:46.7` |
| **Đối lập đám đông** ("most people", "so many people get this wrong") | 4/20 | HIẾM | `De_5mQ0R8PE @ 00:44.1-00:45.3` "step two… is where most people mess up" · `DfR434rRxcI @ 01:13.0` |
| **Móc lại rõ** ("now here's the interesting part", "but here's the best part") | 4/20 | HIẾM | `DfXMwncxfPu @ 00:31.6` và `@ 00:48.9` · `DfZmV6px5n3 @ 00:16.9` |
| **Đảo chiều "but"** ≥ 3 lần/reel | 9/20 | HAY GẶP | trung vị 1,36 lần "but"/phút; `DfN6UEfuvQZ @ 00:47.3` "shares get views, but saves get followers" |
| **Vòng mở giữ tới CTA** (giấu phần còn lại) | 2/20 | HIẾM | `DfFWzxGxWWH @ 01:24.4` "the last two hook power words are optional…" → CTA · `DgSlEnvsDRk @ 00:20.9` "only one of the four…" |
| **CTA giữa bài** | 1/20 | HIẾM | `DfUhxJqxLxP @ 00:29.1` |
| **Con số cụ thể** | trung vị 2,35 từ-số/100 từ | — | `DfR434rRxcI` 10,1/100 ("40 reps", "nine out of 10", "90-10") |

Ý chính: anh ấy ít dùng câu "khoan, phần hay ở đây" mà giữ chân bằng **bậc thang**: đánh số + leo thang mức quan trọng ("the most important", "where the money's made") + một ví dụ cụ thể mỗi bước.

---

## 4. Nhịp hình gắn với lời

Nguồn: 360 cảnh có nhãn (`nhan.jsonl`, 340 nhát cắt), nối với mốc từ whisper.

| Luật | Số đo | Nhãn | Bằng chứng |
|---|---|---|---|
| **Nhát cắt rơi vào đầu cụm lời** (±0,35 s quanh đầu một dòng whisper) | 280/340 = 82 %, so với 33 % nếu cắt ngẫu nhiên; vượt mức ngẫu nhiên ở 19/20 reel | CHẮC | `De_5mQ0R8PE` 27/28 nhát |
| **…và phần lớn vào đầu câu** | 241/340 = 71 %, ngẫu nhiên 16 % | CHẮC | `DfFWzxGxWWH` |
| **Đồ hoạ chiếm phần lớn thời gian, người nói vẫn có mặt** | A0 (mặt đầy khung) trung vị 29,7 % thời lượng; đồ hoạ + thẻ người nói 68 %; A0 ≤ 50 % ở 19/20 | CHẮC | `Df4rQ4IM-S1` A0 16 % |
| **Độ dài cảnh** | trung vị 4,33 s/reel; theo nhịp: hook 3,21 s · thân 4,13 s · CTA 3,44 s | CHẮC (20/20 đo được) | — |
| **Bên trong cảnh vẫn có phần tử mới** | ~0,59 sự kiện hình/giây, khoảng trung vị 1,1 s (`nhip_giua.json`, phép đo xấp xỉ) | CHẮC | — |
| **Chữ trên màn khớp lời** (≥ 1 từ ≥ 4 ký tự trùng lời ±1 s) | 148/192 cảnh có chữ = 77 % | CHẮC | — |
| Câu đánh số / đặt tên → **danh sách/chương (04)** | 20/57 cảnh có câu đánh số là 04 (04 chỉ chiếm 40/360 cảnh) | HAY GẶP (04 ở 14/20 reel) | `DfFWzxGxWWH @ 00:10.0` |
| Câu "ví dụ" → **khung kịch bản (05)** | 5/10 cảnh có cụm ví dụ là 05 (05 chiếm 23/360) | HAY GẶP (05 ở 12/20 reel) | `Dfc59rPsETD @ 00:18.2` |
| Cảnh **biểu đồ/số (06)** đi với lời có số | 8/15 cảnh 06 có số trong lời | HAY GẶP (06 ở 9/20 reel) | `DfXMwncxfPu` |
| Câu CTA → **thẻ CTA (17)** | thẻ 17 trong khối CTA ở 11/20; cảnh có chữ "comment": 7 là 17, 11 là A0 | HAY GẶP | `De1qb_cRtbO @ 02:02.2` |

Khung chung: **mỗi câu một hình**, cắt ở đầu câu; hình là *vật* của câu (lịch cho "60 days", danh sách cho "number one", trang kịch bản cho "for example"); người nói thu vào thẻ ở đáy thay vì biến mất. Chính anh ấy dạy điều này (`DgKyckoxQfg @ 00:16.4` "visual alignment"), và số đo ở trên cho thấy anh ấy làm đúng.

---

## 5. Giọng nói

| Chỉ số | Kallaway (trung vị 20 reel) | Nhãn | Ghi chú |
|---|---|---|---|
| Tốc độ | 230 từ/phút (206,6-281,6); ước ~322 âm tiết/phút (đếm cụm nguyên âm, thô) | CHẮC | `DgJoQL2BlwV` nhanh nhất 281,6 |
| Độ dài câu | trung vị 15 từ/câu (9-19,5) | CHẮC | |
| Lặng (âm thanh, thô) | 4,75 lần lặng ≥ 0,25 s/phút (1,8-14,5); lặng dài nhất trung vị 0,38 s; tổng lặng 2,35 % | CHẮC | `lang.py`, ngưỡng tương đối 4 dB vì có nhạc nền |
| Lặng (theo whisper) | lặng dài nhất trung vị 0,40 s, không reel nào > 0,54 s | CHẮC | whisper hay nuốt lặng, chỉ để tham khảo |
| Ngôi | "you/your" 4,7/100 từ, "I/my" 1,15/100; you > I ở **18/20** | CHẮC | |
| Con số | 2,35 từ-số/100 từ | — | |

Từ hay dùng: "the only", "the best/ultimate/easiest", "step one", "it's called", "here's how", "I'm telling you", "comment X and I'll send". Câu mẫu: chủ ngữ "you" + động từ hành động + kết quả.

---

## 6. CTA

| Mẫu | n/20 | Nhãn | Bằng chứng |
|---|---|---|---|
| "Comment <từ khoá> (and) I'll send you <quà>" | 16 | CHẮC | `De_5mQ0R8PE @ 02:12.1` "Comment hooks and I'll send it to you" |
| Từ khoá = tên chủ đề/khung của chính bài | 14/16 (lệch: `De1qb_cRtbO` "launch" là tên khoá học, `DfXMwncxfPu` "hooks" khác chủ đề thuật toán) | CHẮC | `DfCoW_VRgNI` "novelty", `DgSlEnvsDRk` "matrix", `DfHxna7R17Q` "double" (từ khoá in ở `cta_words` trong `so_lieu_cong_thuc.json`, đối chiếu tay) |
| Dẫn vào bằng "If you want / wanna / really…" | 10 | HAY GẶP | `DgKyckoxQfg @ 01:15.5` |
| Quà: video 6 · link 4 · Claude skill 4 · doc 3 · database 2 · template 2 · breakdown 2 | — | — | đếm từ trong khối CTA |
| Nói "free" | 3 | HIẾM | `DfFWzxGxWWH @ 01:38.0` |
| Không có CTA | 3 (`De15DVxN10c`, `DfN6UEfuvQZ`, `DgJoQL2BlwV`) | HIẾM | |

Cấu trúc CTA: (gom bài) → "nếu bạn muốn đi sâu hơn" → quà *là phần tiếp theo của chính bài* (bài dạy 4 bước, quà là bản đầy đủ có ví dụ) → hành động một từ.

**Đem sang Kin:** "Comment để nhận" cần DM tự động và một quà có thật; Kin chưa có. Thay bằng những thứ anh ấy tự nói là có tác dụng: **lưu bài** ("saves get followers", `DfN6UEfuvQZ @ 00:47.3`) và **loạt bài đều tay** (`DfN6UEfuvQZ @ 00:10.0` "consistent volume…", `@ 00:28.7` "treat social channels like TV shows"). Kin v3 đã có "phần sau: thấu chi", đúng hướng.

---

## 7. Cái gì có thể không chuyển sang Kin

1. **Ngách:** cả 20 reel dạy làm nội dung cho người làm nội dung. Người xem tài chính Việt dè chừng lời hứa cực đại ("best", "impossible to skip"); với tiền, từ cực đại phải có nguồn, không hứa lợi nhuận.
2. **Tốc độ:** 230 từ/phút tiếng Anh không quy ra được âm tiết tiếng Việt một cách tin cậy. Thứ chuyển được là *ít lặng*, không phải *nói nhanh*.
3. **Uy tín:** anh ấy dựa vào "2 triệu follower"; Kin dựa vào "làm ngân hàng mấy năm", hợp với tài chính hơn và nên đặt trong 8 s đầu.
4. **CTA lấy quà:** cần hệ thống DM và quà thật (§6).
5. **Hình:** hệ đồ hoạ của anh ấy là nhận diện riêng. Thứ đáng học là *luật* (mỗi câu một vật, cắt ở đầu câu, người nói thu vào thẻ chứ không biến mất), không phải bảng màu hay hộp đỏ.
