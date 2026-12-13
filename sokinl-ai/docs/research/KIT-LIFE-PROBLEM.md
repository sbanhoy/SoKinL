# Research — Kit `life-problem` (Giải thích vấn đề cuộc sống, 9:16)

Ngày làm: 2026-11-01. Người làm: DSH. Trạng thái: G1 xong, G2 xong, G3 chờ render mẫu.
Kit đích: `kits/kit-life-problem-9x16/` (engine Chrome+ffmpeg, không phụ thuộc kit khác).

---

## 1. Nguồn (≥3, có URL + ngày truy cập)

| # | Nguồn | Lấy được gì | Độ tin |
|---|---|---|---|
| 1 | [vi.wikipedia — Tuyến metro số 1 (TP.HCM)](https://vi.wikipedia.org/wiki/Tuy%E1%BA%BFn_metro_s%E1%BB%91_1_%28Th%C3%A0nh_ph%E1%BB%91_H%E1%BB%93_Ch%C3%AD_Minh%29) — truy cập 2026-11-01 | 19,7 km; **14 nhà ga** + 1 depot; danh sách ga đầy đủ (Bến Thành → Bến xe Suối Tiên); "phần lớn đi trên cao… có đoạn đi ngầm tại khu vực trung tâm" | Cao (bài có bảng ga, dẫn nguồn riêng) |
| 2 | [en.wikipedia — Ho Chi Minh City Metro Line 1](https://en.wikipedia.org/wiki/Ho_Chi_Minh_City_Metro_Line_1) — truy cập 2026-11-01 | 19.7 km; tốc độ thiết kế 110 km/h trên cao / 80 km/h ngầm; thứ tự ga L1-01…L1-14 (Opera House = Nhà hát Thành phố; Ba Son; Văn Thánh; Tân Cảng…) | Cao (khớp nguồn 1) |
| 3 | [Kênh `@vis.giuxe`](https://www.tiktok.com/@vis.giuxe) — khảo sát 20 video gần nhất bằng `yt-dlp --flat-playlist`, 2026-11-01 | 20 video gần nhất: 50–110 s; các tập **hạ tầng/quy hoạch** đạt 24k–258k view (kẹt xe CMT8 258k; cầu đi bộ 194k; Sài Gòn lún 159k), trong khi tập chuyện nhà đất đời thường chỉ 2k–67k | Trung bình (số công khai, tại thời điểm khảo sát) |

Đã tải và teardown trực tiếp 2 video tham chiếu (50 s và 69 s) bằng `yt-dlp` + cắt frame + Whisper (vi) + soi frame bằng `gemini-3.8-flash-high` (proxy local). Ghi chú teardown: frame mẫu ở `/tmp/kit-life-ref` (tạm), kết luận nằm ở mục 2.

---

## 2. Khuôn nội dung đo được từ video tham chiếu

**Video A — "Metro Cần Giờ ~50 km chỉ 2 ga" (50 s):**

- Cấu trúc lời: nêu sự thật + **đố** ("đoán coi có mấy ga") → trả lời (2 ga) → con số phụ (12–13 phút) → **đối chiếu** (metro số 1: ~20 km mà 14 ga) → đặt tên cơ chế ("ga dày = gom khách; ga thưa = thang máy nằm ngang") → **ai bị bỏ lại** (người ở giữa: Tân Thuận, Nhà Bè, Bình Khánh) → twist (4 ga giữa có trong kế hoạch nhưng giai đoạn sau) → **câu chốt** ("muốn biết tuyến làm cho ai, đếm số ga là biết").
- Hình: 100% CGI/bản đồ (không footage, không người dẫn), camera push-in/pan, tuyến vẽ dần, thẻ tiêu đề trắng + tab cam chữ dọc, pill số liệu nổi, chip disclaimer góc trái ("hướng tuyến minh hoạ"), mascot góc phải dưới ở đoạn kết.
- Nhịp: ~15–17 lần đổi hình / 50 s ≈ **3 s/nhịp**.

**Video B — "9 tháng chỉ thấy rào tôn" (69 s):**

- Giữ mascot, đổi banner sang dải hazard vàng-đen theo chủ đề công trường; thêm **mặt cắt địa chất** + thước đo ("47 m ≈ 15 tầng") và mô hình thi công.
- Bài học: banner phải **đổi biến thể theo chủ đề** (vé / hazard / hồ sơ / hoá đơn), nhưng hệ typography và bảng màu giữ nguyên.

**Số liệu dùng được:** độ dài 50–77 s; text-on-screen chỉ 3–7 từ/cụm; chữ HOA đậm; 1 banner + tối đa 2 pill/khung; không host.

---

## 3. Claim bị cấm & disclosure

- **Cấm**: bịa số km/ga/chi phí; quy kết cá nhân; nói "sắp khởi công/đã duyệt" khi chưa có văn bản; dùng ảnh vệ tinh Google/không license làm nền.
- **Bắt buộc**: chip `HÌNH MINH HOẠ — KHÔNG PHẢI BẢN ĐỒ THẬT` suốt video (vì bản đồ do engine vẽ); mọi số phải có dòng trong `facts.md`.
- Chủ đề đang tranh chấp/kiện: thêm chữ "theo hồ sơ công bố" và không dùng giọng quy kết.

---

## 4. Luật tách (G2)

| Kit gần nhất | Khác ở đâu |
|---|---|
| `tech-brief` | tech-brief giải thích **sản phẩm/công nghệ** trên bảng vẽ; life-problem giải thích **không gian đời sống** (tuyến, khu, phí) bằng bản đồ/mặt cắt + đố số |
| `explainer` | explainer dạy **quy trình 3 bước** cho doanh nghiệp; life-problem **bóc cơ chế một hiện tượng** và cho người xem công cụ đọc ("đếm ga là biết") |
| `option-compare` | option-compare chọn hộ 1 trong 3–4 lựa chọn cùng trục; life-problem không chọn hộ, chỉ đặt 2 con số cạnh nhau để lộ bản chất |
| `big-canvas-mindmap` | big-canvas là bản đồ tư duy 90–180 s; life-problem 40–70 s, tuyến tính, một tuyến/một mặt cắt |
| `mythfact` (custom) | mythfact bẻ tin sai có nguồn, 20–30 s; life-problem không "đúng/sai" mà "đọc con số thế nào" |

Nếu chủ đề **không có yếu tố không gian hoặc số đo** → dùng `explainer`, **không** đẻ thêm kit.

---

## 5. Quyết định triển khai

- Engine riêng (HTML/CSS + Chrome headless + ffmpeg), **không** mượn scene của kit khác → giữ luật "1 video = 1 kit = 1 look".
- Bản đồ là **hình vẽ minh hoạ** (lưới phố + sông + tuyến), không phải ảnh vệ tinh → tránh license, nhưng buộc phải có chip disclaimer.
- Voice VieNeu 1 take (Thiện Minh — nam, kể chuyện), caption 2–5 từ/cụm lấy từ word-timing thật.
- Nhạc: mặc định **không nhạc**; thêm thì phải có license + ghi `MUSIC-LICENSE.md`.
