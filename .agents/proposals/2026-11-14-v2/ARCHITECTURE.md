# ARCHITECTURE — SoKinL Studio v2 (đề xuất, chờ anh Long duyệt)

Viết 14/11/2026 · Claude (kỹ sư hệ thống) · Đọc kèm `AUDIT.md`, `IMPLEMENTATION_PLAN.md`.
Nguyên tắc vận hành giữ nguyên: **anh duyệt → Claude thiết kế + viết bộ kiểm + nghiệm thu → DSH thi công → script chạy việc máy.**

## 0. Ba câu trả lời ngắn cho anh

1. **Dồn kit theo kỹ thuật:** số đo cho thấy 35/41 kit thật ra là **cùng một cỗ máy HyperFrames**; 64% số dòng script là bản sao chép qua lại giữa các kit. Đổi thành **3 engine (Motion · Bản đồ · Footage) + 41 định dạng là file dữ liệu**. Sửa lỗi một lần là áp cho mọi kiểu video; DSH tạo kiểu mới bằng cách viết file dữ liệu thay vì chép template. Chuyển dần từng cụm, luôn có đường lùi. Chi tiết ở mục 3.
2. **Dashboard:** nên làm **một trang Vận hành nhỏ, chỉ đọc, không public** (xem qua Tailscale), kèm **bản tin sáng** do script/DSH gửi. Không làm admin đầy đủ (tài khoản, phân quyền) cho tới khi có khách trả tiền. Chi tiết ở mục 5.
3. **Skill/MCP và "chat 1 câu ra video xịn":** cần thêm một skill **Đạo diễn** cho DSH: tìm hiểu chủ đề có nguồn → brief → chọn định dạng → kịch bản → tài sản → gọi studio dựng → kiểm → gửi anh. Studio hiện bỏ qua bước tìm hiểu, nên video hesman mới "chán phèo". Chi tiết ở mục 4.

## 1. Kiến trúc đích

```
 Anh / khách: "làm video giới thiệu X"
        │
        ▼
 ┌─────────────── ĐẠO DIỄN (skill của DSH) ───────────────┐
 │ 1 Tìm hiểu: web + nguồn chính thức → facts.md có link  │
 │ 2 Brief: người xem, góc nhìn, hook, độ dài, miền giọng │
 │ 3 Chọn định dạng + phong cách (bộ chọn kiểu)           │
 │ 4 Kịch bản (DS 4.1 Flash) → tự duyệt nội dung TRƯỚC dựng│
 │ 5 Tài sản: ảnh khách / ảnh minh hoạ nano-pro / chụp web│
 └───────────────┬────────────────────────────────────────┘
                 │ Studio CLI / MCP: route · create · build · status · result
                 ▼
 ┌──────────── ĐỘNG CƠ DỰNG v2 (studio) ────────────┐
 │ Lõi 1 bản: voice · align · nhạc · timeline ·     │
 │            snapshot · gate · render · QC · giao  │
 │ 3 engine: Motion (35+ kiểu) · Bản đồ · Footage   │
 │ Format (41, giữ id cũ): file dữ liệu + luật nội dung│
 │ Style pack: màu/font/chuyển động, ghép tự do     │
 └───────────────┬──────────────────────────────────┘
                 ▼
 Kiểm: QC máy → Claude soi khung hình → anh xem + nghe → anh tự đăng
                 
 Xuyên suốt: CỔNG LLM CHUNG (1 file quyết model, max_tokens, thử lại, ghi số lần gọi)
             TRANG VẬN HÀNH (chỉ đọc, qua Tailscale) + bản tin sáng
```

## 2. Cổng LLM chung (`tools/llm/gateway.mjs`)

**Vấn đề:** hôm nay có ít nhất 7 nơi tự gọi model, mỗi nơi tự chọn model, `max_tokens`, chuỗi dự phòng. Hậu quả đo được: Gemini bị gọi 22 lần thay DeepSeek; bộ chọn kiểu rơi về bộ từ khoá; 7 chỗ còn dùng model đã chết.

