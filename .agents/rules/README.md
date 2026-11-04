# `.agents/rules/` — Ràng buộc khi review & verify

Rule ở đây là **ràng buộc**, không phải gợi ý: dùng để review và để tự kiểm trước khi báo "xong".

| File | Đọc khi | Nội dung |
|---|---|---|
| `review-5-axis.md` | Review code/script, review task worker, review output pipeline | 5 trục Correctness · Readability · Architecture · Security · Performance + nhãn severity + format output + checklist render/task |
| `security.md` | Viết/sửa code, script, task giao worker, chạm secret hoặc web surface | CRITICAL không vi phạm, secret & env, input validation, authn/authz, log an toàn, checklist bàn giao |

Thứ tự dùng: `security.md` **trước** khi viết (để không phải sửa lại) → `review-5-axis.md` **sau** khi có artifact để review.

Nguồn cảm hứng: repo `fdhhhdjd/Class-AI-Agent` (config kit cho Claude Code) — đã viết lại, cắt phần gắn stack Next.js/Express/Prisma và thêm phần áp dụng cho workspace Content Creator.
