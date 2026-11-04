# Task: White-label kit tech-brief (xoá sạch AgentVid khỏi template)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=20
risk=normal
approved_by=lead
approved_at=2026-10-23T13:47+07:00
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-brief-9x16/**
qc=test -z "$(grep -rl "AgentVid" /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-brief-9x16/template --exclude-dir=licenses --exclude='NOTICE*' --exclude='LICENSE*')"
qc=grep -rq "SoKinL AI" /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-brief-9x16/template/index.html
-->

## Mục tiêu
Kit `agentvid-motion-tech-brief-9x16` đã được white-label brand SoKinL AI, nhưng template còn sót chuỗi "AgentVid" khiến project mới có thể hiện AgentVid (lỗi đã thấy ở video test: outro credit + wordmark fallback + theme name). Xoá sạch các chuỗi user-facing còn sót trong `template/`; **giữ nguyên file provenance/license/NOTICE**.

## Input
- Kit: `/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-brief-9x16/`
- Brand chuẩn: `/Users/luongthanhvanlong/Documents/VScode/Content Creater/sokinl-brand/brand.default.json` (name "SoKinL AI", signature "SoKinL AI", hudLabel "SOKINL AI", url "editor.kimminso.com")
- Bằng chứng lỗi trước: project `test5-tech-brief-9x16` từng hiện "Phong cách: night-teal · AgentVid" (outro), wordmark fallback "AgentVid", `data/theme.json` name "AgentVid".

## Việc phải làm
1. `grep -rn "AgentVid" /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-brief-9x16/template/` → liệt kê từng dòng.
2. Sửa các chỗ **user-facing** thành SoKinL AI (hoặc logic trung tính nếu là fallback):
   - `template/index.html`: wordmark fallback `data-brand="name"` → "SoKinL AI".
   - `template/data/theme.json`: `name` → "SoKinL AI" (nếu có).
   - `template/scenes/tb-brand-logo.js`: bỏ nhánh "default AgentVid" — default brand bây giờ là SoKinL AI có logo; giữ logic: brand có logo → trả logo, không có → "".
   - Các file template khác nếu grep thấy chuỗi user-facing (storyboard examples, cover html...).
3. **KHÔNG sửa**: `licenses/**`, `NOTICE*`, `LICENSE*`, `kit.json`, `SKILL.md`, `references/**` (provenance ghi AgentVid là hợp pháp). Không sửa project `test5-tech-brief-9x16/**` (đã sạch, do agent khác phụ trách).
4. Kiểm tra lại: `grep -rn "AgentVid" template --exclude-dir=licenses --exclude='NOTICE*' --exclude='LICENSE*'` phải **rỗng**.

## Acceptance (đo được)
- [ ] Không còn "AgentVid" trong `template/` (trừ licenses/NOTICE/LICENSE/kit.json/SKILL.md/references).
- [ ] `template/index.html` wordmark fallback = "SoKinL AI".
- [ ] Tất cả `qc=` pass.
- [ ] Không ghi file ngoài `write_scope`.

## Báo cáo cần có
- File đã sửa + từng dòng thay đổi (trước → sau).
- Kết quả `grep -rn "AgentVid" template ...` (phải rỗng).
- Rủi ro/ghi chú (nếu phải giữ chuỗi provenance, giải thích).
