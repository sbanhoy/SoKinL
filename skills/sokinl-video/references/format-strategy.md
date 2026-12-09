# Format strategy — kit là vertical, không phải format luân phiên

Ghi lại kết luận trao đổi với chủ dự án ngày 2026-10-23 (sau khi làm 4 video demo). Mục đích: quyết định **format nào dùng cho chủ đề nào**, khi nào **không dùng kit**, và khi nào nên **đầu tư custom format** thay vì mua/thêm kit.

## 1. Nguyên tắc gốc

6 kit SoKinL AI (playbook `sokinl-kit-*`) dùng **cùng một engine** (HyperFrames) nhưng **khác story schema + scene types + audience + intent**. Vì vậy:

- **Kit = vertical template cho một loại nghiệp vụ nội dung**, không phải "5 style luân phiên".
- **Không thể xoay kit cho cùng một chủ đề.** Ví dụ: so sánh 5G vs 6G mà dùng kit farm (schema hook/label/photo/offer) là sai nghiệp vụ; dùng option-compare cũng sai vì chỉ có 2 lựa chọn và người xem không "chọn" thế hệ mạng — họ cần hiểu khác biệt.
- Đa dạng **không** đến từ việc xoay 6 kit, mà từ: (a) chọn đúng kit theo intent; (b) custom format khi không kit nào khớp; (c) nhận diện series nếu cố ý giữ 1 look.

## 2. Bảng intent → công cụ (cho TẤT CẢ chủ đề, không riêng tech)

| Intent nội dung | Kit hiện có? | Công cụ |
|---|---|---|
| Giải thích 1 khái niệm/tin công nghệ trên bảng vẽ | Có | `sokinl-kit-tech-brief` |
| Chọn 1 trong 3–4 lựa chọn **cùng một trục** | Có | `sokinl-kit-option-compare` |
| Ra mắt/sale tính năng, sản phẩm, bộ tài nguyên (hype) | Có | `sokinl-kit-comic-hype` |
| Bán sản phẩm **vật lý** từ ảnh/clip người bán | Có | `sokinl-kit-farm-market` |
| Quảng cáo **1–6 sản phẩm vật lý của một shop**, music-only, ảnh + giá từ listing | Có | `sokinl-kit-product-promo` |
| Bán **giải pháp AI/tự động hoá** bằng cách map quy trình tay → agent | Có | `sokinl-kit-explainer` |
| **So sánh 2 bên, nhiều tiêu chí** (5G vs 6G, thuê editor vs AI) | **Không** | custom format (đề xuất "Face-off") hoặc `ds-tao-video` |
| **Myth vs Fact / 1 hiểu lầm + sự thật** | **Không** | custom format (đề xuất "Myth vs Fact") |
| Tutorial/thao tác UI từng bước | Không | `ui-demo`, `video-editing` (quay màn hình) |
| Case study / kết quả thực tế có số liệu | Không | custom hoặc tech-brief có chart |
| Story/vlog/personal brand | Không | `ds-tao-video` + footage thật |
| News reaction/hot take nhanh | Không | tech-brief (nếu đủ facts) hoặc custom |
| Listicle trung lập "top N" | Không | option-compare/custom tuỳ trục |

**Quy tắc:** topic → intent → kit. Không có kit khớp → 3 lựa chọn: (1) custom format hẹp, (2) dựng tay bằng `ds-tao-video` (Remotion/FFmpeg), (3) không làm nếu thiếu reference/gu. **Không ép kit sai nghiệp vụ.**

## 3. Custom format là gì (không phải kit mới)

Một custom format = 5 thành phần:
1. **Format card 1 trang** (intent, độ dài, scene sequence, câu chốt, CTA);
2. **Data schema JSON** (chủ đề + số liệu + nguồn; người dùng không phải viết code);
3. **Template code** (Remotion/React; animation tính từ `useCurrentFrame()` — deterministic, không cần chỉnh timeline tay);
4. **Render + QC script** (reuse ffprobe/LUFS/contact sheet/gate hiện có);
5. **3 still-frame style** để duyệt trước khi animate.

