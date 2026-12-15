# 05 — Briefs: từ câu nói mơ hồ ra shot list

## 1. Brief template

```md
# Brief — [tên dự án]

## 1. Một câu
[Video này nói gì với ai, để họ làm gì?]

## 2. Mục tiêu
- Kinh doanh:
- Truyền thông:
- Cảm xúc:

## 3. Đối tượng
- Ai:
- Họ đang nghĩ gì:
- Họ sợ gì:
- Họ muốn gì:

## 4. Nền tảng
- Kênh:
- Tỉ lệ:
- Thời lượng:
- Ngôn ngữ:

## 5. Thông điệp
- Một câu chốt:
- 3 điểm chứng minh:
  1.
  2.
  3.

## 6. Tone
- 3 tính từ:
- Được làm:
- Không được làm:

## 7. Asset
- Có sẵn:
- Cần tạo:
- Thiếu:

## 8. CTA
- Hành động:
- Nơi đến:

## 9. Giả định
- [ ] ...
- [ ] ...

## 10. Thành công trông như thế nào?
- ...
```

## 2. Shot list template

| # | Time | Visual | Chữ | Motion | Audio | Mục đích |
|---|---|---|---|---|---|---|
| 1 | 0.0–1.5 | | | | | Hook |
| 2 | 1.5–4.0 | | | | | Vấn đề |
| 3 | 4.0–7.0 | | | | | Giải pháp |
| 4 | 7.0–10.0 | | | | | Proof |
| 5 | 10.0–12.5 | | | | | CTA |

## 3. Bài tập 10 câu trước khi dựng

1. Người xem là ai, đang ở đâu, tâm trạng gì?
2. Họ sẽ thấy gì trong 1.5 giây đầu?
3. Một câu họ phải nhớ là gì?
4. Cảm xúc mong muốn: tò mò, tin, thèm, vui, lo?
5. Có bằng chứng gì? (số liệu, demo, trước/sau)
6. Có gì không được nói? (claim, pháp lý, brand)
7. Asset nào đủ tốt để lên hình?
8. Kênh nào, tỉ lệ nào, dài bao nhiêu?
9. CTA là gì?
10. Nếu chỉ giữ 3 cảnh, giữ cảnh nào?

Nếu trả lời được 7/10, bắt tay làm. 3 câu còn lại ghi giả định.

---

## 4. Ví dụ A — “Làm video từ ảnh này”

**Input:** một ảnh chai sữa trên nền gỗ, không chữ.
**User:** “Làm video từ ảnh này.”

**Suy luận:**
- Chủ thể: chai sữa.
- Mục tiêu: giới thiệu sản phẩm.
- Nền tảng: 9:16.
- Thời lượng: 10s.
- Tone: ấm, mộc, đáng tin.

**Giả định:** 10s, 1080×1920, 30fps, tiếng Việt, không VO, nhạc ấm.

**Brief một câu:** “Một chai sữa mộc mạc, ấm áp, dành cho người muốn bữa sáng nhanh mà vẫn tử tế.”

**Shot list:**

| # | Time | Visual | Chữ | Motion | Audio |
|---|---|---|---|---|---|
| 1 | 0–2.5 | Cận chai, nền tối, ánh sáng ấm | “Sáng nay, nhẹ thôi.” | Punch-in 1.0→1.08 | Nhạc vào, tiếng mở nắp |
| 2 | 2.5–5.5 | Parallax: chai tách khỏi nền, hơi nước | “Một chai. Một bữa sáng.” | 2.5D parallax | Whoosh nhẹ |
| 3 | 5.5–8.0 | Macro nhãn, giọt sữa | “Sánh mịn. Ngọt vừa.” | Slow-mo, text reveal | Tiếng rót |
| 4 | 8.0–10.0 | Packshot + logo | “Thử một lần.” | Logo fade, CTA | Nhạc xuống |

**Stack:** Remotion + FFmpeg. Không cần 3D, không cần GSAP.

**Output:** `master-9x16.mp4` 10s, poster, SRT (nếu có VO).

---

## 5. Ví dụ B — “Dựng clip 30s từ file blog này”

