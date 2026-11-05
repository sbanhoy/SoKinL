# KIT-CINEMATIC-EXPLAIN — Clip giải thích điện ảnh (G1 research)

Truy cập nguồn: 2026-11-04. Người làm: DSH. Trạng thái: G1 xong, chờ G2/G3. Slot #27 trong `kit-roadmap.md`.

## 0. Kit này giải quyết việc gì, cho ai

Chủ shop, kênh kiến thức, page tin tức cần một clip **30 giây** giải thích **một hiện tượng** (vì sao trời nồm, vì sao giá xăng tăng, chuyện gì đang xảy ra…) bằng **hình minh hoạ phong cách điện ảnh** — ảnh thật hoặc ảnh AI, chuyển động chậm kiểu Ken Burns, màu grade cinematic. Họ không có footage quay tay, không cần hoạt hình nhân vật, chỉ cần ảnh + motion + voice. Engine: ảnh + motion.

## 1. Nguồn

| # | Nguồn | Chốt điều gì | Độ tin |
|---|---|---|---|
| 1 | [visiva.ai — 30 Second Explainer Video Script and Timing Guide](https://visiva.ai/blog/inspiration/30-second-explainer-video) (22/06/2026) — **fetch OK** | Khung nhịp 30s: hook 0–3s → vấn đề 3–8s → giải thích 8–18s → lợi ích/chốt 18–25s → CTA 25–30s. Thoại 65–85 từ, nếu hình nặng thì 60–75 từ. Storyboard 5 shot. Danh sách lỗi: mở bằng logo, kể lịch sử, nhồi nhiều ý, hình không khớp lời, nói quá nhanh | Trung bình: blog tool AI, nhưng khung nhịp khớp với thực hành phổ biến, không dẫn số liệu tự công bố |
| 2 | [b2w.tv — 15 Best 30-Second Explainer Videos and How to Make One](https://www.b2w.tv/blog/30-second-explainer-videos) (10/2026) — **fetch OK** | 30s = 60–75 từ thoại, **3–5 cảnh**, 3 beat (hook nêu vấn đề → chỉ một cách hoạt động → một bước tiếp theo). Không mở bằng logo; logo để end card 2–3s. Bắt buộc caption vì nhiều người xem tắt tiếng. 9:16 cho Reels/Shorts. Test rõ: đưa 5 người không biết chủ đề, họ tóm lại đúng 1 câu là đạt | Trung bình cao: studio tự đếm transcript video thật của họ (bảng 38–85 từ), có benchmark 1.368 video |
| 3 | [cloudinary.com — Ken Burns Effect: Complete Guide](https://cloudinary.com/guides/image-effects/ken-burns-effect-complete-guide-and-how-to-apply-it) (cập nhật 05/05/2026) — **fetch OK** | Kỹ thuật thổi hồn vào ảnh tĩnh: pan/zoom bằng keyframe, **chuyển động chậm và tinh tế** mới sang; tốc độ phải khớp mood (chậm = trầm tĩnh, nhanh = kịch tính); dùng easing cho mượt; chọn ảnh có focal point rõ; zoom-out ngược để mở bối cảnh; đồng bộ chuyển động với voiceover/nhạc | Cao về kỹ thuật: tài liệu guide của Cloudinary, mô tả đúng chuẩn ngành dựng ảnh + motion |

## 2. Khuôn nội dung chốt cho kit

- **Tỉ lệ và dài:** 9:16 (1080×1920), **28–32 giây**, 30fps.
- **Số cảnh:** 4–5 cảnh, mỗi cảnh 1 ảnh chính + motion (Ken Burns chậm, 5–8%/cảnh, easing).
- **Bốn nhịp:**
  1. 0–3s **mở**: câu hỏi hoặc hình ảnh hiện tượng gây tò mò, không chào hỏi, không logo. Ví dụ: "Vì sao kính lại mờ khi trời nồm?"
  2. 3–18s **thân**: giải thích cơ chế bằng 2–3 ảnh minh hoạ, mỗi ảnh một ý, lời khớp hình. Tối đa 1 con số có nguồn.
  3. 18–25s **chốt**: tóm cơ chế trong 1 câu, hoặc hệ quả với người xem ("nghĩa là…").
  4. 25–30s **CTA/kết**: 1 bước tiếp theo duy nhất + logo end card 2–3s.
- **Thoại:** 60–75 từ tiếng Việt, giọng thật hoặc VieNeu; đọc thử, hụt hơi là cắt.
- **Chữ trên màn hình:** caption cháy máy 2–5 từ/cụm, không che chủ thể; xem tắt tiếng vẫn hiểu.
- **Âm thanh:** nhạc cinematic nền thấp hơn giọng 12–18 dB; chuyển động ảnh ăn khớp nhịp lời.
- **Nhãn bắt buộc:** chip "HÌNH MINH HOẠ" suốt video nếu ảnh là AI hoặc ảnh dàn dựng.

## 3. Số liệu

- Nguồn 2 có benchmark tự đếm (median explainer 88s, commercial 30s): số của studio bán dịch vụ → chỉ dùng định hướng thiết kế, không phát ngôn lên hình.
- Số liệu được phép lên hình: con số khách cung cấp **có URL nguồn + ngày**, ghi trong `facts.md` như kit `life-problem`. Không nguồn thì bỏ số, nói bằng lời定性 → thay: nói định tính, không kèm số.

## 4. Claim bị cấm

- Cấm số liệu không nguồn: "hàng triệu người", "tăng 300%", "90% chuyên gia" — không URL thì không lên hình.
- Cấm "khoa học đã chứng minh", "chắc chắn do X" với hiện tượng còn tranh luận; chỉ nói cơ chế đã đồng thuận và dẫn nguồn.
- Cấm cam kết kết quả, hứa hẹn ("xem xong sẽ hiểu ngay", "giải quyết triệt để").
- Cấm chứng thực giả, trích lời chuyên gia bịa.
- Cấm dùng ảnh người thật, logo tổ chức, ảnh báo chí không có quyền; ảnh AI phải dán nhãn minh hoạ.
- Cấm giật tít sai bản chất hiện tượng để câu view (fear-mongering về sức khoẻ, thiên tai, tài chính).

## 5. Luật tách

| Kit gần nhất | Khác ở đâu |
|---|---|
| `explainer` (Explainer AI, live) | 60–90s, chủ đề cố định "việc thủ công → AI agent làm thay", **không voice chỉ nhạc**, style phác chì sổ tay. Cinematic-explain: 30s, hiện tượng bất kỳ, **có voice + caption**, ảnh grade điện ảnh |
| `life-problem` (Giải thích vấn đề cuộc sống, live) | 40–70s, vấn đề hạ tầng/phí/giấy tờ **có bản đồ SVG vẽ dần + ≥2 con số có nguồn**. Cinematic-explain: hiện tượng tự nhiên/xã hội chung, không cần không gian hay số đo, minh hoạ bằng ảnh cinematic |

Quy tắc chọn: chủ đề là **quy trình AI thay người** → `explainer`. Vấn đề đời sống **có địa điểm + số đo** → `life-problem`. Cần **sơ đồ tư duy nhiều nhánh** → `big-canvas`. Còn lại, hiện tượng cần kể 30s bằng ảnh đẹp + voice → kit này.

## 6. Lỗi thường gặp khi làm kiểu video này

- Nhồi 2–3 hiện tượng vào 30 giây → mỗi ý một vệt nông, người xem không nhớ gì. Một video một hiện tượng.
- Ken Burns quá nhanh hoặc zoom quá sâu → chóng mặt, mất chất "điện ảnh". Chậm, tinh tế, có easing.
- Ảnh không khớp lời thoại: lời nói "hơi nước ngưng tụ" nhưng hình là bầu trời → mất tin cậy. Mỗi câu một hình đúng ý đó.
- Mở đầu bằng logo hoặc "Xin chào các bạn" → rớt người xem trong 3 giây đầu.
- Nhạc cinematic to át giọng, hoặc caption đè lên chủ thể ảnh.

## 7. Việc còn lại của kit này

- G2: đã trả lời bằng bảng luật tách ở trên; đối chiếu lại khi dựng template với `explainer` và `life-problem`.
- G3: dựng mẫu 9:16 dài ~30s, 4–5 cảnh ảnh + Ken Burns, voice VieNeu, QC −14 LUFS, chip "HÌNH MINH HOẠ".
