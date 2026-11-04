# D92 Studio bổ sung gì cho 4 kit AgentVid đang nạp

> Nguồn: <https://claude.ai/artifact/6LJSk5C6prCaZUVgiQmRvi> · Đọc ngày 22/10/2026
> Phân tích đầy đủ (47 quy trình, 83 video, JSON gốc): [`../d92-studio-readout/README.md`](../d92-studio-readout/README.md)

## 0. Một câu

D92 Studio **không thay** 4 kit đã nạp — nó là **lớp bằng chứng + thư viện công thức + ngữ pháp dựng** của cùng hệ AgentVid. Nó cộng vào kit ở 5 điểm:

1. **Format trình diễn** (hero 3 bước 3 số → thư viện quy trình có mã → card graph + video thành phẩm).
2. **47 công thức nội dung** (31 QT fashion + 2 Kids + 2 NotebookLM + 12 Code Video) — bản đồ việc cần làm.
3. **Ngữ pháp dựng** (cắt theo phách, cắt theo chuyển động, wipe bằng vật thể, thuyết minh từng node).
4. **Ngôn ngữ bán hàng** (“đổi KOL, đổi sản phẩm, giữ nguyên công thức”, “không tốn lượt tạo”, 3 bước).
5. **Bản đồ khoảng trống**: cái gì 4 kit làm được ngay, cái gì cần thêm năng lực (image/video gen, lip-sync).

Lưu ý phân biệt: 4 kit là **lớp HTML/motion-graphics + voice + nhạc, render bằng HyperFrames**. D92 Affiliate/Kids là **lớp AI generation (ảnh AI → video AI) + edit**, không phải output của 4 kit. Vì vậy phần dùng được ngay là **format + kỹ thuật edit + cách đóng gói**, không phải pipeline gen.

---

## 1. Bốn kit đang nạp (scope thật)

| Kit | Ra gì | Chất liệu | Điểm mạnh |
|---|---|---|---|
| `agentvid-motion-comic-hype-9x16` v1.3.0 | 20–60 s dọc, comic hype | halftone, ink outline, POWER panel, voice + caption karaoke, SFX + nhạc sinh, HyperFrames | cắt cảnh rơi đúng beat, reveal rơi đúng từ đọc, statement nổ ở drop |
| `agentvid-motion-farm-market-9x16` v1.3.0 | 25–45 s dọc, bán 1 nông sản | ảnh + clip điện thoại thật, 3 look (kraft/gift/fresh), nhãn HTML, giá | hook trên clip thật, Ken Burns, kết bằng giá, giọng ấm (VieNeu) |
| `agentvid-motion-tech-brief-9x16` v1.0.1 | 60–240 s dọc, 1 tin/công nghệ | một sân khấu liền, board vẽ theo từng chữ (tree/stack/compare/bars/flow/shot/quote/code), 2 style | kiến thức được “dựng” cùng lúc với lời nói, caption một dòng, không hard cut |
| `explainer-ai-for-business-music` v1.1.0 | 60–90 s dọc, giải thích 1 quy trình | bút chì robot trên giấy da, chỉ nhạc nền, không voice/caption | truyện cố định (nỗi đau → trước/sau → 3 bước → chat mẫu → tiết kiệm → ví von) |

---

## 2. Bổ sung cụ thể cho từng kit

### 2.1 comic-hype ← D92
- **Không có gì để copy về look** (D92 không có comic). Nhưng D92 xác nhận 3 thứ comic kit đang làm đúng hướng: cắt theo beat, SFX ở mỗi điểm cắt, “statement nổ ở drop”.
- **Thêm được**: cách đặt **mã quy trình + badge thời lượng** cho từng video khi đóng gói thành bộ; cách dùng **meta-video** (C1 “31 quy trình trong 60 giây”) làm trailer cho chính bộ kit.

### 2.2 farm-market ← D92 (gần nhất về DNA)
- **QT09 “Xoài cát Chu”** gần như là bản AI-generation của farm-market: ảnh/clip thật → nhãn HTML → cận sản phẩm → lời thoại → giá. Dùng làm **reference chất lượng** cho farm-market.
- **Thêm được**: hook mở bằng **chuyển động thật** (D92 QT09 mở bằng clip quay), nhịp cắt nhanh hơn 25–45 s hiện tại (nhiều QT chỉ 12–15 s), và **poster 9:16** làm sẵn cho từng video.
- **Đi đúng hướng**: 3 look của kit ≈ 4 thư viện của D92 (cùng triết lý “một công thức, nhiều look”).