**Không gồm:** engine mới, bộ art/prop, 20 biến thể, hiệu ứng phức tạp. Effort tham chiếu: **1 format hẹp ≈ 1–2 buổi làm việc** gồm 2–3 vòng duyệt still/10s proof. Rủi ro chính là **gu**, không phải kỹ thuật.

## 4. Hai format custom đề xuất (chỉ cho nhóm so sánh/giáo dục)

### 4.1 Face-off (2 bên, nhiều tiêu chí) — 35–45 s
- Hook 2 nhãn "A vs B" (không logo bên thứ ba) → 2 định nghĩa 1 dòng (có nguồn) → 3–4 tiêu chí dạng thanh so sánh có số + đơn vị + source chip → insight "không phải cuộc đua, mà là…" → brand + CTA.
- Dữ liệu: `{A, B, criteria:[{label, a, b, unit, source}], insight, cta}`.
- Dùng khi: đúng 2 bên, có tiêu chí đo được, có nguồn. Không dùng khi >2 lựa chọn, chủ đề cảm tính, hoặc cần "chọn 1" (dùng option-compare).

### 4.2 Myth vs Fact — 20–30 s
- Myth (to, gạch/glitch) → Fact + nguồn → brand. Dữ liệu: `{myth, fact, source, cta}`.
- Dùng cho: hiểu lầm phổ biến về tech/AI/creator economy. Không dùng khi cần nhiều bước lập luận (dùng tech-brief).

> Hai format này chỉ giải nhóm **so sánh/giáo dục**. Các nhóm khác (product demo số, tutorial, case study, story…) **vẫn chưa có format** — cần quyết riêng, không được giả định là đã có.

## 5. Quy trình duyệt "gu" (không cần chủ dự án biết thiết kế)

1. Agent dựng **3 still-frame style** (A/B/C) cho đúng format.
2. Chủ dự án chọn 1 (nhìn 5 giây/nhìn tổng thể, không cần thuật ngữ).
3. Agent làm **10s proof** (đúng vibe, đúng nhịp); chủ dự án duyệt/không.
4. Làm **2–3 video thật**, đo phản hồi.
5. Chỉ khi format chứng minh hiệu quả mới **productize** (đóng gói template/kit).
- **Acceptance card** cho người duyệt (5 câu Có/Không): chữ đọc được khi tắt tiếng? đúng brand? số/source khớp lời? nhịp vừa? muốn đăng?
- Agent reviewer độc lập giữ vai trò kỹ thuật/nội dung như gate A/B/C hiện tại; **không thay gu người**.

## 6. Điều không làm

- Không xoay 6 kit cho cùng chủ đề; không ép chủ đề vào kit sai nghiệp vụ.
- Không xây "kit mới" trước khi có format chứng minh + reference/gu.
- Không hứa "custom format = 10 video như 1" — nó khác kit, chất lượng phụ thuộc số vòng duyệt.
- Không tự quyết thay chủ dự án về việc đầu tư format nào khi chưa chốt hướng.

## 7. Trạng thái (cập nhật 2026-10-23 10:30)

- Đã thống nhất: 5 kit là 5 vertical; không luân phiên; chủ đề không khớp kit → custom hoặc không làm.
- **Đã chốt:** đầu tư **Face-off + Myth vs Fact**; đi **hướng A** (3 style board trước, không render video). Nhóm nội dung khác (product demo số, tutorial, case study, story) **để sau**, khi 5 kit đã thật tốt.
- **Đã dựng xong style board v1:** `custom-faceoff-styles/` (3 hướng: Signal Grid / Editorial Paper / Broadcast Split; mỗi hướng 3 khung: hook Face-off, bảng tiêu chí, Myth vs Fact; mock 5G vs 6G). Đang chờ chủ dự án chọn 1 hướng.
- **Bước tiếp sau khi chọn style:** 10s proof (nhịp/motion) → 2 video thật (1 Face-off, 1 Myth vs Fact); nếu style chưa ổn → hướng B (chủ dự án gửi reference).
- Nếu làm custom: theo `AGENTS.md` mục 9 (đọc `COORDINATION.md`, claim render lock khi render video, brand SoKinL AI, review ≠ author).