**Thiết kế:**
- Một module duy nhất gọi Command Code; chính sách model nằm ở **một dòng**: `deepseek/deepseek-v4.1-flash`. Không cho biến môi trường đổi model.
- Sàn `max_tokens` 6000 (DS tính phần suy nghĩ vào đây), thử lại cùng model khi rỗng/429/5xx, hết giờ theo từng việc (chọn kiểu 20 s, kịch bản 180 s, duyệt 90 s).
- Mỗi lần gọi ghi 1 dòng `.agents/state/llm-usage.jsonl`: ai gọi, model, token, thời gian, thành công hay không. Trang Vận hành đọc file này.
- Có bản Python nhỏ cho `voice-gen.py`.
- Cổng CI mới: mã ngoài `tools/llm/` có chữ `chat/completions` hoặc tên model → đỏ.
- Nếu anh giữ FOSTA (`cx/gpt-6.1-sol`) cho bước viết kịch bản thì nó thành **một adapter khai báo rõ** trong cổng, có ghi log. Nếu anh bỏ thì chỉ cần xoá adapter đó.

## 3. Động cơ dựng v2: dồn kit theo kỹ thuật

### 3.1 Vì sao phải đổi
- Mỗi project hiện **chép nguyên template của kit** (script + engine). 41 kit tức là nhiều bản sao của cùng các bước align/timeline/render. Mỗi bản đã trôi đi một chút.
- Lỗi align "nghe 0 từ" nằm trong script kit ở tầng đóng băng `~/.claude/skills`, nơi DSH headless không ghi được. Studio phải vá vòng ngoài (`step-rescue.mjs`) thay vì sửa gốc.
- Cải tiến chất lượng không lan sang kit khác. Ví dụ: lỗi "nửa dưới khung trống" thấy ở cả `tech`, `option-compare`, `english-learning`, nhưng phải sửa từng kit.
- Số liệu chính xác (bao nhiêu bản sao, bao nhiêu biến thể của từng script, kit nào dùng chung engine): xem mục 3.4. DSH đo bằng script, em tự tính lại sha256 để đối chiếu.

### 3.2 Ba phương án

| | A. Giữ 41 template, gộp thẻ ở giao diện (bản 13/11) | B. Viết lại thành 1 engine duy nhất | **C. Lõi 1 bản + 3 engine + format dữ liệu (đề xuất)** |
|---|---|---|---|
| Sửa 1 lỗi | sửa N chỗ | 1 chỗ | 1 chỗ (lõi) hoặc 1 engine |
| Khác biệt hình ảnh giữa các kiểu | giữ | mất nhiều | giữ theo engine + style |
| Rủi ro dừng dịch vụ | không | rất cao | thấp: chuyển từng cụm, cờ bật/tắt từng format |
| DSH tự làm được | khó (tầng đóng băng) | khó (việc quá lớn) | được: lõi nằm trong workspace, format là JSON có schema |
| Thời gian | 0 | tháng | vài tuần, chia đợt (ước lượng, chưa chắc) |

### 3.3 Khái niệm
- **Lõi (`sokinl-core/`, trong workspace):** một bản duy nhất cho các bước chung, có test và bộ video chuẩn (golden). Project chỉ còn **dữ liệu** (`script.json`, ảnh, `out/`), không chép script nữa.
- **Engine:** một thư viện cảnh HyperFrames dùng chung một kỹ thuật dựng (vd "bảng motion", "nét vẽ dần", "ảnh tư liệu Ken Burns"…). Một engine phục vụ nhiều format.
- **Format (41, giữ nguyên id cũ):** `formats/<id>.json` gồm engine, ngữ pháp cảnh (loại cảnh, thứ tự, số lượng), độ dài, có giọng hay không, đầu vào bắt buộc, ngưỡng gate, style mặc định; kèm `SKILL.md` ghi luật nội dung. **Giữ id cũ** để ca tự động, link cũ, `kits.mjs` không gãy (`kits.mjs` sẽ được sinh từ `formats/`).
- **Style pack:** màu/font/chuyển động tách khỏi format. Muốn thêm kiểu mới thì viết JSON + (nếu cần) 1 loại cảnh mới, không phải dựng kit mới từ đầu.