**Input:** một bài blog 1.200 từ về “5 cách giảm mệt buổi sáng”.
**User:** “Làm video 30 giây từ bài này.”

**Suy luận:**
- Không đọc cả bài. Chọn 3 cách mạnh nhất.
- 30s, 9:16, VO tiếng Việt hoặc chữ động.
- Tone: thực tế, không lên gân.

**Brief một câu:** “3 thay đổi nhỏ trong 30 giây để buổi sáng bớt vật vã.”

**Chọn 3 ý:**
1. Không để điện thoại cạnh giường.
2. Uống nước trước khi uống cà phê.
3. Chuẩn bị quần áo từ tối hôm trước.

**Shot list:**

| # | Time | Visual | Chữ | Audio |
|---|---|---|---|---|
| 1 | 0–3 | Người ngồi bật dậy, chuông kêu | “Sáng nào cũng vậy?” | Chuông + nhạc |
| 2 | 3–8 | Tay với điện thoại, lắc đầu | “#1: Điện thoại ra khỏi giường.” | VO |
| 3 | 8–13 | Rót nước, uống | “#2: Nước trước, cà phê sau.” | VO + rót |
| 4 | 13–18 | Tủ quần áo, bộ đồ để sẵn | “#3: Chuẩn bị từ tối qua.” | VO |
| 5 | 18–24 | Split-screen 3 thói quen | “3 thay đổi. 30 giây.” | Nhạc tăng |
| 6 | 24–30 | Người bước ra cửa, nắng | “Lưu lại cho sáng mai.” | CTA |

**Stack:** Remotion + `@remotion/media` + FFmpeg. Có thể dùng Satori cho số #1/#2/#3.

---

## 6. Ví dụ C — “Video quảng cáo 15s cho sữa Ông Thọ”

**Input:** brand Ông Thọ, ảnh lon sữa, nhạc năng lượng.
**User:** “Làm video quảng cáo 15s, kiểu Hàn Quốc, bắt tai.”

**Suy luận:**
- 15s, 9:16, 60fps nếu nhiều chuyển động.
- Tone: vui, nhanh, ấm.
- Sản phẩm: lon sữa đặc.
- Không bịa “100% tự nhiên” nếu không có chứng nhận.

**Brief một câu:** “Ông Thọ biến 5 phút buổi sáng thành 15 giây tỉnh táo.”

**Shot list:**

| # | Time | Visual | Chữ | Motion | Audio |
|---|---|---|---|---|---|
| 1 | 0–1.5 | Báo thức 7:00, tay bật dậy | “7:00. Mắt còn díu?” | Whip pan | Chuông + beat |
| 2 | 1.5–4 | Lon sữa xoay, sữa rót | “Bật nắp.” | 3D turntable nhẹ | “Pop” |
| 3 | 4–7 | Ly cà phê, sữa xoáy | “Khuấy 3 vòng.” | Slow-mo 120fps | Rót + whoosh |
| 4 | 7–10 | Bánh mì chấm sữa | “Chấm đẫm.” | Macro, punch-in | Giòn |
| 5 | 10–12.5 | Stomp cuts: ĐẬM / SÁNH / TỈNH | 3 chữ | Hard cut theo beat | Impact x3 |
| 6 | 12.5–15 | Packshot + tagline | “Vị ngọt đánh thức ngày mới.” | Logo settle | Nhạc kết |

**Stack:** Remotion + GSAP (nếu cần timeline phức tạp) + FFmpeg. 3D chỉ nếu có model lon.

---

## 7. Ví dụ D — “Cắt video này thành short”

**Input:** video phỏng vấn 12 phút.
**User:** “Cắt thành short 45 giây, giữ đoạn hay nhất.”

**Suy luận:**
- Transcribe trước.
- Tìm 3–5 đoạn có insight/cảm xúc.
- Chọn 1 đoạn làm xương sống, thêm hook.

**Quy trình:**
1. `whisper` transcribe, timestamp.
2. Đọc transcript, đánh dấu đoạn mạnh.
3. Cắt bằng FFmpeg, giữ 45s.
4. Reframe 9:16, caption, nhạc nhẹ.
5. Thêm hook 2s đầu bằng text card.

