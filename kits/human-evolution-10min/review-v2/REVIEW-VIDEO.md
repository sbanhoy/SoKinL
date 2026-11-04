# ĐÁNH GIÁ VIDEO — "TỪ VƯỢN ĐẾN NGƯỜI" (10 phút, 1920×1080)
## SeeCut/agy review · 2026-10-27 · Gemini 3.8 Flash xem trực tiếp video

**Cách đánh giá:** 9 đoạn 24s (540p, đủ 11 chương: hook, 7 chương, outro) + toàn bộ phụ đề + contact sheet → Gemini xem từng đoạn và chấm 6 tiêu chí; sau đó DSH tự kiểm chứng các kết luận bằng dữ liệu (timeline, captions.json, shotlist, blackdetect) — cái nào Gemini nói mà máy xác nhận được thì ghi "đã xác nhận".

---

## 1. Bảng điểm (1–10)

| Clip | Hình ảnh | Nhịp | Chữ/caption | Âm thanh | Kể chuyện | Chuyên nghiệp |
|---|---|---|---|---|---|---|
| hook | 6 | 5 | 6 | 7 | 7 | 6 |
| ch1 | 5 | 6 | 5 | 7 | 6 | 5 |
| ch2 | 6 | 6 | 5 | 6 | 7 | 6 |
| ch3 | 5 | 5 | 5 | 6 | 6 | 5 |
| ch4 | 6 | 6 | 4 | 6 | 6 | 5 |
| ch5 | 7 | 7 | 5 | 7 | 8 | 7 |
| ch6 | 5 | 5 | 5 | 7 | 6 | 5 |
| ch7 | 7 | 6 | 5 | 6 | 7 | 6 |
| outro | 5 | 5 | 4 | 6 | 7 | 5 |
| **TB** | **5,8** | **5,7** | **4,9** | **6,4** | **6,7** | **5,6** |

**Lời kể/kịch bản (đọc toàn bộ phụ đề):** 7,8/10 — hook 7,5 · humanize 7,5 · nhịp 7,0 · chất Discovery 8,0.
**Hệ thống hình ảnh (contact sheet):** art 6/10 · nhất quán 7 · đa dạng 5 · chất tư liệu 6 · đồ hoạ 7.

**Kết luận 1 dòng:** *Nội dung và lời kể khá (7–8), nhưng hình ảnh/đồ hoạ/caption kéo tổng thể xuống mức "video essay AI khá" (5,5–6) — chưa đạt chuẩn Discovery.*

---

## 2. ƯU ĐIỂM (giữ và phát huy ở v2)

1. **Hook và mạch kể chuyện tốt:** mở bằng nghịch lý "đứng thẳng trước khi não lớn" (Gemini: "đắt giá, khơi gợi tò mò"), mạch 7 chương logic: đứng dậy → tay/đá → lửa → anh em khác loài → tưởng tượng → di cư → chúng ta.
2. **Lời kể đậm chất tài liệu, không sáo rỗng:** các câu như "Chúng ta không mạnh nhất, chúng ta chỉ là loài đi xa nhất", "Chúng ta vẽ cái không có thật" được chấm 8/10 chất Discovery.
3. **Tư liệu chọn đúng chỗ, có chiều sâu:** ảnh phục dựng gương mặt Neanderthal (ch4), dấu chân Laetoli 3D (ch2), viên đá khắc Blombos kèm bản vẽ 9 đường (ch5), token/chữ hình nêm Sumer (ch7) — đây là các cảnh mạnh nhất.
4. **Đồ hoạ bản đồ di cư (ch6) và timeline** có thiết kế tốt, animation mượt, giúp neo không-thời gian.
5. **Chương 5 (TRÍ TƯỞNG TƯỢNG) là chương tốt nhất** (6,8–8): kể có nút thắt, hình khớp lời.
6. **Hạ tầng kỹ thuật sạch:** 1080p30, loudness −16 LUFS, caption word-timing chính xác theo giọng đọc, QC tự động đầy đủ (điểm mạnh của pipeline, không phải của nội dung).

---

## 3. NHƯỢC ĐIỂM — phân loại theo mức chặn