### 3.4 Các cụm kỹ thuật (số đo 13/11 23:59, DSH đo bằng `tools/kit-matrix/build.mjs`, em kiểm độc lập 3/3, tự tính lại sha256 của 421 file)

**Sự thật chính:**
- **35/41 kit dùng cùng một renderer: HyperFrames.** 6 kit còn lại chia cho 5 cỗ máy khác nhau, mỗi cỗ máy chỉ phục vụ 1–2 kit.
- **64% số dòng script trong các kit (129.577/203.007) là bản sao y nguyên của kit khác.**
- Cùng một bước nhưng có nhiều bản lệch nhau: `render-and-verify.mjs` 34 bản sao / 4 biến thể · `build-timeline.mjs` 33 / 6 · `timeline-config.mjs` 33 / 4 · `align-voiceover.mjs` 33 / 2 · `generate-voiceover.mjs` 33 / 3 · 8 script khác đều 33 bản / 3 biến thể. Nghĩa là: lỗi align phải sửa ở 33 chỗ, và mỗi kit đang chạy một phiên bản khác nhau của cùng một bước.
- Trong cụm lớn nhất (20 kit, dùng chung đúng một `build-timeline.mjs`), các kit **chỉ khác nhau ở bộ cảnh + CSS + style** (13 bộ cảnh, 35 style). Engine giống hệt.

| Cụm | Kit | Kỹ thuật thật | Hướng v2 |
|---|---|---|---|
| K1 (20) | travel-spot, hiring, learning-path, myth-busting, product-launch, english-listening, system-decode, whiteboard-draw, beat-motion, math-formula, niche-explainer, stickman-meme, science-paper, cinematic-explain, paper-collage, woodcut-film, animated-lecture, mascot-3d, news-reel, documentary | HyperFrames + GSAP, timeline chung | **Engine Motion** |
| K2 (8) | farm, tech, comic, option-compare, product-promo, profile-intro, big-canvas, book-summary | như K1, biến thể timeline khác | **Engine Motion** |
| K4, K7, K8, K9 (5) | kinetic-type, app-teardown, website-build-reel, food-recipe, kids-story | như K1, mỗi kit một bản timeline riêng nhưng vẫn mang bản sao script chung | **Engine Motion** |
| K5 (2) | explainer, english-learning | Python scene-JSON + render HyperFrames | **Engine Motion** (đợt sau) |
| K3 (2) | property, review | Chrome CDP + ffmpeg; engine **đã nằm ngoài kit** (`tools/map-video`, `tools/house-review`) | **Engine Bản đồ** (giữ, đã đúng mẫu v2) |
| K11 (1) | footage-bum | Python + whisper + ffmpeg trên clip tự quay | **Engine Footage** (giữ: đây là đường cho video anh xuất hiện thật, luật 4) |
| K6, K10, K12 (3) | unboxing (ffmpeg+PIL), life-problem (puppeteer tự viết), saas-demo (Remotion) | mỗi kit một cỗ máy riêng | chuyển dần sang Engine Motion, bỏ bớt Remotion/puppeteer riêng |

**Kết luận thiết kế:** đích là **3 engine** (Motion · Bản đồ · Footage), không phải 41 kit hay 5–7 engine:
- **Engine Motion** = 1 bộ 13 script pipeline (lấy biến thể tốt nhất, gộp các bản vá của biến thể khác) + **1 thư viện cảnh** (gộp các cảnh trùng tên/trùng mã của 33 kit; cảnh K1 hợp lại có 99 kiểu, K2 55 kiểu, rất nhiều tên trùng như `balance`, `breath`, `choice`, `compare`, `cover`, `fan-out`) + style pack. Phục vụ 35 → 38 format.
- 41 id kit cũ giữ nguyên, nhưng mỗi id chỉ còn là **1 file format** (ngữ pháp cảnh + style + luật nội dung).