## 8. Style 03B đã chốt (2026-10-23 11:00)

- **03B = layout Broadcast Split + palette Editorial Paper.** Tiêu đề Archivo 900; karaoke **Tahoma**; body Be Vietnam Pro; label JetBrains Mono.
- Header góc phải = **tiêu đề video**, **ẩn sau ~4–5s** (hook only); các cảnh sau chỉ còn logo.
- Ticker/footer: **static, fit khung** (không marquee trần gây cắt chữ). Nội dung thật: tiêu chí + nguồn.
- Frame Myth/Fact: nền giấy sạch, **không line chéo/mảng chéo**; chỉ divider dọc + stamp BUSTED.
- Không đưa text mockup/meta vào khung: `STYLE …`, `35–45s…`, `MINH HOẠ`, `BẢN NHÁP…`, `SỐ LIỆU SẼ KIỂM`.
- Spec đầy đủ + bài học UI: `custom-faceoff-styles/STYLE-SPEC.md` trong workspace.
- 10s proof + 2 video thật đã render bằng Remotion (custom format, không dùng kit): proof 10.0s, **Face-off 41.8s**, **Myth vs Fact 23.8s**; QC 10/10 PASS; output `custom-faceoff-proof-10s/out/{faceoff,mythfact}/`. Bài học: render xong phải loudnorm về −14 LUFS + tăng video bitrate ≥1 Mbps; caption cắt ≤7 từ/cụm; kiểm frame bằng `select=eq(n,...)` thay vì `-ss` khi QC.


## 9. Đóng gói custom formats (2026-10-23 11:45)

- 2 format đã đóng gói thành skill riêng: `~/.claude/skills/sokinl-custom-formats/` (router + format cards + template Remotion data-driven + scripts new-video/make-voice/build-timeline/make-srt/verify/finish + content playbook).
- Content playbook **insight-first** ra đời từ critique 2 video 5G/6G: format/nhịp ổn nhưng nội dung fact dump, lệch low-tech/high-tech.
- 5 kit vẫn đóng băng; custom formats không phải kit, không trộn.

## 10. Bổ sung kit #6 (2026-10-23 chiều)

- Thêm kit thứ 6: **`product-promo`** (engine `agentvid-motion-product-promo-9x16` v1.1.0) — quảng cáo **1–6 sản phẩm vật lý của MỘT shop**, **music-only** (không voice, không caption), 15–25 s, 5 look (`night-block` / `pastel-band` / `soft-luxe` / `pop-sticker` / `editorial-mono`). Playbook: `~/.claude/skills/sokinl-kit-product-promo/SKILL.md`; router 5 → 6 kit.
- Phân biệt với kit đã có: `farm-market` = 1 sản phẩm + câu chuyện người bán từ ảnh/clip điện thoại; `product-promo` = nhiều sản phẩm của 1 shop, không lời thoại, cấu trúc card theo beat.
- Các nhận định "5 kit" trong mục 7–8 là ảnh chụp lịch sử lúc 10:30–11:45 ngày 2026-10-23, giữ nguyên; các quy tắc nghiệp vụ (không luân phiên kit, không ép kit sai nghiệp vụ) áp dụng cho **6 kit**.
- Đã kiểm chứng template: timeline 1253f/713f khớp 100%; still RMSE ~0.009; `finish.sh` render full myth → QC 10/10. Pack: `~/.claude/skills/sokinl-custom-formats/`, zip `sokinl-custom-formats-skillpack.zip`.