### 2.3 tech-brief ← D92
- **C5 “Video giải thích kiểu AgentVid”** chính là họ hàng của tech-brief: voice có prompt đạo diễn, caption khớp từng chữ, −14 LUFS, nhạc tự hạ dưới giọng. Dùng làm **chuẩn kỹ thuật audio** để đối chiếu.
- **C3/C4/C8/C9** cho thấy tech-brief có thể mở rộng thành **hệ hình (look system)** và **thư viện khuôn cảnh** — đúng cơ chế `styles/*.css` + scene types của kit: D92 dùng 9 “hệ hình” (Atelier, Cine, Dossier, Editorial, Field, Ledger, Manual, Studio, Signal); tech-brief đang có 2 (night-teal, grid-whiteboard). **Đây là gap có thể lấp ngay bằng CSS, không cần AI.**
- **Thêm được**: “meta” — làm video hướng dẫn chính kit (C2 hướng dẫn QT20) và video tổng hợp bộ (C1).

### 2.4 explainer-music ← D92
- Cùng lớp sản phẩm: D92 **N1/N2** (tài liệu/bài viết → explainer, 1 bản dài + Shorts, ảnh bìa, mô tả, “chi phí 0”). Khác biệt: D92 dùng **NotebookLM + voice**, mình dùng **story cố định + music-only**.
- **Thêm được**: gói **“1 kịch bản ra nhiều khổ”** (YouTube 16:9 + 3 Shorts 9:16) — hiện kit chỉ ra 9:16; và **bước ảnh bìa/cover** (D92 có cover cho từng video, kit mới có cover cho comic/tech-brief).
- **Bài học**: bán bằng “chi phí 0 / không tốn lượt tạo” rất mạnh với chủ shop — dùng được cho phần bán explainer-music.

### 2.5 Cái KHÔNG kit nào làm được (khoảng trống thật)

| Nhóm D92 | Vì sao kit không làm được | Cần gì |
|---|---|---|
| 16 quy trình try-on/đổi đồ (QT03–05, QT08, QT10–11, QT13–16, QT19–20, QT25–28) | cần image-gen (tách nền, mặc đồ, tạo dáng) + video-gen (motion transfer) | API gen ảnh/video — máy **chưa có key** (BRIEF 22/10 + không có `~/.agentvid/keys.env`) hoặc dịch vụ ngoài |
| Kids K1/K2 (hoạt hình) | cần image + video gen nhân vật nhất quán | như trên |
| Lucy talking-head (QT06/07) | cần TTS + lip-sync/video gen | TTS đã có (VieNeu), lip-sync/video gen thì chưa |
| QT02 (nhà mọc từ đất), QT29 (xuyên không), QT30/31 (cưới) | cần gen ảnh/video + mask | như trên |
| N1/N2 bản đầy đủ | phụ thuộc NotebookLM + timeline | có thể làm wrapper quy trình, không cần key |

> Nói cách khác: 4 kit phủ **lớp “dựng bằng code + chữ + giọng + nhạc”**. D92 phủ thêm **lớp “nguyên liệu AI”**. Muốn làm được 31 QT fashion thì phải bổ sung lớp nguyên liệu — còn phần **đóng gói, edit, caption, nhịp, poster, showcase** thì 4 kit làm được ngay.

---

## 3. Ma trận 47 quy trình → kit

| Nhóm | Kit/stack phù hợp | Trạng thái |
|---|---|---|
| QT09 review nông sản | farm-market | **Làm ngay** (đổi sản phẩm, thêm nhịp cắt) |
| C1 meta 60 s · C2 hướng dẫn quy trình · C5 explainer kỹ thuật | tech-brief (+ ffmpeg cắt clip) | **Làm ngay** |
| C3/C4/C6/C7/C8/C9/C10/C11/C12 video code | tech-brief styles + ds-tao-video + ffmpeg | **Phần lớn làm ngay** (thiếu scene types mới thì viết thêm CSS) |
| N1/N2 explainer từ tài liệu | explainer-music (+ NotebookLM nếu có) | **Làm ngay bản music-only**; bản voice cần thêm |
| QT08/QT10/QT23/QT24/QT26 (motion transfer) | không kit (cần video-gen) | Cần API gen |
| Try-on / Kids / Lucy nói / QT02 / QT29 / QT30-31 | không kit (cần image/video-gen) | Cần API gen |
| Toàn bộ 31 QT ở lớp **trình diễn** (card graph + video + badge) | **showcase layer** | **Làm ngay** (HTML + JSON, không cần key) |

---

## 4. Tám kỹ thuật port được ngay (không cần key)