Hạn chế của số đo: 88/96 job dựng trong 14 ngày không ghi `meta.kit` (mới ghi từ 13/11), nên chưa biết kit nào được dùng nhiều. Trang Vận hành sẽ đo được việc này.

### 3.5 Cách chuyển (không dừng dịch vụ)
1. Lõi được rút ra từ biến thể tốt nhất của từng script (dựa trên ma trận), viết test.
2. Thí điểm Engine Motion trên `tech` + `option-compare` (cụm K2; đây là 2 kit có job thật nhiều nhất trong số kit có ghi nhãn, và đang có lỗi bố cục "nửa dưới trống"), bật bằng cờ `engine: "v2"` cho từng format. Đường cũ giữ làm dự phòng.
3. So sánh A/B: 3 câu giống nhau, dựng bằng đường cũ và mới. Đo QC máy, em soi khung hình, anh xem bản cuối. Mới phải bằng hoặc hơn thì mới bật.
4. Mỗi tuần chuyển 1 cụm. Template cũ chuyển vào lưu trữ, không xoá (xoá là R3).

## 4. Đạo diễn: skill cho DSH, và skill/MCP là gì

### 4.1 Giải thích ngắn
- **Skill** = "sổ tay nghề" cho AI: một thư mục có `SKILL.md` (khi nào dùng, làm theo các bước nào, chuẩn đầu ra) kèm script/mẫu. AI đọc khi gặp đúng loại việc. Mac đã có 104 skill (vd `sokinl-video` để chọn kit, `ds-tao-video`).
- **MCP** = "ổ cắm chuẩn" cho phép AI bấm nút của một phần mềm khác như gọi hàm: "tạo project", "dựng", "xem tiến độ". FrameJam đã có MCP.
- **Plugin** = gói gồm skill + MCP + lệnh.
- Người trên TikTok nói "có skill là ra video xịn" là nói thiếu. Skill chỉ là quy trình viết ra giấy. Chất lượng đến từ **quy trình đúng + công cụ tốt + bước kiểm**.

### 4.2 Skill `sokinl-director` (DSH chạy, em viết bộ kiểm)
Đầu vào: 1 câu của anh. Đầu ra: MP4 + brief + facts có nguồn + báo cáo QC, chờ anh duyệt.
1. **Tìm hiểu:** tìm trên web, ưu tiên trang chính thức → `facts.md` mỗi dòng 1 nguồn + ngày. Không tìm được nguồn cho chủ thể thì hỏi anh 1 câu, hoặc chuyển sang lối kể chuyện không có số liệu.
2. **Brief:** người xem là ai, 1 góc nhìn riêng (luật 4: tránh nội dung đại trà), hook 3 giây, độ dài, miền giọng.
3. **Chọn định dạng + phong cách** bằng bộ chọn kiểu, kèm lý do.
4. **Kịch bản** (DS 4.1 Flash), câu ngắn, có ngắt nghỉ (chuẩn anh đặt 12/11) → **duyệt nội dung trước khi dựng**: fail thì sửa 1 vòng, vẫn fail thì dừng và báo.
5. **Tài sản:** ảnh/clip thật của khách; ảnh minh hoạ nano-pro (0 credit) chỉ cho bản demo, có tem; ảnh chụp trang web có ghi nguồn.
6. **Dựng** qua Studio CLI (sau này qua MCP) → chờ → lấy MP4.
7. **Kiểm:** QC máy chạy tự động; Claude kéo khung hình về soi; anh xem + nghe bản cuối rồi tự đăng.

Ghi chú: cài skill mới vào DSH là việc anh duyệt (AGENTS.md §8). Bản đầu đặt trong workspace và gọi bằng đường dẫn trong task.

