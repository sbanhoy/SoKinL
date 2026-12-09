# SDD progress — plan: docs/superpowers/plans/2026-11-12-youtube-title-topic.md

> Bản sao lưu bền của ledger `.superpowers/sdd/2026-11-12-youtube-title-topic/progress.md` (thư mục .superpowers bị git exclude).


- Setup: branch feat/ds-tao-anh, BASE 9c68e86; spec docs/superpowers/specs/2026-11-12-youtube-title-topic-design.md.
- Task 1: complete (tests: node --test tools/youtube/topic-bank/prompt.test.mjs → 9/9 pass).
- Task 2: complete (commits b2, tests: node --test tools/youtube/topic-bank/ → 50/50 pass).
- Task 2: Ruling: test biên 80 ký tự kiểm "có lỗi ký tự hay không" thay vì ok=true, vì một câu tiếng Việt 80 ký tự thực tế thường 15-18 từ (>14) — test ok=true sẽ tự mâu thuẫn với luật số từ. Biên 81→có lỗi, 80→không lỗi đã được kiểm trực tiếp. Nếu sai: chỗ dựa duy nhất cho luật trần ký tự là test này.
- Task 3: complete (tests: node --test tools/youtube/user-loop/ → 145/145 pass; integration pickWinner test đỏ khi bỏ dayTopic, xanh khi nối).
- Task 3: Ruling: sửa lock.test.mjs case 6 — test cũ đòi đúng 1 file .bak, nhưng khi kho đã có kit thì ca ghim chủ đề ngày rồi mới ghi failedRenderKits nên có 2 .bak. Đổi sang ">=1 .bak và bản sớm nhất đúng là queue gốc" (không phụ thuộc dữ liệu kho). Nếu sai: mất ràng buộc đếm số lần ghi, còn ràng buộc sao-lưu-trước-khi-ghi vẫn giữ.
- Task 3: minor (deferred): ca chạy ghi queue 2 lần (ghim chủ đề rồi ghi failedRenderKits) — gộp được thành 1 lần ghi, không gây lỗi dữ liệu.
- Task 4: bắt đầu — vòng nền v4 (perl alarm 280s, pha A sinh lại 4 kit sai luật, pha B 34 kit thiếu), log /tmp/topic-bank-fill.log.
- Task 4: complete — `node tmp/verify-topic-bank.mjs` → kits=41/41 topics=123/123 problems=0; soi 8 kit, ghi `docs/research/kit-topic-bank-review.md`; ca khô 17h ok:true (skipped already-done, đường dayTopic khoá bằng test queue-writer).
- Task 4: Ruling: vòng sinh đầu (prompt v1) 31/45 tiêu đề dồn 2 vế kết + 3 câu dính khuôn mới "X với 3 cách ...", nên đã dừng vòng nền giữa pha A, siết prompt (prompt v2), chạy lại toàn bộ 41 kit để kho đồng một đời giọng thay vì trộn hai đời. Nếu sai: tốn thêm ~40 phút gateway, đổi lại kho có số đo 42/39/40 vế kết và 40/41 kit đủ 3 vế khác kiểu.
- Task 4: Ruling: chấp nhận "tech" lệch luật 3 vế (biết/khác/biết) và các tiêu đề 38-46 ký tự (ngắn, thiếu vế lợi ích) — không sinh lại, ghi vào mục điểm yếu của review doc.
- Task 5: complete (commit 6eebe33). Tests 52/52 + 145/145.
- Task 4 minor (deferred): gộp 2 lần ghi queue trong một ca thành 1 lần — vẫn để nguyên theo quyết định của DSH (không sai dữ liệu, đổi lại phải sửa lock.test.mjs).
- Task 5: review nhánh độc lập (subagent) — PASS có ghi chú, 5/5 điểm rủi ro đạt. Sửa 1 lỗi thật (commit c41a786: nhánh tiêu đề cũ vượt 100 ký tự, 117/121 -> 72/75/96) + 2 test nói sai điều mình đo. Tests: 52/52, 148/148.
- Task 5: Ruling: 2 lỗi mức trung bình/thấp còn lại (queue chuyển đổi ngày chưa có dayTopic; dayTopic thiếu entry) ghi thành nợ trong review doc, không sửa — chỉ chạm được bằng queue sửa tay hoặc queue tạo trước ngày bật tính năng, sửa lúc này rủi ro hơn lợi ích.
