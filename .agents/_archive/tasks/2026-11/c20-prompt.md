# Task: điền 2 hàm trong `board-prompt.mjs` (file khung có sẵn)

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=25
risk=normal
approved_by=anh Long ("Giao DSH kiểu mới" — 14/11/2026, lần giao thứ 4 cho việc board-contract)
approved_at=2026-11-14T21:40+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/board-prompt.mjs
write_scope=.agents/runs/c20-prompt/**
qc=node --check sokinl-ai/app/tools/board-prompt.mjs
qc=node tools/studio-ci/checks/check-board-contract.mjs --only=prompt,count
-->

## LUẬT LÀM VIỆC (bắt buộc — 3 phiên trước chết vì 1 lượt suy nghĩ quá dài chạm trần token)
- **KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ CHẠY lệnh qc và đọc dòng `FAIL`.
- Chỉ đọc `board-prompt.mjs`. Mọi thông tin cần có ở dưới.
- Mỗi lượt nghĩ ngắn rồi gọi công cụ; mỗi Edit thay đúng 1 hàm `// TODO(DSH)`.

## 1. `fixCountWords(text, n)`
Đổi số đếm đứng NGAY trước một danh từ lựa chọn thành `n`. Danh từ: `cách, lựa chọn, phương án, công cụ, ứng dụng, app, loại, kiểu, lối`. Số đếm: chữ `hai ba bốn năm` (không phân biệt hoa/thường) hoặc chữ số. Chữ → thay bằng chữ của n (2 hai, 3 ba, 4 bốn, 5 năm), giữ hoa chữ cái đầu nếu bản gốc viết hoa; chữ số → thay bằng chữ số n. Không đụng số đứng trước danh từ khác.
Ví dụ: ("Bốn cách dựng video", 3) → "Ba cách dựng video" · ("Ba lựa chọn để học", 4) → "Bốn lựa chọn để học" · ("Có 3 cách làm", 4) → "Có 4 cách làm" · ("Hai bạn trẻ thử ba ứng dụng", 3) → giữ nguyên · ("hai công cụ miễn phí", 3) → "ba công cụ miễn phí" · ("Năm phương án, chọn sai là mất tiền", 4) → "Bốn phương án, chọn sai là mất tiền".
Gợi ý: một regex `/(^|[\s,.:;!?(])(hai|ba|bốn|năm|\d+)(\s+)(cách|lựa chọn|phương án|công cụ|ứng dụng|app|loại|kiểu|lối)(?=$|[\s,.:;!?)])/giu` với hàm thay thế.

## 2. `boardPromptSpec(kit, { sceneCount })`
Trả chuỗi tiếng Việt < 4000 ký tự, gắn thêm vào prompt viết kịch bản; kit khác `tech` / `option-compare` → `""`. Viết dạng gạch đầu dòng ngắn, kèm 1 ví dụ JSON nhỏ.

**tech** (chuỗi phải có các chữ `flow`, `compare`, `stat`, `tree` và `"at"` — có cả dấu ngoặc kép):
- Mỗi phần tử trong "scenes" thêm trường "board" = hình minh hoạ CHO ĐÚNG Ý cảnh đó.
- Cảnh đầu: `{"type":"title","title":"…","sub":"…"}`. Cảnh cuối: `{"type":"outro","question":"…","cta":"…"}`.
- Cảnh giữa chọn 1 loại hợp nội dung, các cảnh giữa dùng ít nhất 2 loại khác nhau:
  `compare` so 2 thứ `{"a":{"name"},"b":{"name"},"rows":[{"a","b","at"}]}` · `flow` 2–5 bước hoặc nguyên nhân→kết quả `{"steps":[{"label","at"}]}` · `stat` 1 con số `{"label","value":<số>,"suffix","at"}` CHỈ khi lời đọc cảnh đó nói đúng số ấy · `bars` 2–4 số đều có trong lời đọc `{"bars":[{"label","value","unit","at"}]}` · `tree` 1 khái niệm tách 2–4 phần `{"root":{"text"},"children":[{"title","sub","at"}]}` · `stack` 2–5 dòng thông số `{"rows":[{"label","value","at"}]}` · `segments` chỉ cho mã/định danh.
- Mỗi `"at"` là MỘT từ có trong voiceover của chính cảnh đó (mục hiện ra đúng lúc từ ấy được đọc).
- Chữ trên bảng ≤ 28 ký tự, cụ thể theo nội dung, cấm chữ chung chung ("Chi tiết", "Tổng quan", "Xử lý", "Phần 2"…). Không bịa số.

**option-compare** (N = sceneCount − 2; chuỗi phải có chữ `options` và chữ số N, vd sceneCount 5 → "3", 6 → "4"):
- Gốc JSON thêm `"options"`: ĐÚNG N phần tử `{"name","icon"}` theo thứ tự cảnh 2..N+1; `name` ≤ 12 ký tự là TÊN lựa chọn (1–2 từ, vd "CapCut"), không phải ưu điểm; `icon` chọn 1 trong: globe, layers, smartphone, search, cpu, shield, clock, zap, package, book-open.
- Cảnh hook (cảnh 1) phải nói đúng số N ("Ba lựa chọn…" khi N = 3). board `{"type":"stack","unit":"<danh từ hook dùng: lựa chọn / cách / công cụ…>","alert":{"text":"≤ 18 ký tự","at"}}`.
- Mỗi cảnh option: voiceover nhắc tên lựa chọn; board `{"type":"option","chips":[{"text":"≤ 19 ký tự, ưu/nhược CỤ THỂ","at"}]}` 2–3 chip, khác nhau giữa các lựa chọn (cấm "ĐÁNG THỬ").
- Cảnh cuối: `{"type":"pick","title":{"text":"CHỌN NHANH","at"},"rows":[{"opt":1,"text":"≤ 28 ký tự: khi nào chọn","at"}]}`.
- Cùng luật `"at"` và cấm chữ chung chung như tech.

## Cấm
Chỉ ghi `board-prompt.mjs`. Không gọi LLM, không restart, không sửa bộ kiểm (thấy bộ kiểm sai → ghi RESULT rồi dừng).

## Acceptance
- [ ] 2 lệnh `qc=` pass. RESULT.md ≤ 10 dòng + độ dài chuỗi spec tech / option-compare.