| # | Kỹ thuật D92 | Cách làm trong stack của mình | Kit nhận |
|---|---|---|---|
| 1 | **Cắt theo phách + cắt theo chuyển động** (bước chân, cú nhảy, cánh quạt = điểm cắt) | đã có beat grid ở comic; thêm rule “scene boundary = beat kế tiếp sau motion cue” vào storyboard | comic, farm-market |
| 2 | **Wipe bằng vật thể tiền cảnh** (QT20 quạt 3 cánh) | overlay HTML/CSS xoay + mask che cut, không cần AI | cả 3 motion kit |
| 3 | **Split-screen “2 người 1 khung”** (QT05) | HTML grid 2 ô + Ken Burns mỗi bên | farm-market, tech-brief |
| 4 | **Series “bảng màu”** (QT19: mỗi mã màu một outfit) | dãy card màu + GSAP, 1 storyboard nhiều biến thể | tech-brief (style), farm-market |
| 5 | **Meta-trailer 60 s** (C1: 31 quy trình / 60 giây, mỗi clip 1 nhịp 4 phách) | ffmpeg cắt 1–2 s/clip theo beat grid + title HTML | tất cả |
| 6 | **Caption karaoke + word timing** (D92 dùng STT lấy mốc từng chữ) | kits đã có (VieNeu/Soniox) → giữ; chỉ cần đồng bộ “highlight đúng từ đang đọc” | comic, farm-market, tech-brief |
| 7 | **Chuẩn audio −14 LUFS + SFX mỗi cut** (D92 C10) | comic đã có SFX/mix; port sang farm-market/tech-brief nếu cần | farm-market, tech-brief |
| 8 | **Poster/cover theo tỉ lệ + badge “XX giây · 1080p”** | thêm bước xuất poster 9:16 + metadata vào bảng giao | tất cả |

---

## 5. Format showcase — phần bổ sung lớn nhất

D92 biến **thư mục render** thành **trang bán hàng có bằng chứng**. Cấu trúc tối thiểu để clone:

```
hero: kicker + H1 (1 từ italic serif) + sub 1 câu
      + CTA “Xem video mẫu” (anchor)
      + 3 chip “3 bước”
      + 3 số liệu lớn (số quy trình · tổng phút · 1080p)
      + mosaic 5 poster có nút play
explore: 3 card thư viện khác (nếu có nhiều dòng)
section: “Quy trình XX01–XX31” + hint “Bấm từng bước để xem ảnh của bước đó”
         + hàng chip thumbnail
card:    tag + H2 + 1 câu mô tả
         trái: sơ đồ node | phải: player + badge “XX giây · 1080p”
footer:  “<Studio> · video mẫu AI” + ngày cập nhật
```

Cách làm rẻ nhất: **1 file HTML + 1 JSON** (đúng kiểu artifact D92), dữ liệu lấy thẳng từ project kit:
`out/master-9x16.mp4` → `v/`, `out/poster.jpg` → `p/`, `data/script.json` + `data/facts.md` → tiêu đề/mô tả, `renders/contact-sheet.jpg` → thumbnail.
Ước lượng: **1 buổi**, không cần API key, tái dùng được cho mọi video sau này.

---

## 6. Ngôn ngữ bán hàng copy được

- “**31 quy trình dựng sẵn. Đổi KOL, đổi sản phẩm, giữ nguyên công thức.**” → áp cho kit: “đổi sản phẩm, giữ nguyên look”.
- “**Không tốn lượt tạo video, chạy lại trong vài phút.**” (Code Video) → rất hợp để bán explainer-music/tech-brief.
- “**Chi phí tạo video bằng 0.**” (NotebookLM) → dùng cho bản music-only.
- 3 bước: “**Gửi ảnh, clip, sản phẩm → Duyệt bảng → Một lệnh ra video**” → thay bằng quy trình thật của kit (gửi brief/facts → duyệt script + gate A/B → render).
- **Mã hoá sản phẩm** (QT01, K1, N2, C5…) → đặt mã cho 4 kit để khách hình dung “bộ 4 gói”.
- “**Bấm từng bước để xem ảnh của bước đó**” → biến bằng chứng thành tương tác, dùng cho showcase page.

→ Đưa các câu này vào `ANNOUNCEMENT-DRAFT.md` khi đăng bộ 2 kit.

---

## 7. Ranh giới sử dụng

- Video/poster/nhân vật “Lucy” trong D92 là asset của AgentVid/khách hàng của họ. **Chỉ dùng làm reference format và kỹ thuật**, không copy asset vào video của mình, không dựng lại nhân vật, không cắt clip D92 vào demo bán kit.
- Nếu cần “video mẫu AI” để minh hoạ cho trang bán kit: dùng chính output của 4 kit (comic + explainer vừa render), không dùng D92.
- Nếu là nội bộ AgentVid và được phép dùng: vẫn nên ghi credit + ngày.

---

## 8. Ba việc nên làm tiếp (chọn 1)

| # | Việc | Thời gian | Cần key? | Giá trị |
|---|---|---|---|---|
| **A** | Dựng **showcase generator** kiểu D92 từ thư mục project kit (bắt đầu bằng 2 video comic + explainer vừa render) | ~1 buổi | Không | Biến mọi video thành trang bán hàng; tái dùng mãi |
| **B** | Làm **meta-trailer 60 s** kiểu C1 từ kho video hiện có (cắt theo phách, title HTML) | ~2–3 h | Không | Trailer mở màn khi chào kit |
| **C** | Port **object-wipe + cut-on-motion** vào project-local template của 3 motion kit | ~2 h | Không | Video mượt hơn, che cut; không sửa skill dir |

> Khuyến nghị: **A trước** — vì 2 video demo vừa qua gate đang có sẵn, làm showcase ngay là có sản phẩm bán được; B và C làm sau.
