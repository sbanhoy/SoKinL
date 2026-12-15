# Task: G1 research cho 3 slot kit mới (23–25) — 3 tài liệu, mỗi cái ≥3 nguồn URL

<!-- meta
mode=accept-edits
effort=medium
model=gemini-3.8-flash-medium
timeout_min=40
risk=normal
approved_by=anh
approved_at=2026-11-01T16:20+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-ai/docs/research/KIT-KINETIC-TYPE-*.md
write_scope=sokinl-ai/docs/research/KIT-SAAS-DEMO-*.md
write_scope=sokinl-ai/docs/research/KIT-APP-TEARDOWN-*.md
qc=test -f sokinl-ai/docs/research/KIT-KINETIC-TYPE-2026-11.md
qc=test -f sokinl-ai/docs/research/KIT-SAAS-DEMO-2026-11.md
qc=test -f sokinl-ai/docs/research/KIT-APP-TEARDOWN-2026-11.md
qc=python3 tools/kit-gate/research-gate.py sokinl-ai/docs/research --min-urls 3
qc=grep -l "G2" sokinl-ai/docs/research/KIT-KINETIC-TYPE-2026-11.md sokinl-ai/docs/research/KIT-SAAS-DEMO-2026-11.md sokinl-ai/docs/research/KIT-APP-TEARDOWN-2026-11.md | wc -l | grep -q 3
-->

## Bối cảnh (luật mới §5 trong AGENTS.local)

Kit mới phải qua 4 cổng: **G0 slot** (đã xong — slot 23/24/25 trong `.agents/state/kit-roadmap.md`) →
**G1 research** (task này) → **G2 khác biệt** → **G3 video mẫu + `qc.json`**.
Đọc trước: `sokinl-ai/docs/KIT-FORMATION-RULE.md` và mẫu đã đạt của slot 22: `sokinl-ai/docs/research/KIT-REVIEW-BDS.md`.

Ba kit đang là **prototype chưa được merge**; thiếu G1 thì không được đăng ký `kits.mjs`/router.

## Việc phải làm

Viết **3 tài liệu research**, mỗi tài liệu cùng cấu trúc như `KIT-REVIEW-BDS.md`:

1. `sokinl-ai/docs/research/KIT-KINETIC-TYPE-2026-11.md` — slot 23
2. `sokinl-ai/docs/research/KIT-SAAS-DEMO-2026-11.md` — slot 24
3. `sokinl-ai/docs/research/KIT-APP-TEARDOWN-2026-11.md` — slot 25

Mỗi tài liệu **bắt buộc** có các mục:
- **Chủ đề & khán giả**: kit phục vụ nội dung gì, ai xem, đăng ở đâu (TikTok/Reels/Shorts, 9:16).
- **Research ≥3 nguồn URL thật** (mở bằng `web_fetch`, KHÔNG bịa link): mỗi nguồn ghi (a) link, (b) nguồn nói gì, (c) kit mình học được gì / khác gì. Ưu tiên: video mẫu thật, bài phân tích định dạng, tài liệu nền tảng (TikTok spec, Remotion docs, SaaS demo guide…).
- **Luật tách (G2)**: kit này KHÁC kit gần nhất ở đúng điểm nào (so với `kinetic-type`/`tech-brief`/`product-promo`). Phải nêu 2 tiêu chí: năng lực mới + loại nội dung mới; nếu chỉ khác look → ghi rõ "nên là style, không phải kit".
- **Đầu vào tối thiểu**: người dùng phải cung cấp gì (câu chốt / URL trang / ảnh packshot).
- **Rủi ro**: bản quyền (ảnh/trang web/âm thanh), sai số liệu, trùng lặp nội dung.

## Ràng buộc

- **Không bịa URL.** Nếu `web_search` hỏng, dùng `web_fetch` trên `https://html.duckduckgo.com/html/?q=<từ khoá>` rồi mở trang gốc để lấy 2–3 link thật.
- Không sửa `kits.mjs`, không đụng router `sokinl-video`, không tạo file ngoài 3 path trên.
- Mỗi tài liệu ≤ 80 dòng, tiếng Việt, không lan man.
- 40 phút; nếu chỉ lấy được <3 nguồn cho một kit → ghi rõ "chưa đủ nguồn" và dừng kit đó, không bịa.

## Acceptance (đo được)

- [ ] 3 file tồn tại đúng tên.
- [ ] Mỗi file có **≥3 URL khác nhau** (qc kiểm).
- [ ] Mỗi file có mục **G2** nêu rõ khác biệt với kit gần nhất.
- [ ] Không ghi file ngoài `write_scope`.
- [ ] `RESULT.md` ≤ 25 dòng: bảng kit → số nguồn → kết luận nên/không nên làm kit.
