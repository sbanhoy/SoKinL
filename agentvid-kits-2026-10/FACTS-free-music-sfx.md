# FACTS — 9 nguồn nhạc nền & SFX miễn phí (dùng cho video A và B)

Nguồn gốc: bài tổng hợp của chủ dự án gửi ngày 2026-10-22 (9 nguồn: 5 nhạc + 4 SFX).
License đã kiểm tra lại ngày 2026-10-22 từ trang license chính thức (link ghi kèm). **Chỉ dùng đúng các dòng dưới đây.**

## 1. Nhạc nền (5 kho)

| # | Nguồn | URL | Miễn phí? | Điều kiện cần nói đúng |
|---|---|---|---|---|
| 1 | Pixabay Music | https://pixabay.com/music/ | Có | Pixabay Content License: dùng thương mại được, không bắt credit; không được bán/phát hành lại track như sản phẩm độc lập. |
| 2 | YouTube Audio Library | https://www.youtube.com/audiolibrary | Có | Trong Thư viện có track **không cần** và track **cần ghi credit**; chỉ dùng trong video YouTube theo điều kiện của YouTube. |
| 3 | Mixkit Stock Music | https://mixkit.co/free-stock-music/ | Có | Theo **Mixkit Stock Music Free License**: dùng trong video được, kể cả thương mại; không bán/phát hành lại track; mỗi item có license riêng, đọc trước khi tải. |
| 4 | Jamendo | https://www.jamendo.com/ | Có (một phần) | Kho có nhiều giấy phép CC khác nhau: **phải lọc track cho phép dùng thương mại** (CC-BY/CC-BY-SA, tránh NC); một số track cần mua license thương mại. |
| 5 | Bensound | https://www.bensound.com/ | Có (một phần) | **Free License with Attribution**: chỉ cho video online phát miễn phí (được monetize YouTube) + bắt buộc chèn attribution đúng 1 lần/video; **quảng cáo trả phí cần license trả phí**. |

## 2. Sound effects (4 kho)

| # | Nguồn | URL | Miễn phí? | Điều kiện cần nói đúng |
|---|---|---|---|---|
| 6 | Mixkit SFX | https://mixkit.co/free-sound-effects/ | Có | Theo Mixkit Sound Effects Free License: dùng trong video/dự án, kể cả thương mại; không phát hành lại file SFX đơn lẻ. |
| 7 | BigSoundBank | https://bigsoundbank.com/ | Có | CC0 1.0 / public domain: dùng thương mại tự do, không bắt credit (credit được khuyến khích). |
| 8 | 99Sounds | https://99sounds.org/ | Có | Royalty-free cho dự án cá nhân & thương mại (kể cả làm cho khách); **không bán/phát hành lại** file gốc; credit không bắt buộc. |
| 9 | Freesound | https://freesound.org/ | Có (một phần) | Thư viện lớn nhất; **mỗi sound một license** (CC0, CC-BY, CC-BY-NC...): phải lọc CC0/CC-BY nếu dùng thương mại, CC-BY thì ghi credit. |

## 3. Con số dùng được trên hình

- Tổng: **9 nguồn** = **5 kho nhạc nền** + **4 kho SFX**.
- "Miễn phí" là đúng cho cả 9 (đều có phần dùng miễn phí), nhưng **không** được nói "9/9 dùng thương mại tự do".
- Câu chốt an toàn: **"Miễn phí — đọc giấy phép từng bài trước khi xuất video."**
- Ebook: bài gốc nói team đã tổng hợp tài nguyên vào Ebook gửi trong group → CTA video A: "Ebook tổng hợp ở bài viết của team" (không bịa link, không bịa giá).

## 4. Nỗi đau cho video B (explainer, số liệu phải là VÍ DỤ)

- Người làm video cho shop/agency mỗi video phải: mò nhiều kho nhạc → nghe thử → tải → đọc giấy phép → ghi nguồn/credit → sợ bị tắt tiếng/gậy bản quyền.
- Thời gian mất: **ví dụ 2–3 tiếng/video**; **ví dụ ~40–60 giờ/tháng** nếu làm 20–25 video.
- Giải pháp kể chuyện: AI agent (1) nghe brief mood/thời lượng, (2) lọc track/SFX có giấy phép phù hợp, (3) báo lại kèm nguồn + giấy phép để người duyệt.
- Không hứa "không bao giờ bị gậy", không nói "an toàn 100%", không nêu tên thương hiệu thật trên màn hình.
- Credit bắt buộc ở outro/stat: **"Số liệu là ví dụ minh hoạ, không phải cam kết"**.

## 5. Ghi chú license cho artefact

- Video A: nhạc + SFX tự soạn CC0 (audio-smith), không sample bên thứ ba → ghi `MUSIC-LICENSE.md` trong project.
- Video B: bed mặc định của skill `explainer-ai-for-business-music` (LICENSE.txt mục 5: dùng được cho video thường; quảng cáo trả phí phải thay track có license) → ghi rõ trong README.
- Font: OFL (Be Vietnam Pro, Anton, Bangers, JetBrains Mono, Permanent Marker, Mali) — không cần làm gì thêm.
