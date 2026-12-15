# Task: Đóng gói 5 playbook kit còn thiếu (`sokinl-kit-*`)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=45
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-01T22:55+07:00
write_scope=sokinl-ai/app/kits.mjs
qc=test -f "$HOME/.claude/skills/sokinl-kit-property/SKILL.md"
qc=test -f "$HOME/.claude/skills/sokinl-kit-review/SKILL.md"
qc=test -f "$HOME/.claude/skills/sokinl-kit-footage-bum/SKILL.md"
qc=test -f "$HOME/.claude/skills/sokinl-kit-profile-intro/SKILL.md"
qc=test -f "$HOME/.claude/skills/sokinl-kit-english-learning/SKILL.md"
qc=for f in property review footage-bum profile-intro english-learning; do grep -q '^## 4. Pipeline' "$HOME/.claude/skills/sokinl-kit-$f/SKILL.md" || exit 1; done
-->

## Mục tiêu
5 kit đang chạy được nhưng **thiếu playbook chuẩn `sokinl-kit-*`** (chỉ có engine SKILL.md hoặc file rời).
Viết 5 playbook mới để kit nào cũng có cùng một khuôn: biết khi nào dùng, cần input gì, chạy lệnh nào, qua gate nào.

## Input (đọc, không sửa)
- `sokinl-ai/app/kits.mjs` — entry của `property`, `review`, `profile-intro`, `english-learning` (steps, inputs, styles).
- Engine: `~/.claude/skills/agentvid-property-9x16/SKILL.md` + `tools/map-video/README.md` (property) ·
  `~/.claude/skills/agentvid-house-review-9x16/SKILL.md` + `tools/house-review/` (review) ·
  `~/.claude/skills/agentvid-motion-profile-intro-16x9/SKILL.md` (profile-intro) ·
  `~/.claude/skills/explainer-english-learning-voice/SKILL.md` (english-learning).
- footage-bum: `video-kit-vn/packet-kit.md`, `video-kit-vn/studio/HUONG-DAN-QUAY.md`, `video-kit-vn/kit.json`,
  `sokinl-ai/docs/research/KIT-footage-bum-2026-11-01.md`.
- Khuôn mẫu để bắt chước giọng & cấu trúc: `~/.claude/skills/sokinl-kit-life-problem/SKILL.md`.

## Việc phải làm
1. Tạo 5 thư mục `~/.claude/skills/sokinl-kit-<id>/` với `SKILL.md` **cùng khuôn 9 mục**:
   frontmatter `name` + `description` (1 câu, nêu khi nào dùng) · `## 1. Khi nào dùng — và khi nào KHÔNG` ·
   `## 2. Input tối thiểu` · `## 3. Ngữ pháp hình & thời lượng` · `## 4. Pipeline` (đánh số bước, **mỗi bước ghi đúng lệnh shell** copy từ nguồn, kèm thư mục chạy) ·
   `## 5. Gate A/B/C` · `## 6. Đóng gói out/` · `## 7. Lỗi hay gặp` · `## 8. Cấu trúc thư mục` · `## 9. Brand & license`.
2. Mỗi playbook 60–110 dòng. Lệnh phải **chép nguyên văn** từ engine/README — không tự sáng tác lệnh mới.
3. Trong `SKILL.md` của property/review/footage-bum ghi rõ **engine nằm ở đâu** (thư mục trong repo hay trong `~/.claude/skills`) để người khác chạy được.
4. Cập nhật `sokinl-ai/app/kits.mjs`: thêm trường `playbook: "sokinl-kit-<id>"` cho 4 entry `property`, `review`, `profile-intro`, `english-learning` (footage-bum chưa có entry — bỏ qua, task khác lo). Không đổi gì khác trong file.

## Acceptance (đo được)
- [ ] Đủ 5 `SKILL.md` tồn tại, mỗi file ≥60 dòng, đủ 9 mục `## 1.`…`## 9.`.
- [ ] Mỗi `## 4. Pipeline` có ≥3 dòng lệnh bắt đầu bằng `node `, `python`, `bash` hoặc `ffmpeg` (đếm được).
- [ ] `kits.mjs` import được: `node --input-type=module -e 'import("./sokinl-ai/app/kits.mjs").then(m=>console.log(Object.keys(m.KITS).length))'` in ra `12`.
- [ ] 4 entry có `playbook:` đúng tên.
- [ ] Không sửa file ngoài `write_scope` + 5 thư mục skill mới.

## Ràng buộc
- Tiếng Việt đúng dấu. Không bịa lệnh, không bịa số liệu. Nếu nguồn không có bước nào → ghi `chưa có trong nguồn`.
- **Không** sửa engine (`~/.claude/skills/agentvid-*`, `explainer-english-learning-voice`), không render.

## Báo cáo cần có
- 5 file đã tạo (dòng đếm), 4 dòng `playbook:` đã thêm, QC pass/fail, chỗ nào nguồn thiếu.
