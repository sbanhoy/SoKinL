# Task: Humanize toàn bộ chữ trên web editor — bỏ text rác kiểu AI

<!-- meta
mode=accept-edits
effort=high
timeout_min=45
risk=normal
approved_by=lead
approved_at=2026-10-27T11:30+07:00
resource=normal
subagents=no
write_scope=sokinl-ai/web/**
write_scope=.agents/reviews/COPY-REVIEW.md
qc=! grep -rniE "giải pháp|tối ưu hoá|tối ưu hóa|trải nghiệm|hành trình|đột phá|nâng tầm|sức mạnh|liền mạch|cá nhân hoá|cá nhân hóa|đa năng|AI-powered|hệ sinh thái" sokinl-ai/web/*.html sokinl-ai/web/*.js
qc=test -f .agents/reviews/COPY-REVIEW.md
qc=test -f .agents/reviews/copy-after-home.png
qc=test -f .agents/reviews/copy-after-wizard.png
qc=PORT=4397 SOKINL_ACCESS_TOKEN=x node sokinl-ai/app/server.mjs >/tmp/copy4397.log 2>&1 & p=$!; sleep 2; a=$(curl -s -m 5 -o /dev/null -w '%{http_code}' http://127.0.0.1:4397/login); b=$(curl -s -m 5 -b "sokinl=x" -o /dev/null -w '%{http_code}' http://127.0.0.1:4397/advanced.html); kill $p 2>/dev/null; [ "$a" = "200" ] && [ "$b" = "200" ]
-->

## Mục tiêu

Anh Long yêu cầu: **clean text rác dạng AI trên web editor** — mọi câu chữ người dùng đọc phải là lời của một biên tập viên Việt viết tay: cụ thể, ngắn, nói đúng việc người ta cần làm, không sáo rỗng kiểu máy.

## Input

- Code UI: `sokinl-ai/web/index.html`, `sokinl-ai/web/advanced.html`, `sokinl-ai/web/app.js`, `sokinl-ai/web/simple.js`, `sokinl-ai/web/style.css` (không đổi layout/CSS trừ khi chữ tràn).
- **Skill bắt buộc đọc trước khi viết**: `~/.claude/skills/ds-viet-writing/SKILL.md` (biên tập tiếng Việt) + `~/.claude/skills/brand-voice/SKILL.md` (giọng văn); nếu có skill tên `humanize` trong `~/.claude/skills` thì đọc thêm và áp.
- Ảnh UI hiện tại để đối chiếu: `.agents/reviews/ui-after-editor-home.png`, `ui-after-editor-wizard.png`.

## Nguyên tắc viết (bắt buộc)

1. **Người đọc là người dựng video**, không phải kỹ sư AI. Nói việc họ làm: "Chọn loại video", "Đưa ảnh/clip/mô tả", "Duyệt bản nháp rồi xuất".
2. Câu ≤ 20 từ; đoạn ≤ 2 câu. Bỏ hết từ đệm: "giải pháp", "tối ưu hoá", "trải nghiệm", "hành trình", "đột phá", "nâng tầm", "sức mạnh", "liền mạch", "cá nhân hoá", "đa năng", "hệ sinh thái", "AI-powered" (danh từ sản phẩm như "SoKinL AI", "kit", "Flow" được giữ).
3. Mỗi chỗ có 2 lớp: **nhãn** (ngắn, như mục lục) + **chú thích ngữ nghĩa** (1–2 câu giải thích vì sao/khi nào dùng, viết như người dạy việc, có ví dụ cụ thể nếu hữu ích).
4. Không emoji, không viết hoa toàn câu, không "!!", không hứa hẹn ("sẽ giúp bạn…").
5. Giữ nguyên: id/class/name/hook JS, giá trị `value=`, endpoint, cấu trúc form; chỉ đổi chuỗi hiển thị. Không đổi tiếng Anh chuyên môn khi nó là tên riêng của kit/field.
6. Thuật ngữ thống nhất: "kit" (bộ dựng), "bản nháp", "duyệt", "xuất bản", "bàn giao", "nguồn liệu".

## Việc phải làm

1. Liệt kê toàn bộ chuỗi hiển thị trong 4 file web (grep `>` text `</`, `textContent`, template strings, `title=`, `aria-label=`, `placeholder=`, thông báo lỗi/thành công).
2. Viết lại 100% chuỗi người dùng thấy theo nguyên tắc trên. Ưu tiên: landing, wizard 8 kit (tên kit + mô tả + hướng dẫn chọn), trang project (trạng thái, gate, nút hành động), form nhập liệu, thông báo lỗi, empty state, trang advanced.
3. Chụp lại 2 ảnh sau khi sửa: `.agents/reviews/copy-after-home.png`, `copy-after-wizard.png` (Playwright như lần trước; không in token).
4. Viết `.agents/reviews/COPY-REVIEW.md`: bảng **≥15 dòng** "chỗ nào | chữ cũ | chữ mới | lý do ngắn"; cuối file ghi 3–5 câu tự đánh giá (còn chỗ nào chưa tự nhiên).
5. Tự test local cổng **4397**: boot với `SOKINL_ACCESS_TOKEN=x`, `/login` 200, `/` 200, `/advanced.html` 200; bấm thử wizard không lỗi JS (console trống). Không restart 4317.

## Acceptance

- [ ] Tất cả `qc=` pass (bộ lọc từ rác = 0 hit).
- [ ] Không đổi hành vi: `/api/kits` vẫn 8, wizard tạo project được (test nhanh bằng curl, xoá project test `zz-*` sau đó).
- [ ] 2 ảnh chụp + `COPY-REVIEW.md` ≥15 dòng before/after.
- [ ] Không sửa `sokinl-ai/app/**`, `sokinl-ai-flow/**`, `~/.claude/skills/**`.
- [ ] Báo cáo JSON + list chỗ đã sửa.
