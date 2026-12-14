# Task: Tích hợp Gemma 4 local vào Auto-Draft và Trợ lý kịch bản Bước 02

<!-- meta
mode=accept-edits
effort=high
timeout_min=45
risk=normal
approved_by=lead
approved_at=2026-10-27T16:55+07:00
resource=normal
subagents=no
write_scope=sokinl-ai/app/**
write_scope=sokinl-ai/web/**
write_scope=dau-lac-nguyen-chat-duoc-khep/scripts/lib/**
qc=curl -s http://127.0.0.1:11434/api/tags | grep -q "gemma4:e4b-it-qat"
qc=node --check sokinl-ai/app/tools/simple-draft.mjs
qc=node --check sokinl-ai/app/server.mjs
qc=PORT=4397 SOKINL_ACCESS_TOKEN=x node sokinl-ai/app/server.mjs >/tmp/draft4397.log 2>&1 & p=$!; sleep 2; a=$(curl -s -m 5 -o /dev/null -w '%{http_code}' http://127.0.0.1:4397/login); kill $p 2>/dev/null; [ "$a" = "200" ]
-->

## Mục tiêu

Anh Long yêu cầu: **AI Auto-Draft dùng Gemma 4 local** để giải quyết triệt để lỗi kịch bản Bước 02 bị dồn cục, văn viết thô, số liệu chưa chuyển thành khẩu ngữ đọc (`300.000đ`, `15,7mg`) và lời thoại quá dài gây tràn thời lượng video ở Bước 03.

## Input

- Local LLM: Ollama đang chạy tại `http://127.0.0.1:11434/v1` với model `gemma4:e4b-it-qat` (0đ, đã cài sẵn).
- Module hiện tại: `sokinl-ai/app/tools/simple-draft.mjs` (đang dùng regex cắt chuỗi thô).
- Server backend: `sokinl-ai/app/server.mjs`.
- Web UI: `sokinl-ai/web/simple.js`, `sokinl-ai/web/simple.css`.
- Engine timeline: `dau-lac-nguyen-chat-duoc-khep/scripts/lib/schedule-voice-lines.mjs`.

## Việc phải làm

1. **Nâng cấp `sokinl-ai/app/tools/simple-draft.mjs` (kết hợp Gemma 4 local):**
   - Viết hàm gọi Ollama chat completion (`http://127.0.0.1:11434/v1/chat/completions`, model `gemma4:e4b-it-qat`, timeout 45s).
   - System prompt chuẩn biên tập kịch bản video dọc 9:16:
     + Chia thành 5–6 cảnh tương ứng cấu trúc kit (farm: hook, nhãn, ảnh/đặc điểm, cách dùng/lợi ích, giá/CTA).
     + Mỗi cảnh bắt buộc ≤ 10–12 từ tiếng Việt tự nhiên, ngắt câu rõ ràng, không dồn nhiều câu vào 1 cảnh.
     + Chuyển 100% số/giá tiền/đơn vị/số điện thoại sang chữ khẩu ngữ để TTS VieNeu đọc tự nhiên (vd: `300.000 đồng/lít` → `ba trăm nghìn một lít`, `0933.522.175` → `không chín ba ba, năm hai hai, một bảy lăm`).
     + Rút gọn đoạn văn bản mô tả/thành phần dài thành 1 ý đắt giá nhất.
     + Trả về JSON sạch chuẩn `{ title, scenes: [{ id, lines: [{ text }] }], storyboard: { scenes: [...] } }`.
   - **Cơ chế Fallback an toàn:** Nếu Ollama timeout (>10s) hoặc offline, tự động fallback về deterministic regex cũ để không bao giờ làm crash luồng tạo video.

2. **Bổ sung API endpoint `POST /api/projects/:id/refine-script` trong `sokinl-ai/app/server.mjs`:**
   - Cho phép người dùng bấm nút tối ưu/rút gọn kịch bản ngay tại Bước 02.
   - Nhận kịch bản hiện tại, gọi Gemma 4 gọt giũa các câu thoại dài > 12 từ về lại chuẩn ngắn gọn.

3. **Giao diện Bước 02 trên Web (`sokinl-ai/web/simple.js` + `simple.css`):**
   - Thêm nút **"AI tối ưu kịch bản (Gemma 4)"** tại phần Kịch bản.
   - Hiển thị số từ dưới mỗi cảnh (vd: `8 từ · ~3s`), đổi màu cảnh báo nếu cảnh > 12 từ.

4. **Engine Timeline mềm (`dau-lac-nguyen-chat-duoc-khep/scripts/lib/schedule-voice-lines.mjs`):**
   - Nếu cảnh cuối kết thúc chớm quá `cfg.duration` dưới 2.5 giây, tự động nâng `cfg.duration` lên beat nhạc tiếp theo thay vì `throw new Error(...)` làm dừng toàn bộ tiến trình.

5. **Kiểm thử độc lập:**
   - Test chạy `node sokinl-ai/app/tools/simple-draft.mjs` trên 1 project thử nghiệm hoặc project `dau-lac-nguyen-chat-duoc-khep`.
   - Test boot server tạm cổng 4397 kiểm tra không có lỗi cú pháp JS.

## Acceptance

- [ ] Tất cả các dòng `qc=` pass.
- [ ] `simple-draft.mjs` gọi được Gemma 4 local thành công và có fallback an toàn khi ngắt kết nối.
- [ ] Kịch bản sinh ra có mỗi cảnh ≤ 12 từ và số tiền được viết bằng chữ tiếng Việt.
- [ ] Không làm gián đoạn hay đổi port của server đang chạy (4317).