### 4.3 Ví dụ: "video giới thiệu Fable 5.2 mới ra mắt"
- Tìm hiểu: chỉ lấy số liệu từ trang chính thức của Anthropic (`anthropic.com/claude/fable`) và bài công bố. Không tự suy ra benchmark.
- Góc nhìn đề xuất: "Fable 5.2 là gì và người làm nội dung Việt dùng được gì", do anh dẫn (luật 4), dài 45–60 giây.
- Định dạng: `tech` (giải thích tin công nghệ) hoặc `product-launch`. Không dùng logo Anthropic theo kiểu bản chính thức; ghi rõ là video giới thiệu/đánh giá có dẫn nguồn.
- Ra 1 MP4 + `facts.md` 5–8 dòng có link + brief, gửi anh duyệt.

### 4.4 MCP của studio: đã có, còn thiếu nửa sau
Studio **đã có MCP server** (`sokinl-ai/app/mcp-server.mjs`, DSH đăng ký ngày 06/11 trong profile **web** của DSH) với 10 công cụ: `studio_ideate`, `studio_list_kits`, `studio_get_playbook`, `studio_get_style`, `studio_create_project`, `studio_open_framejam`, `studio_get_feedback`… **Chưa có** công cụ dựng, xem tiến độ, lấy kết quả. Profile headless (DSH chạy ban đêm) **chưa đăng ký** MCP này.
→ Thêm `studio_build`, `studio_status`, `studio_result`, `studio_cancel`, kèm `tools/studio-cli.mjs` để DSH headless gọi bằng shell, không phụ thuộc MCP. Đăng ký MCP vào profile headless là sửa profile DSH, cần anh duyệt.

## 5. Trang Vận hành (trả lời câu "có nên làm dashboard")

**Đề xuất:** làm trang nhỏ, **chỉ đọc**, chạy cổng riêng (vd 4320), chỉ nghe ở `127.0.0.1` + IP Tailscale, **không đi qua Cloudflare tunnel nên không public**. Anh mở bằng PC/điện thoại đã cài Tailscale. Không đụng cấu hình bảo mật web (luật 9).

Nội dung:
- **Hôm nay:** số job, thành công/hỏng, thời gian dựng trung vị.
- **Danh sách job:** giờ · câu người dùng gõ · kit · chọn bằng LLM hay bộ từ khoá (+ lý do) · trạng thái · duyệt AI pass/fail · link MP4.
- **Cảnh báo:** rơi về bộ từ khoá; duyệt AI fail mà vẫn giao video; nộp trùng; job > 20 phút; ổ < 10 GB.
- **LLM:** số lần gọi theo model (phải 100% DS 4.1 Flash), token, tỉ lệ rỗng.
- **Kit:** tỉ lệ hỏng 7 ngày theo kit.

**Vì sao không để AI quản lý hết:** AI không canh 24/7 miễn phí được. Mỗi lần DSH đọc log là tốn token và có độ trễ. Trang đọc file sẵn có thì 0đ, anh mở là thấy. AI vẫn làm phần hiểu và xử lý: bản tin sáng ≤ 12 dòng ("hôm qua 9 job, 2 hỏng vì…, đề xuất…") và đề xuất bản sửa.

**Chưa làm:** tài khoản, phân quyền, nút huỷ/xoá trên trang admin. Các việc đó cần đăng nhập, tức là đụng bảo mật (R3). Nên làm khi bắt đầu có khách dùng studio bằng tài khoản riêng.

## 6. Ranh giới không đổi
- Giữ id kit, API `kits.mjs`, các chữ mà ca tự động khớp (`steps-17h.mjs`).
- Tầng đóng băng `~/.claude/skills/**` không sửa; v2 nằm trong workspace.
- Lên live bằng `release.sh`, lùi bằng `rollback.sh`; restart studio chỉ khi hàng đợi trống.
- R3 (đăng bài, chi tiền, xoá, bảo mật/plist/tunnel) chỉ anh duyệt.