### A. LỖI CHẶN (mức 4–5, khán giả thấy ngay là "video lỗi")
| # | Lỗi | Bằng chứng | Xác nhận |
|---|---|---|---|
| A1 | **Nhãn timeline "• HÔM NAY" gắn sai vào hóa thạch 7 triệu năm** (outro) và còn trơ trên màn hình title | Gemini xem trực tiếp | Cần v2: HUD phải theo shot, không theo chương |
| A2 | **HUD địa danh sai với cảnh** — cảnh Turkana Boy (Kenya) nhưng thanh định vị ghi "NAM PHÙ • GEORGIA • ISRAEL" | Gemini | **Đã xác nhận**: `script.json` ch3 loc = "Nam Phi · Georgia · Israel" (label cấp chương, hiện đè lên mọi shot) |
| A3 | **Title card 28 giây không có lời bình** — sau intro 14s là 28s nhạc suông trước chương 1 | Gemini thấy "khoảng lặng chết ~9s" trong clip 24s | **Đã xác nhận**: `timeline.json` title dur=28,0s, audioFile=None (0 lời) |
| A4 | **Phụ đề sai chính tả hệ thống**: danh từ riêng viết thường, thiếu dấu câu, ngắt dòng cắt đôi cụm nghĩa | Gemini bắt ở ch2–ch7, outro | **Đã xác nhận**: 146/173 dòng bắt đầu bằng chữ thường, 155/173 dòng không có dấu kết câu |
| A5 | **Caption dùng chữ số phát âm thô của TTS** ("ba phẩy bảy", "hai mươi bốn mét") thay vì chữ số | Gemini | Do caption lấy từ ASR + script thô |
| A6 | **Biểu đồ dân số sai thông điệp**: hiện "Annual World Population Growth Rate" (tiếng Anh, đường đi xuống) trong khi lời nói "bùng nổ lên 8 tỷ" | Gemini ch7 22–23s | **Đã xác nhận**: shot `ch7-s07` imageQuery = "world population growth chart" lấy ảnh chart tiếng Anh từ Commons |
| A7 | **Outro bị cắt sang màn tối khi giọng còn nói** + caption lặp từ, ghosting | Gemini | Outro 15,4s, credits bắt đầu 571,3s; crossfade tối nhanh |

### B. LỖI HỆ THỐNG (mức 3–4, làm mất chất tài liệu)
| # | Lỗi | Bằng chứng | Hướng sửa v2 |
|---|---|---|---|
| B1 | **Caption kiểu "TikTok nhảy chữ vàng"** — Gemini gọi là "video ngắn cẩu thả", làm mất tính Discovery | Gemini nhiều chương | Giữ karaoke (yêu cầu brief) nhưng đổi style documentary: highlight nhẹ không nhảy, có scrim nền, chữ hoa/đúng dấu |
| B2 | **Ảnh tư liệu bảo tàng thô**: dính bảng tên tiếng Anh, lóa kính, chân đế mica, rào chắn nhung đỏ, trần đèn tuýp | Gemini ch1, ch3, ch4, ch6 | Audit 86 ảnh: thay ảnh dính nhãn/lóa; crop/tối ưu; ảnh quá mờ thay ảnh mới (nguồn Commons) |
| B3 | **Crop sai chủ thể**: Turkana Boy bị cắt mất đầu sọ; Lucy lấy góc nách/ngực | Gemini ch2, ch3 | Thêm "crop focus" theo ảnh (ưu tiên mặt/hộp sọ), giảm zoom quá sát |
| B4 | **Hold tĩnh quá lâu**: 7–13s một ảnh đứng yên (F/G ch1 7s, Turkana 11s, Neolithic 13s) | Gemini | Không shot nào >7s; thêm chuyển động phụ (parallax, call-out) hoặc chèn B-roll/đồ hoạ |
| B5 | **Lặp tư liệu**: 79/104 shot là Ken Burns (76%), chỉ 2 map / 4 timeline / 3 compare | **Đã xác nhận** shotlist | Thay 4–6 shot tĩnh dài bằng map/compare/timeline; thêm 2–3 cảnh di cư/đồ hoạ mới |

### C. CHẤT LƯỢNG HÌNH ẢNH / ĐỒ HOẠ
- Ảnh low-res/out-of-focus (bãi đá thảo nguyên ch2 6s; cảnh tối bị coi là "màn hình đen" ch6).
- Chữ HUD xám mờ trên nền tối (ch4 thông số não, ch5 nhãn Kibish, tên hiện vật xám) — khó đọc.
- Watermark logo bị Gemini đọc thành "SOKNG/SELKING AI" → chữ watermark nhỏ/không rõ; cần tăng độ nét watermark nhưng giảm diện tích.
- **Đã kiểm bằng máy**: blackdetect phát hiện 27 đoạn tối ≥0,4s; 14 đoạn >0,8s, dài nhất trong phần nội dung 2,8s (183,7–186,5s) — đây là các cú fade qua đen giữa cảnh, tạo "nháy đen" khi xem. (Vùng credits 570,9–591,2s là nền tối + chữ thưa nên blackdetect báo giả, không phải lỗi — nhưng cần xem vùng đó bằng mắt.)

