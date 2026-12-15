# Task: Group Auto-edit — tìm repo thay thế cho 3 repo 404 + cài trọn group, chuẩn cho studio

<!-- meta
mode=accept-edits
effort=high
timeout_min=60
risk=normal
approved_by=lead
approved_at=2026-10-27T10:58+07:00
resource=normal
subagents=allow
write_scope=studio-groups/autoedit/**
write_scope=.agents/catalog/GROUP-AUTOEDIT.md
write_scope=.agents/tasks/group-autoedit-*.md
qc=test -f .agents/catalog/GROUP-AUTOEDIT.md
qc=test -f studio-groups/autoedit/MANIFEST.md
qc=grep -qi "jianying\|capcut" .agents/catalog/GROUP-AUTOEDIT.md
qc=grep -qi "seecut\|silence" .agents/catalog/GROUP-AUTOEDIT.md
qc=grep -qi "openshorts\|shorts" .agents/catalog/GROUP-AUTOEDIT.md
qc=grep -qi "opencreator" .agents/catalog/GROUP-AUTOEDIT.md
qc=grep -qi "license" .agents/catalog/GROUP-AUTOEDIT.md
-->

## Mục tiêu

Group **Tự động hoá Biên tập & Cắt dựng hàng loạt** trong tài liệu nguồn gồm 4 repo: `jianying-headless` (CapCut/JianYing draft JSON), `Seecut` (cắt khoảng lặng/lọc cảnh), `OpenShorts` (video ngắn từ URL sản phẩm), `OpenCreator` (workspace AI all-in-one). Ba repo đầu trong tài liệu **không có link/owner chính xác (404)** → phải **tìm đúng repo thay thế** và cài trọn group phục vụ studio.

## Input

- Tài liệu nguồn: `.agents/catalog/source/REPOS-3D-VIDEO-source.md` (hoặc `~/Downloads/Tổng hợp Repository AI 3D & Video.md`) — mục "Tự động hóa Biên tập & Cắt dựng hàng loạt".
- Catalog cũ: `.agents/catalog/REPOS-3D-VIDEO.md` (ghi 3 repo này `blocked`), `.agents/catalog/THIRD-PARTY-SKILLS.md`.
- `studio-groups/` cấu trúc do task `rnd-gemini-groups-install-1027` tạo (đọc `studio-groups/README.md` nếu đã có; nếu chưa có thì tạo đúng dạng `studio-groups/autoedit/<repo>/` và ghi vào báo cáo).

## Việc phải làm

1. **Tìm repo thật** cho 3 cái 404 (dùng GitHub Search API + web search; ghi query + kết quả + ngày):
   - `jianying-headless`: tìm `jianying headless`, `capcut draft json cli`, `jy draft`; kiểm tra repo/fork còn sống, license, star; nếu chỉ có fork nhỏ → ghi verdict + vẫn cài fork an toàn nhất (nêu rõ rủi ro).
   - `Seecut`: tìm `seecut silent remove`, `auto cut silence ai`; chọn repo tương đương (ưu tiên license MIT/Apache, còn maintain).
   - `OpenShorts`: tìm `openshorts ecommerce video url`, `product url to shorts`; chọn repo tương đương.
   - Mỗi repo: ghi rõ "repo thay thế" hay "không có tương đương" + lý do, license, commit.
2. **Cài trọn group**: `studio-groups/autoedit/<slug>/` = clone `--depth 1` tất cả repo chọn được, gồm cả `krillinai/OpenCreator` (389MB, vẫn cài — đĩa còn ~40GB). Repo không tìm được tương đương: tạo thư mục `studio-groups/autoedit/<slug>/BLOCKED.md` ghi lý do + bằng chứng.
3. `studio-groups/autoedit/MANIFEST.md`: bảng repo · license · stars · ngôn ngữ · entry point (file/lệnh) · phụ thuộc · rủi ro license/maintenance · **cách studio dùng**:
   - Auto-cut: tự cắt khoảng lặng/lọc cảnh cho footage thô (module "Auto-cut" trong studio editor).
   - Draft JSON: xuất draft CapCut/JianYing để dựng tay/automation (module "Edit handoff").
   - OpenShorts: URL sản phẩm → video ngắn (module "Product URL → Shorts", dùng chung với kit farm).
   - OpenCreator: tham khảo flow UX workspace (không nhúng nguyên).
4. `.agents/catalog/GROUP-AUTOEDIT.md`: bảng tổng hợp 4 nhóm chức năng trên + verdict (installed/blocked), bằng chứng verify (HTTP code/commit/ngày), mapping module studio, next steps.
5. Viết **≥2 task spec Qoder** `.agents/tasks/group-autoedit-*.md` (đúng template, write_scope + qc đo được) cho 2 module giá trị cao nhất (Auto-cut footage; Product URL → Shorts).
6. Không chạy code repo lạ, không `npm install`, không tải model; chỉ clone + đọc README/SKILL/license.

## Acceptance

- [ ] Tất cả `qc=` pass.
- [ ] 4 nhóm chức năng đều có kết quả rõ: repo thay thế đã cài (commit hash thật) hoặc `BLOCKED.md` có bằng chứng.
- [ ] MANIFEST có license + entry point + cách studio dùng; không bịa star/license.
- [ ] `GROUP-AUTOEDIT.md` + ≥2 task spec Qoder.
- [ ] Không sửa `sokinl-ai/**`, `sokinl-ai-flow/**`, `writings/rd-repos/**`, `~/.claude/skills/**`.
- [ ] Báo cáo JSON đúng schema (kèm list skill/nguồn đã đọc).

## Ràng buộc

- Clone `--depth 1`, tổng ≤ 1.5GB; nếu repo > 400MB ghi chú dung lượng.
- Không bịa repo/star: repo nào không tìm được thật thì để BLOCKED + bằng chứng query.
- Trả lời tiếng Việt.
