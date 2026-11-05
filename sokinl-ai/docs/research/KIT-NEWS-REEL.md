# KIT-NEWS-REEL — Bản tin ảnh dọc, tin nóng (G1 research)

Truy cập nguồn: 2026-11-04. Người làm: DSH (chat command-code). Trạng thái: G1 xong, chờ G2/G3.
Slot #18 trong `.agents/state/kit-roadmap.md`. Câu hứa mặt tiền: "Bản tin 40–55 giây: ảnh báo chí, tiêu đề cố định, giọng đọc."

## 1. Kit này giải quyết việc gì, cho ai

Biến một tin nóng (hoặc cụm 2–3 tin cùng chủ đề) thành bản tin dọc 40–55 giây: ảnh báo chí tĩnh chuyển động nhẹ, thanh tiêu đề cố định, giọng đọc TTS tiếng Việt, phụ đề cháy máy, nguồn ghi trên hình. Dành cho kênh tin TikTok/Reels/Shorts và shop/page muốn điểm tin ngành mỗi ngày mà không có footage, không có người lên hình. Họ engine: ảnh + TTS + phụ đề — giống pipeline "bài báo → video tin dọc" đã có tool Việt làm được (nguồn 3).

## 2. Nguồn

| # | Nguồn (đã `web_fetch` kiểm 2026-11-04, mở được, đúng chủ đề) | Chốt điều gì | Độ tin |
|---|---|---|---|
| 1 | [Reuters Institute — How publishers are learning to create and distribute news on TikTok](https://reutersinstitute.politics.ox.ac.uk/how-publishers-are-learning-create-and-distribute-news-tiktok) (Nic Newman, 08/12/2022) | Chốt **câu mở và nhịp**: "3 giây đầu là quan trọng nhất, như headline thời nay" (The News Movement); câu đầu tiên quyết định giữ chân (Kleine Zeitung); format chuẩn của Ac2ality là "5 điều cần biết hôm nay" gói trong 1 phút; thước đo complete rate tốt là >60% thời lượng; người xem trẻ lo tin giả trên TikTok → tin phải dẫn nguồn để khác biệt | Cao: nghiên cứu của Đại học Oxford, phỏng vấn 20 toà soạn |
| 2 | [Nieman Lab — News outlets push vertical video to the homepage](https://www.niemanlab.org/2024/12/news-outlets-push-vertical-video-to-the-homepage/) (02/12/2024) | Chốt **cầu thị trường và dạng bản tin không cần mặt người**: RISJ đo 66% người khảo sát xem video tin ngắn mỗi tuần; NYT đang làm "text-led stories trên nền B-roll" và video minh hoạ bằng ảnh, đồ hoạ, bản đồ zoom theo lời đọc — đúng họ ảnh + voiceover; khán giả không xoay ngang điện thoại → dọc là mặc định | Cao: báo ngành journalism, dẫn số RISJ và phỏng vấn WaPo/NYT/Economist |
| 3 | [GitHub — pennydinh/penny-video-news-ai](https://github.com/pennydinh/penny-video-news-ai) (tool Việt, README tiếng Việt) | Chốt **họ engine và tiêu chí chọn tin**: pipeline link bài báo → kịch bản AI → TTS tiếng Việt → phụ đề khớp từng chữ (Whisper) → template Remotion → MP4 1080×1920, dài 45–75 giây; tin hợp là tin **có số liệu, mốc thời gian, diễn biến** (công nghệ, kinh doanh, tài chính); tin không hợp là tin cần footage thực tế (thể thao, sự kiện trực quan) và bài tâm sự không cấu trúc tin | Trung bình: repo nhỏ (3 sao) nhưng là bằng chứng pipeline chạy được, mô tả khớp engine kit này |
| 4 | [jpgtomp4.com — How Long Should Each Photo Stay in a Video Slideshow?](https://jpgtomp4.com/blog/photo-slideshow-duration-pacing-guide/) (03/08/2026) | Chốt **thời lượng từng ảnh**: TikTok/Reels 1,8–2,5 giây/ảnh; ảnh có chữ hoặc cần đọc thì 4–6 giây; Ken Burns zoom nhẹ 1,05x + crossfade 0,5s để ảnh không chết; khung kết giữ tĩnh 2–3 giây; cấm transition 3D loè loẹt và cấm nhịp ngẫu nhiên lúc 1s lúc 6s | Trung bình: blog của tool convert ảnh, nhưng số khớp quy tắc dựng slideshow phổ biến |

Nguồn 4 (jpgtomp4) là blog bán tool như 2 nguồn blog của KIT-UNBOXING: số liệu tự công bố, chỉ dùng làm định hướng thiết kế, không phát ngôn trong video. Số 66% (nguồn 2) và complete rate >60% (nguồn 1) là số đo của RISJ/công bố toà soạn — trích được nếu dẫn đúng "theo Reuters Institute".

## 3. Khuôn nội dung chốt cho kit

- **Tỉ lệ và dài:** 9:16 (1080×1920), **40–55 giây** — đúng câu hứa mặt tiền; dưới 40 không đủ thân tin, trên 55 rớt complete rate.
- **Số cảnh:** 8–12 cảnh ảnh. Mỗi ảnh **2,5–4 giây** theo độ dài câu đọc (nguồn 4: sàn 1,8s, trần 4s cho feed; ảnh nhiều chữ 4–6s). Nhịp cắt theo câu thoại, không cắt đều máy móc.
- **Chuyển động ảnh:** Ken Burns nhẹ 1,05–1,08x hoặc pan ngang chậm; crossfade ≤ 0,5s hoặc hard cut theo phách câu. Không hiệu ứng 3D.
- **Bốn nhịp:**
  1. 0–3s **mở**: ảnh mạnh nhất + tiêu đề tin đầy đủ trên thanh cố định. Câu mở là chính tin — "Cái gì, ở đâu, khi nào" — không chào hỏi, không dạo đầu (nguồn 1: 3 giây đầu = headline).
  2. 3–35s **thân**: 3–5 mốc diễn biến theo trật tự thời gian hoặc nhân–quả, mỗi mốc 1–2 ảnh, mỗi ảnh một góc nguồn nhỏ ("Ảnh: X" / "Nguồn: X"). Số liệu chỉ đọc số đắt, chi tiết để trên chữ.
  3. 35–48s **chốt**: hệ quả hoặc "điều gì tiếp theo"; nếu tin còn chờ xác nhận thì nói thẳng trạng thái ("chưa có xác nhận chính thức").
  4. 48–55s **CTA/kết**: giữ khung tĩnh 2–3s (nguồn 4), logo kênh + 1 câu mời theo dõi, không nhồi CTA thứ hai.
- **Tiêu đề cố định:** thanh headline nằm nguyên vị trí suốt video (kiểu bản tin truyền hình), đổi chữ khi sang tin con nếu là bản tin cụm; chừa 120px trên, 220px dưới cho UI TikTok.
- **Phụ đề:** cháy máy 2–5 từ/cụm, khớp từng chữ theo audio (họ Whisper align như nguồn 3), không che mặt nhân vật trong ảnh báo chí.
- **Âm thanh:** giọng TTS Việt rõ, tốc độ tin tức (nhanh hơn hội thoại thường một bậc); nhạc nền tin tức nếu có thì thấp hơn giọng 12–18 dB; không dùng nhạc trend lời hát đè lên tin.
- **Đầu vào tối thiểu:** chủ đề 1 dòng; 3–5 mốc sự kiện kèm nguồn; 5–10 ảnh có quyền dùng + credit từng ảnh; giọng đọc (TTS mặc định).

## 4. Số liệu

- Số được phép lên hình: số **có trong bài nguồn**, ghi nguồn trên hình. Không có nguồn → bỏ số (giữ luật KIT-UNBOXING §3).
- Số 66% xem video tin ngắn mỗi tuần (RISJ, qua Nieman Lab) và 49% nhà xuất bản lớn lên TikTok (RISJ 2022): chỉ dùng trong tài liệu định hướng, không đọc trong bản tin trừ khi làm tin về chính ngành báo.
- Cấm làm tròn/xê dịch số của nguồn để câu giật gân ("khoảng 100" thành "hàng trăm").

## 5. Claim cấm

- Cấm khẳng định tin chưa được xác nhận: "chắc chắn", "đã xác nhận", "chính thức" khi nguồn chưa nói vậy — phải đọc đúng trạng thái tin ("theo đưa tin ban đầu", "chưa có xác nhận").
- Cấm số liệu không nguồn, cấm đoán tương lai như sự thật: "sẽ tăng giá", "sẽ bị bắt", "sắp phá sản".
- Cấm suy diễn động cơ, kết luận pháp lý/y tế/tài chính thay toà án, bác sĩ, cơ quan quản lý.
- Cấm chứng thực giả, phỏng vấn bịa, giọng "nhân chứng" không có thật.
- Cấm ảnh không thuộc sự kiện (ảnh stock, ảnh AI, ảnh vụ cũ) mà không gắn nhãn "ảnh minh hoạ"; cấm ảnh báo chí không có quyền dùng hoặc thiếu credit.
- Cấm tít giật bẩn kiểu "sốc", "kinh hoàng" vượt quá nội dung nguồn; không đe doạ, không kích động với tin tai nạn, tội phạm.
- Tin về cá nhân đang bị điều tra: ghi "ông/bà X bị cáo buộc", không viết như đã có tội.

## 6. Luật tách

| Kit gần nhất (đang live) | Khác ở đâu |
|---|---|
| `tech-brief` (Giải thích công nghệ) | Giải thích **cơ chế/vì sao** của 1 chủ đề công nghệ trên bảng vẽ dần, 60–240s, không cần ảnh, không có thanh headline. `news-reel` là **tin nóng có diễn biến**: cái gì xảy ra, khi nào, ở đâu, 40–55s, dựng bằng ảnh báo chí. Tin công nghệ cần giải thích "vì sao nhanh hơn" → `tech-brief`; tin ra mắt/sự cố/vòng vốn cần kể diễn biến kèm ảnh → `news-reel` |
| `footage-bum` (Video tự quay) | Có **footage động thật** + words.json. `news-reel` chỉ có **ảnh tĩnh** + TTS. Có clip sự kiện → `footage-bum`; chỉ có ảnh báo chí → `news-reel` |
| `kinetic-type` (Chữ động theo nhạc) | Data-only, chữ là nhân vật chính, chạy theo nhạc, không kể tin, không cần nguồn. `news-reel` chữ là phụ đề + headline, xương sống là **sự kiện có nguồn**. Làm quote/trích dẫn nghệ thuật → `kinetic-type` |

Không có ảnh báo chí hợp quyền mà vẫn muốn làm tin → **không làm**, hoặc chuyển `tech-brief` (bảng vẽ, không ảnh). Không nặn ảnh AI giả làm ảnh sự kiện.

## 7. Lỗi thường gặp

- Ảnh không khớp lời: giọng đọc nói địa điểm A, ảnh hiện địa điểm B → mất niềm tin ngay; rà từng cặp ảnh–câu trước khi render.
- Ảnh ngang crop vào 9:16 làm vỡ bố cục, mất chủ thể; chọn ảnh dọc hoặc crop có chủ đích quanh chủ thể, kiểm lại bằng QC khung.
- Đọc hết mọi con số thành liệt kê đều đều; chỉ đọc số đắt nhất mỗi mốc, số phụ để trên chữ.
- Thiếu credit nguồn trên ảnh → trông như tin giả; mỗi ảnh một dòng nguồn nhỏ là bắt buộc, không phải tuỳ chọn.
- Nhịp đều máy móc 3,0s/ảnh suốt video; cắt cảnh theo điểm dứt câu thoại, ảnh chốt tin giữ lâu hơn 1 nhịp.

## 8. Việc còn lại của kit này

- G2: bảng luật tách ở trên đã nêu 3 kit live; đối chiếu lại `tech-brief` khi dựng template để không trùng component headline.
- G3: dựng mẫu 9:16 dài 40–55s bằng một tin công nghệ thật có ≥3 nguồn + ảnh có quyền, chạy `qc-video.sh` và gate LUFS/khung đen, ra `qc.json`.
