# KIT footage-bum — Video từ footage quay tay + bum thông tin

Research cho kit `footage-bum` (G1) + luật tách (G2). Ngày lập: 2026-11-01.
Nguồn truy cập qua DuckDuckGo lite, đọc tóm tắt snippet + trang gốc khi cần.

## 1. Ngách này là gì

Người dùng **đã có footage tự quay** (điện thoại, talking-head, quay màn hình) và cần một bản dựng dọc 9:16
đăng được: cắt đoạn nói vô nghĩa, phụ đề khớp tiếng, thêm thẻ thông tin làm điểm nhấn.
Khác hoàn toàn nhóm kit "sinh nội dung từ prompt/ảnh" — đầu vào ở đây là **lời nói thật kèm mốc thời gian**.

## 2. Ba nguồn + lấy được gì

| # | Nguồn | Lấy được | Độ tin |
|---|---|---|---|
| 1 | `https://ads.tiktok.com/resources/help/article/tiktok-auction-in-feed-ads` | Safe zone do TikTok quy định thay đổi theo tỉ lệ khung, độ dài caption và thành phần tương tác; caption càng dài thì vùng an toàn càng hẹp. Có file safe-zone tải về. | Cao — tài liệu chính thức của nền tảng |
| 2 | `https://animatecaptions.com/blog/how-many-words-per-caption-line` | Caption word-by-word cho video ngắn: **1–3 chữ/lần hiện**; caption kiểu phụ đề truyền thống: **5–7 chữ/dòng**, tối đa 2 dòng. | Trung bình — blog công cụ, nhưng khớp thực nghiệm |
| 3 | `https://clickyapps.com/creator/captions/guides/timing-best-practices-readability-wpm` | Tốc độ đọc chuẩn **160–180 WPM**, độ dài dòng **32–42 ký tự**; vượt ngưỡng thì người xem bỏ chữ. | Trung bình — dẫn chuẩn ngành phụ đề |
| 4 | `https://kreateflo.com/blog/when-to-use-one-word-captions-vs-multi-line-captions-1` | Caption nhiều dòng **2–5 chữ/dòng** giữ watch-time tốt hơn cho video 30–90s; caption 1 chữ chỉ hợp làm nhịp nhấn 2 giây đầu. | Trung bình — blog ngành |

Kết luận số học dùng cho kit: chọn **3–4 chữ/cụm** — nằm giữa "1–3 chữ word-by-word" (quá giật) và
"5–7 chữ/dòng" (quá dày cho 9:16 có mặt người). Đo trên bản thật: **3,44 chữ/cụm**, 41 cụm / 57s ≈ 43 cụm/phút,
dưới ngưỡng 180 WPM.

## 3. Khuôn nội dung

- **Hook 0–3s**: một câu nêu khoảng cách hiểu biết; không chào hỏi, không "hôm nay mình sẽ".
- **Thân**: mỗi 4–8s một ý; mỗi ý có thể kèm 1 bum (chip/card/stamp) đúng lúc lời nói chạm ý đó.
- **Chốt**: CTA cụ thể (địa chỉ, hành động), không xin follow giữa video.
- Độ dài đích: **45–60s**. Trên 75s thì cắt bớt hoặc tách 2 video.

## 4. Số liệu & claim

- Không có số liệu riêng của kit này để tuyên bố. Mọi con số trong video phải lấy từ **lời người nói**;
  kit không được tự sinh số.
- Cấm: bịa số người dùng, bịa "đã kiểm chứng", hứa hẹn kết quả cụ thể.
- Disclosure: nếu footage có người khác, cần sự đồng ý của họ trước khi đăng.

## 5. Luật tách (G2)

| Kit gần nhất | Khác ở đâu |
|---|---|
| `tech-brief`, `explainer`, `product-promo` | Các kit đó **sinh hình từ template/asset**: không có footage thật, không có word-timestamp. `footage-bum` bắt buộc có video gốc + bản bóc băng. |
| `farm-market`, `comic-hype` | Dùng ảnh + hiệu ứng truyện; `footage-bum` giữ nguyên hình người thật, chỉ phủ lower-third. |
| `review`, `property` | Hai kit đó cần dữ liệu/giá/bản đồ; `footage-bum` không cần dữ liệu ngoài, chỉ cần lời nói. |

**Quy tắc chọn**: có footage tự quay + cần phụ đề khớp tiếng → `footage-bum`. Không có footage → dùng kit
template tương ứng, **không** đẻ thêm kit mới. Nếu footage thiếu bằng chứng (không số, không demo) → kit
phải **dừng và đề xuất quay thêm**, không tự bịa.

## 6. Đo bố cục (bài học riêng của kit)

Với talking-head crop 9:16, đo thực tế trên footage 2026-11-01: đỉnh đầu ở **28%** chiều cao, cằm ở **63%**.
Suy ra: mặt chiếm 538–1210px; vùng đặt bum an toàn là **trên đầu 170–480px** hoặc **dưới cằm 1220–1470px**;
caption ở 1590px+. Đặt bum ở "giữa khung" (830px) là che mắt — đã mắc và đã sửa.

## 7. Trạng thái đăng ký

**Không thêm vào `sokinl-ai/app/kits.mjs`** (2026-11-01). Lý do: block trong `kits.mjs` mô tả một kit
chạy bằng `node engine/build.mjs` với đầu vào text/ảnh trên Studio UI. Kit này chạy bằng CLI Python
(`video-kit-vn/studio/run.py`), cần **upload footage + chạy whisper word-timestamp** — UI hiện chưa có
luồng đó, thêm vào sẽ tạo thẻ kit bấm không chạy được.

Muốn đưa lên Studio thì phải làm trước: (1) endpoint upload footage, (2) job chạy whisper, (3) job render
Python. Đó là việc hạ tầng, tách khỏi nội dung kit → cần anh Long duyệt riêng.

Vì vậy kit sống ở `video-kit-vn/` với `kit.json` v3.0.0, bằng chứng G3 ở `out/footage-bum/`.
