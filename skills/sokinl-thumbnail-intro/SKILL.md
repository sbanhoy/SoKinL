---
name: sokinl-thumbnail-intro
description: Use when a SoKinL video needs its packaging — thumbnail, the fixed SoKinL brand intro (kiểu Pixar/Netflix), or the per-video intro (câu sốc nhất / đoạn kết quả kéo lên đầu). Skill con «Thumbnail» của minimal-talking-head. Gọi khi anh nói "làm thumbnail", "intro", "hook mở đầu", "intro thương hiệu", "đưa câu sốc lên đầu".
---

# Thumbnail + intro (sokinl-thumbnail-intro)

Skill con số 3 của `minimal-talking-head` (bảng 5 skill con, anh Long chốt 16/12/2026). Anh Long 17/12/2026: «thumbnail và intro quảng cáo sokinl anh muốn do Gem tạo, em là người đưa ra thiết kế».

**Phân vai (không đổi):**
- **Opus (chỉ huy) thiết kế:** bố cục, tiêu điểm, hook, màu, chuyển động, mốc thời gian, prompt; rồi nghiệm thu.
- **Gem tạo hình:** ảnh thumbnail, lớp hình/chuyển động intro thương hiệu (phiếu `.agents/inbox/gem/`, `map/phong-ban/gemini.md`; clip qua Flow theo skill `ds-flow-video`: ảnh tĩnh duyệt trước, 1 clip hero rồi mới chạy loạt).
- **Chữ, logo, tagline: Opus ghép bằng code** (HTML/Remotion) đè lên hình Gem. Ảnh/video AI hay méo chữ có dấu và logo.
- **DSH:** cắt, ghép, render intro từng video (cơ khí).

**Mọi video đều làm đủ, kể cả bản training** (luật L8 skill minimal, anh 17/12: «vẫn phải là 1 video hoàn chỉnh dù có đăng video hay không, làm mới có kinh nghiệm»).

**Thương hiệu (anh chốt 17/12):** logo **SoKinL Studio** (chữ xanh đậm, chấm cam; bản dùng trong vid1214 v3) · tagline **«đội AI làm video»**. Logo giữ đúng màu gốc, không tô lại theo theme video.

## 1. Thứ tự đầu video

`[intro từng video 2–5 s] → [intro thương hiệu 1,5–2 s] → thân video`

Giống phim bộ: cảnh mở giật gân trước, logo hãng sau. Logo không đứng ở giây 0 (người xem lướt đi).

## 2. Intro thương hiệu (cố định, dùng cho mọi video)

Như intro Pixar / Netflix: mỗi lần y hệt, có 1 tiếng logo riêng dễ nhớ.
- **Ý tưởng (anh Long chốt 17/12, thay ý phiếu→chip cũ):** 4 thẻ màu gốc của 4 agent chính **Claude · DeepSeek · Gemini · Apple (Mac mini)** vào theo chiều kim đồng hồ (12h→3h→6h→9h) thành vòng tròn, xoay vòng, rồi 4 thẻ biến thành 4 nét của chữ **S**, sau đó điền đủ thành **SoKinL Studio**. Toàn bộ bằng code (logo thật, không qua Gem/Flow). Mã: `work/2026-12-17-intro-sokinl/v2/intro.html`.
- **Hai bản:** ngắn 1,5 s (video ngắn) · đầy đủ 3 s (video dài).
- **Màu cố định**, không theo theme từng video: nền kem/trắng để hợp mọi theme; logo màu gốc.
- **Tiếng logo** ~0,6 s thiết kế theo hình (ký phiếu → chip xếp lại), không lấy whoosh có sẵn (luật L6 skill minimal).
- Làm **một lần**, lưu `assets/reusable/intro-sokinl/` + 1 dòng `assets/INDEX.md`; video sau chỉ ghép lại.
- **Phép thử:** (1) 2 file `intro-sokinl-1.5s.mp4`, `intro-sokinl-3s.mp4`, 1080×1920 30 fps, thời lượng ±1 khung; (2) khung cuối có logo đúng màu (đếm pixel theo mã hex logo > 0, cách đo ở learned skill `thumbnail-qc-bang-ma`); (3) tagline là chữ code, đúng dấu; (4) anh duyệt ảnh tĩnh trước khi Gem làm clip.

## 3. Intro từng video (câu sốc nhất kéo lên đầu)

Trend video ngắn lâu nay: lấy câu sốc nhất, chất nhất, hoặc đoạn kết quả, đưa lên đầu. Ví dụ của anh: video BĐS 2027 (suy thoái, đóng băng, đòn bẩy) mở bằng «Năm 2027 ai nắm BĐS càng nhiều thì càng chết».
- **Nguồn:** văn bản chuẩn của skill `sokinl-tach-loi` (lời thật, có mốc từ).
- **Chọn câu:** khẳng định mạnh · cụ thể (năm, số, đối tượng) · đứng một mình vẫn hiểu · ≤ 5 s. Không có câu nào đạt thì lấy **đoạn kết quả** (vd khung video đã làm xong, con số cuối).
- **Giữ thật:** cắt nguyên văn, trọn ý, không cắt giữa mệnh đề làm đổi nghĩa («nửa sự thật không phải sự thật», anh 15/12). Câu đó **vẫn nằm lại trong thân video** để người xem có đủ ngữ cảnh.
- Phụ đề nhấn to theo theme của video (chữ nhấn = ý chính, không nhấn từ đệm).
- Ghi vào `J/planning_document.md`: `Intro video: <mốc từ>–<mốc tới> «câu nguyên văn» · lý do chọn`.
- **Phép thử:** (1) chuỗi chữ của intro có nguyên văn trong văn bản chuẩn; (2) mốc đầu/cuối rơi vào ranh câu hoặc ranh mệnh đề (không giữa cụm từ), đo bằng mốc từ; (3) cùng câu xuất hiện lại trong thân; (4) dài ≤ 5 s.

## 4. Thumbnail

- **Opus ghi brief** vào phiếu Gem: tiêu điểm (1 thứ duy nhất mắt thấy trước), điểm nhấn, hook chữ ≤ 5 từ theo skill `quy-luat-content-viet`, bố cục, màu theo theme video (L7). Hook thumbnail nên cùng ý với intro từng video.
- **Gem tạo ảnh nền/nhân vật**; chữ hook và logo Opus ghép bằng code.
- **Kích thước:** 9:16 (1080×1920) bắt buộc; 16:9 (1280×720) khi đăng YouTube dài.
- **Phép thử** (learned skill `thumbnail-qc-bang-ma`): (1) đúng kích thước; (2) thu về rộng 180 px vẫn đọc được hook, còn dấu; (3) logo đúng màu (đếm pixel > 0); (4) mặt người (nếu có) không bị AI biến dạng, so với ảnh gốc.

## 5. Đầu ra mỗi video

`J/thumb/` (thumbnail + file html ghép chữ) · `J/intro/` (intro từng video + dòng trong planning_document) · intro thương hiệu lấy từ `assets/reusable/intro-sokinl/`.

## Không được làm
- Không để Gem vẽ chữ/logo vào ảnh rồi dùng luôn.
- Không bịa câu sốc, không ghép hai câu xa nhau thành một câu mới.
- Không đổi logo/tagline khi anh chưa duyệt.
