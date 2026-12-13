# 4 lỗi live UI studio.kimminso.com — 08/11/2026

Anh Long bấm trực tiếp giao diện (không qua log) và báo 4 lỗi. Ghi lại nguyên nhân gốc + cách sửa + bằng chứng đo, để lần sau không sửa triệu chứng.

## 1. P0 — Bấm tạo Project báo "Máy chủ báo lỗi 524"

**Triệu chứng:** Kit Bán nông sản → chọn Thẻ ý tưởng/Playbook/Style → điền tên + giá → bấm "🚀 Tạo Video & Đóng Gói Project Riêng" → xoay hơn 1 phút → 524. Trang chủ bấm chip "Nhà tôi bán mật ong rừng" treo ở "Đang xử lý…".

**Nguyên nhân gốc (đo, không đoán):** `POST /api/quickstart` chạy **đồng bộ** toàn bộ chuỗi nặng: tải link Drive → ingest ảnh/clip → `media-vision.mjs` → `popout.py` → `simple-draft.mjs` (gọi LLM viết kịch bản) → `ensureProjectBasics` → áp Playbook/Style. Đo trên máy: **93,5s** cho 1 lần tạo Project kit `farm` (200 OK khi gọi thẳng 127.0.0.1:4317). Cloudflare Tunnel cắt request ở 100s ⇒ người dùng nhận 524 **sau khi Project đã tạo xong** và mất luôn đường vào Project.

**Cách sửa:** tách HTTP khỏi phần nặng.
- `/api/quickstart` chỉ còn: validate → route → `createProject` → ghi `data/intake.json` → ghi file người dùng gửi → trả `201 { project, job }`. Đo lại: **0,10–0,34s** (0,34s khi đi qua Cloudflare).
- Phần nặng thành job nền (`action: "quickstart"`, custom step `quickstart-drive` / `quickstart-media` / `quickstart-draft` / `quickstart-style`), client poll `GET /api/jobs/:id`.
- Client (trang Kit): hiện ngay card Project + nút "🎬 Mở cửa sổ FrameJam" + "📦 Tải gói Project (.zip)", tiến độ từng bước ở dưới; kịch bản xong mới POST `/auto-build` (v1 render vẫn đi đúng pipeline cũ 10 bước, có polling như trước).
- Trang chủ: card "✓ Đã tạo Project … xong trong vài giây" + link FrameJam + dòng trạng thái viết kịch bản.

**Vì sao không chỉ tăng timeout:** 524 là giới hạn edge, không phải lỗi app; và render v1 vốn đã là job nền. Request dài chỉ để "chuẩn bị dữ liệu" nên tách là đúng tầng.

## 2. Chữ trên card "Dạy con tiếng Anh" đè lên ô vàng

**Nguyên nhân gốc:** không phải CSS card. Ảnh `sokinl-ai/web/thumbs/english-learning.jpg` (và GIF cùng tên) được cắt từ **video mẫu cũ** có lỗi layout (tiêu đề bị vẽ lặp + tràn ra ngoài khung), nên chữ "Learn 5 direction words" nằm ngay trong file ảnh, chồng lên sticky note vàng. Video mẫu hiện hành `out/g3-samples/english-learning/master-9x16.mp4` đã sạch.

**Cách sửa:** cắt lại JPG (720×1280, t=3s) + dựng lại GIF từ video mẫu sạch; cập nhật `tools/kit-gifs/sources.tsv` trỏ về file mẫu còn tồn tại (trước đó trỏ `out/english-learning/english-learning.v1-sample.mp4` đã bị xoá ⇒ lần build GIF sau sẽ MISS).

## 3. Hai nhóm người dùng phải hiện ngay Trang chủ

**Nguyên nhân:** bộ chuyển ⚡ Làm nhanh MXH / 🎯 Edit chuyên sâu chỉ nằm trong từng Kit; ngoài ra id Playbook trong Kit bị thiếu tiền tố `pb-` (`<kit>--marketing-conversion` thay vì `<kit>--pb-marketing-conversion`) nên bấm tab **không đổi được Playbook** — chế độ chỉ là nhãn.

**Cách sửa:** thêm hàng chọn 2 chế độ ngay dưới câu hỏi ở Trang chủ; lựa chọn lưu `localStorage` và mang theo vào Kit (tab + Playbook tương ứng); sửa id Playbook cho đúng (`--pb-…`); `/api/quickstart` mặc định Playbook theo `personaMode` khi client không truyền `playbookId`.

## 4. Bấm "Tạo video" khi ô trống

**Nguyên nhân:** `sayVideo()` chỉ `input.focus()` rồi return.

**Cách sửa:** focus + viền đỏ (không chỉ khung ngoài — giao diện Apple-home vẽ viền trên chính `<input>` dạng pill nên phải tô cả 2 lớp) + dòng nhắc "Chưa có nội dung: chọn 1 thẻ ý tưởng bên dưới hoặc nhập mô tả ngắn…", tự xoá khi người dùng gõ.

## Bằng chứng kiểm (08–09/11/2026)

| Kiểm | Trước | Sau |
|---|---|---|
| `POST /api/quickstart` (local) | 93,5s | 0,10s |
| `POST /api/quickstart` qua Cloudflare | 524 sau ~60s+ | 201 sau 0,34s |
| Card Project hiện trên UI (live) | không có (chờ tới lúc 524) | 308ms |
| Trọn luồng Kit → Project → dựng v1 → FrameJam (local, có UI thật) | — | 274s, shell FrameJam + video + nút mở cửa sổ |
| Unit test `sokinl-ai/app` | — | 61/61 pass |
| `impeccable check studio-3d-live.css` | 4 findings | 4 findings (không thêm) |

## File đụng tới

- `sokinl-ai/app/server.mjs` (route quickstart + 4 custom step + playbook theo persona)
- `sokinl-ai/web/studio-3d-live.js` (card Project + poll 2 pha, persona Trang chủ, cảnh báo ô nhập, sửa id `--pb-`)
- `sokinl-ai/web/studio-3d-live.css` (khối `.home-persona`, `.chat-hint`, `.needs-input`, `.bld-project`)
- `sokinl-ai/web/studio-3d-live.html` (cache-bust `?v=v12.3`)
- `sokinl-ai/web/thumbs/english-learning.{jpg,gif}`, `tools/kit-gifs/sources.tsv`