**Shot list:**

| # | Time | Visual | Chữ |
|---|---|---|---|
| 1 | 0–2 | Close-up người nói | “Câu này thay đổi cách tôi làm việc.” |
| 2 | 2–20 | Đoạn phỏng vấn chính | Caption |
| 3 | 20–35 | B-roll minh hoạ | 3 ý chốt |
| 4 | 35–45 | Quay lại người nói + CTA | “Theo dõi để xem full.” |

**Stack:** FFmpeg + Remotion overlay + `@remotion/captions`.

---

## 8. Ví dụ E — “Video giới thiệu app”

**Input:** link app, không có footage.
**User:** “Làm video giới thiệu app của tôi.”

**Suy luận:**
- Cần quay màn hình hoặc dựng UI giả.
- 30s, 16:9 cho website + 9:16 cho social.
- Tone: rõ, hiện đại, không hype.

**Quy trình:**
1. Mở app, xác định 3 màn hình chính.
2. Record bằng Playwright (skill `ui-demo`) hoặc dựng UI trong Remotion.
3. Callout từng tính năng.
4. Kết bằng CTA “Dùng thử miễn phí”.

**Shot list:**

| # | Time | Visual | Chữ |
|---|---|---|---|
| 1 | 0–3 | Dashboard, cursor di chuyển | “Quản lý công việc trong một màn hình.” |
| 2 | 3–10 | Tạo task, kéo thả | “Kéo. Thả. Xong.” |
| 3 | 10–18 | Báo cáo, chart | “Biết ngay việc nào đang trễ.” |
| 4 | 18–25 | Team collaboration | “Cả team cùng thấy.” |
| 5 | 25–30 | Logo + CTA | “Dùng thử miễn phí.” |

**Stack:** Playwright (`ui-demo`) + Remotion overlay + FFmpeg.

---

## 9. Ví dụ F — “Video 3D sản phẩm”

**Input:** file GLB, ảnh reference.
**User:** “Làm video 3D xoay sản phẩm 15s.”

**Suy luận:**
- 15s, 9:16, 30fps.
- Studio lighting, turntable, contact shadow.
- Không cần physics; không dùng Rapier.
- Postprocessing nhẹ (bloom) nếu sản phẩm kim loại.

**Shot list:**

| # | Time | Visual | Chữ |
|---|---|---|---|
| 1 | 0–3 | Wide, sản phẩm xoay chậm | “Nhìn kỹ hơn.” |
| 2 | 3–7 | Close-up chi tiết kim loại | “Gia công tỉ mỉ.” |
| 3 | 7–11 | Macro logo/khắc | “Từng chi tiết.” |
| 4 | 11–15 | Packshot, ánh sáng đổi | “Phiên bản giới hạn.” |

**Stack:** Remotion + `@remotion/three` + R3F + Drei + Postprocessing (test kỹ).

**Cảnh báo:** nếu model nặng, giảm texture 2K, tắt DOF, render draft trước.

---

## 10. Câu nói giả định (dùng khi cần)

- “Em giả định video 9:16, 15 giây, tiếng Việt, không VO — nếu anh muốn khác thì em đổi.”
- “Em chưa có số liệu thật, nên em để chỗ trống `[SỐ LIỆU]`, anh điền giúp em.”
- “Em dùng tone ấm, mộc, không dùng từ quảng cáo quá đà.”
- “Em giữ logo ở 2 giây cuối, không đặt lên mặt sản phẩm.”

## 11. Khi nào phải dừng và hỏi

- Không có bất kỳ chủ thể nào: “Video này nói về cái gì?”
- Claim y tế/tài chính/pháp lý: “Anh có bằng chứng/nguồn cho câu này không?”
- Brand guidelines bắt buộc: “Có file brand guideline không?”
- Asset không đủ: “Ảnh này chỉ 400px, em có thể dùng nhưng sẽ mờ — anh có bản gốc không?”
- Output khác hoàn toàn: “Anh muốn short 15s hay video 3 phút? Hai hướng khác nhau.”

Tối đa 3 câu, mỗi câu kèm default.
