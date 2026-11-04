# Task: Viết 2 rule `.agents/rules/` (review 5 trục + security) phỏng theo repo Class-AI-Agent

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=20
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-29T14:15+07:00
write_scope=.agents/rules/**
qc=test -f .agents/rules/review-5-axis.md && test -f .agents/rules/security.md && test -f .agents/rules/README.md
qc=test $(wc -l < .agents/rules/review-5-axis.md) -le 110
qc=test $(wc -l < .agents/rules/security.md) -le 110
qc=grep -qi 'correctness' .agents/rules/review-5-axis.md && grep -qi 'performance' .agents/rules/review-5-axis.md
qc=! grep -qE 'Prisma|BullMQ|Zustand|Next\.js 14' .agents/rules/review-5-axis.md .agents/rules/security.md
qc=grep -qE 'không|phải|kiểm' .agents/rules/review-5-axis.md .agents/rules/security.md
-->

## Mục tiêu
Tạo đúng 3 file Markdown tiếng Việt trong `.agents/rules/`: `review-5-axis.md`, `security.md`, `README.md` (index ngắn). Nội dung phải là **bản đã biên tập cho workspace Content Creator này**, không phải bản sao y của repo nguồn.

## Input
- Nguồn (đã tải sẵn trên máy, KHÔNG cần mạng): `/tmp/caa-review.md` (code-review 5 trục) và `/tmp/caa-security.md` (security rules) — lấy từ repo `fdhhhdjd/Class-AI-Agent`.
- Bối cảnh workspace (đọc 1 lần, ngắn): `AGENTS.md` mục 0.1–0.2, 5, 10; `.agents/README.md`.

## Việc phải làm
1. `review-5-axis.md` (≤ 110 dòng): 5 trục Correctness / Readability / Architecture / Security / Performance — mỗi trục 4–6 câu hỏi kiểm tra dạng checklist + 1 câu "fix thường gặp". Thêm: nhãn severity (Critical / Important / Suggestion), format output review ngắn (Summary · Critical · Important · Suggestion · Verdict PASS/FAIL), và **mục "Áp dụng cho workspace này"**: review script render/ffmpeg (idempotent, không kill task đang chạy của người khác, log đặt trong `/tmp`, verify bằng 1–2 lệnh ngắn) + review task worker (write_scope kín, `qc=` đo được, điều kiện dừng rõ).
2. `security.md` (≤ 110 dòng): mục **CRITICAL — không được vi phạm** (không hardcode secret/API key/token; không commit `.env`; không log token/PII; không `eval()` input người dùng; luôn validate input). Sau đó: env & secret, input validation, authn/authz, HTTP headers, rate limiting, SQLi (parameterized), dependency audit. Cuối cùng **mục "Áp dụng cho workspace này"**: token/PAT nằm trong `.agents/state/*.env` (không `echo`/`cat` ra log hay prompt worker), không đưa key vào nội dung task, cảnh báo khi `write_scope` chạm `.env`/`state/`.
3. `README.md` (≤ 30 dòng): index 2 rule, khi nào đọc rule nào, 1 dòng nhắc "rule là ràng buộc khi review/verify, không phải gợi ý".

## Acceptance (đo được)
- [ ] 3 file tồn tại đúng đường dẫn trên; mỗi file đúng giới hạn dòng.
- [ ] Tất cả `qc=` pass.
- [ ] `grep -R` không còn tên stack của repo nguồn (Prisma/BullMQ/Zustand/Next.js 14).
- [ ] Nội dung tiếng Việt đúng dấu, thuật ngữ kỹ thuật giữ tiếng Anh.
- [ ] Không ghi file ngoài `.agents/rules/**`; không sửa `AGENTS.md`, `.agents/bin/**`, `.agents/config*`.
- [ ] Không bịa tên file/đường dẫn không tồn tại trong workspace (nếu không chắc → viết dạng chung).

## Ràng buộc
- Không copy nguyên văn đoạn dài từ repo nguồn; viết lại, gộp, cắt phần gắn với Next.js/Express/Prisma.
- Không cài package, không gọi mạng, không render.
- Ngắn > dài: rule phải đọc được trong 2 phút.

## Báo cáo cần có
- Tóm tắt; 3 file + số dòng; QC (lệnh + kết quả); rủi ro; việc tiếp theo.