### D. ÂM THANH
- Giọng TTS đều đều, ít kịch tính (Gemini nhận xét "phẳng lì").
- **Thiếu SFX/Foley**: không có tiếng đẽo đá, tiếng gió thảo nguyên, tiếng lửa — trong khi lời kể nhắc tới chúng.
- Nhạc nền đúng mức (đo −16 LUFS) nhưng ít nhấn chuyển chương; không có "sting" chapter.

### E. CẤU TRÚC / NHỊP
- 43,7 giây đầu (intro 15,7 + title 28) trước khi vào chương 1 → nhịp chậm, dễ mất người xem YouTube.
- câu 6–7 của intro bị lặp thông tin ("Bảy triệu năm trước, Trung Phi").
- "Một con cái" khi nói về Lucy/Ardi nghe hồ sơ sinh học, lạnh; nên gọi "nàng Lucy", "Ardi" khi đã giới thiệu.
- Đoạn cuối 11.000 năm → 2022 xả số liệu dồn dập, gãy cảm xúc.

---

## 4. KẾ HOẠCH LÀM LẠI (v2 — 0đ, local)

Giữ format: 1920×1080, 30fps, 600s, tiếng Việt, brand SoKinL AI. Dùng lại TTS/audio đã có (không tốn tiền), chỉ chỉnh phần hình, caption, đồ hoạ, nhịp và SFX.

| Ưu tiên | Việc | File/đối tượng | Verify |
|---|---|---|---|
| P0 | Sửa title: 28s → 10–12s, dồn 16–18s cho nội dung; intro/title không chồng; hết dead-air | `data/timeline.json`, `data/script.json`, `build-timeline.py` | timeline: title 10–12s, không gap >3s không lời |
| P0 | Rebuild caption từ script (không phải ASR): hoa/đúng dấu/câu trọn cụm/chữ số; dòng ≤42 ký tự nhưng ngắt theo cụm nghĩa | `data/captions.json` + script hậu kỳ | 0 dòng bắt đầu chữ thường, 100% câu có dấu kết |
| P0 | HUD theo shot: mỗi shot có era/location riêng; ẩn HUD khi title/credits/card; sửa "HÔM NAY" và ch3 Kenya | `data/timeline.json` shot metadata + `Overlays.jsx` | ch3 shot Turkana hiện "Kenya · 1,6 triệu năm trước" |
| P0 | Xoá nháy đen: thay fade-qua-đen bằng crossfade màu tối (amber) hoặc cắt mượt | `Video.jsx`/`ChapterCard` transition | blackdetect: 0 run >0,6s trong 20–560s |
| P1 | Audit 86 ảnh: thay ảnh dính nhãn/lóa/mờ; crop focus mặt/hộp sọ; thay chart dân số bằng chart tiếng Việt tự vẽ | `assets/images`, `shotlist.json`, script chart | contact sheet mới + agy soát |
| P1 | Giảm lặp hình: thêm 3–4 cảnh map/compare/timeline; không shot >7s | `shotlist.json` | kinds: kenburns ≤65%, map ≥4 |
| P1 | SFX lớp mới: đẽo đá, gió, lửa, whoosh chuyển chương; music sting chapter | `make-music.py`/`mix-master.py` | nghe thử 3 chương |
| P2 | Caption style documentary (thay TikTok), scrim đọc tốt, watermark nét hơn | `Karaoke.jsx`, `theme.js`, `Watermark` | stills + agy check |
| P2 | Viết lại 4–5 câu yếu (intro lặp, "con cái", đoạn số liệu cuối) — **chấp nhận**: nếu đổi lời phải re-TTS local (miễn phí, 144s) | `script.json` + TTS | audio sync ASR |
| P3 | Render lại toàn bộ (≈8–10 phút, local) + QC + **agy pair v1 vs v2** (2 cặp: hook, ch3) | `render-all.mjs`, `assemble.sh` | v2 thắng both-sides, điểm TB ≥7 |

**Tiêu chí đạt v2:** caption ≥7/10 mọi chương; professional ≥7; không lỗi chặn A1–A7; agy pair thắng v1 ở cả 2 cặp (đổi thứ tự 2 lần); QC kỹ thuật PASS.

---

## 5. GHI CHÚ TRUNG THỰC
- Đánh giá ở 540p nên độ nét ảnh gốc 1080p có thể tốt hơn nhận xét; nhưng các lỗi chữ/hình/nhịp/đồ hoạ là thật và đã được dữ liệu xác nhận.
- Gemini có đọc sai tên watermark (SOKNG/SELKING AI) — bản thân nó cho thấy watermark khó đọc; vẫn giữ logo theo brand, chỉ tăng độ nét.
- Kịch bản/lời kể được chấm cao (7,8) — v2 không đập đi làm lại nội dung, chỉ tinh chỉnh 4–5 câu yếu nếu re-TTS.
