# Task: Phòng R&D thay thế — catalog + áp dụng 13 repo AI 3D & Video vào hệ thống

<!-- meta
mode=accept-edits
effort=high
timeout_min=60
risk=normal
approved_by=lead
approved_at=2026-10-27T10:15+07:00
resource=normal
subagents=allow
write_scope=.agents/catalog/**
write_scope=writings/rd-repos/**
write_scope=.agents/tasks/rnd-*.md
write_scope=.agents/RND.md
write_scope=.agents/RND-CHANGELOG.md
qc=test -f .agents/catalog/REPOS-3D-VIDEO.md
qc=test -f .agents/catalog/THIRD-PARTY-SKILLS.md
qc=test -f .agents/catalog/APPLY-TO-SYSTEM.md
qc=test -f .agents/RND.md
qc=for r in img2threejs Motion2MixamoRig dsh-blender-plugin dioramas video-shotcraft lemo-opuscar jianying-headless mg-styles-15 printfilm OpenCreator OpenShorts Seecut anatomy; do grep -qi "$r" .agents/catalog/REPOS-3D-VIDEO.md || { echo "thiếu $r"; exit 1; }; done; echo "13 repo có mặt"
qc=awk '/^\|/ {n++} END {if (n < 18) { print "bảng quá ít dòng: " n; exit 1 } print "rows=" n}' .agents/catalog/REPOS-3D-VIDEO.md
qc=grep -qi "verdict" .agents/catalog/REPOS-3D-VIDEO.md && grep -qi "license" .agents/catalog/REPOS-3D-VIDEO.md
qc=grep -qi "R&D" .agents/RND.md && grep -qi "changelog" .agents/RND.md
qc=test -d writings/rd-repos && [ "$(ls -1 writings/rd-repos 2>/dev/null | wc -l | tr -d ' ')" -ge 1 ]
-->

## Mục tiêu

Công ty **không có bộ phận R&D** → DSH + worker đóng vai R&D. Biến tài liệu
`/Users/luongthanhvanlong/Downloads/Tổng hợp Repository AI 3D & Video.md` thành:
(1) catalog **xác minh thật** 13 repo, (2) đánh giá + kế hoạch áp dụng vào SoKinL AI Studio, (3) operator model R&D chạy lặp (scan → verify → pilot → adopt → changelog), (4) clone các repo skill/tool phù hợp về `writings/rd-repos/` để dùng ngay.

## Input

- Nguồn bắt buộc: `/Users/luongthanhvanlong/Downloads/Tổng hợp Repository AI 3D & Video.md` (copy vào `.agents/catalog/source/REPOS-3D-VIDEO-source.md` để giữ vĩnh viễn).
- Danh sách 13 repo (đừng bỏ sót cái nào; vài cái trong doc **không có owner hoặc có thể không tồn tại** — phải kiểm chứng, không bịa):
  `img2threejs/img2threejs`, `MaxLiu22/Motion2MixamoRig`, `sixtysevenlf/dsh-blender-plugin`, `blendi-remade/dioramas`, `Vincentwei1021/video-shotcraft`, `lemomo-ai/lemo-opuscar`, `mcncarl/jianying-headless`, `Vincentwei1021/mg-styles-15`, `yi1108/printfilm`, `krillinai/OpenCreator`, `OpenShorts` (chưa rõ owner), `Seecut` (chưa rõ owner), `wheresryan22/anatomy`.
- Đã kiểm tra nhanh trước khi giao task (dùng làm baseline, vẫn phải tự xác minh lại và ghi ngày giờ): 10/11 repo kiểm được là tồn tại thật; `mcncarl/jianying-headless` trả HTTP 404; `OpenShorts`, `Seecut` chưa rõ owner. **Không được ghi "đã cài" cho repo không tồn tại/không tiếp cận được** — ghi verdict `blocked` + lý do.

## Việc phải làm

1. **Verify từng repo** qua GitHub API (`https://api.github.com/repos/<owner>/<name>`) hoặc web search: tồn tại?, stars, license, ngôn ngữ, last push, có `SKILL.md`/CLAUDE skill không, license có cho dùng thương mại không. Repo không rõ owner → tìm bằng GitHub search; nếu không xác định được → verdict `blocked` + bằng chứng (query, kết quả).
2. **Clone shallow** (`git clone --depth 1`) các repo tồn tại vào `writings/rd-repos/<name>/`, **bỏ qua repo quá nặng** (>~200MB ước lượng qua API `size` KB) — ghi lý do bỏ qua. Không clone repo blocked. Không chạy code lạ, không `npm install`, không chạy script trong repo (chỉ đọc).
3. Viết `.agents/catalog/REPOS-3D-VIDEO.md`: bảng **mỗi repo 1 dòng** với cột: tên · link · stars · license · tồn tại/verify (ngày) · loại (agent-skill / framework / CLI / platform) · giá trị với hệ thống SoKinL AI · verdict (`adopt-now` / `pilot` / `watch` / `blocked`) · lý do ngắn. Cuối bảng: tổng kết đếm theo verdict.
4. Viết `.agents/catalog/THIRD-PARTY-SKILLS.md`: các repo có `SKILL.md` (Claude Code/Codex skill) — liệt kê đường dẫn skill trong repo đã clone, cách "apply" vào hệ thống mình (copy vào `~/.claude/skills/x-<name>` hay symlink — **chỉ ghi hướng dẫn, không tự ghi vào `~/.claude/skills/**`**), license + cảnh báo.
5. Viết `.agents/catalog/APPLY-TO-SYSTEM.md`: map cụ thể từng repo → áp vào đâu trong hệ thống ta:
   - `video-shotcraft` (13.8k⭐, shot cards Remotion) → nâng cấp kit tech-brief/product-promo (shot card library).
   - `lemo-opuscar` (59 style code) + `mg-styles-15` (15 style MG) → mở rộng look/format cho studio (bảng format mới).
   - `anatomy` (21k⭐, blueprint/isometric skill) → kit tech-brief: cảnh blueprint kỹ thuật.
   - `img2threejs` + `dioramas` → nhánh 3D web/Three.js cho landing/hero 3D.
   - `Motion2MixamoRig` + `dsh-blender-plugin` → pipeline 3D/Blender.
   - `printfilm`, `OpenCreator`, `OpenShorts`, `Seecut`, `jianying-headless` → so sánh với studio hiện tại, cái nào áp được (format/cắt/render hàng loạt), cái nào không.
   Với mỗi repo: việc áp dụng cụ thể + file/khu vực đích + ước lượng công + có cần credit/tiền không + rủi ro license.
   Repo `adopt-now` → viết task spec sẵn cho Qoder ở `.agents/tasks/rnd-<slug>.md` (đúng template `.agents/task-template.md`, có write_scope + qc đo được) để DSH giao ngay đợt sau. Tối thiểu 3 task spec cho 3 repo giá trị cao nhất.
6. Viết `.agents/RND.md` (1 trang): mô hình R&D thay thế cho công ty khi **không có bộ phận R&D**:
   - Vai trò: DSH = Head of R&D + architect, worker (Qoder/Gemini) = kỹ sư triển khai, anh Long = CEO duyệt risk cao.
   - Chu trình: Horizon scan (tuần) → Verify → Pilot nhỏ trong studio → Eval (đo được: chất lượng/thời gian/credit) → Adopt (ghi changelog) → Retire.
   - Gate: license OK, không phá frozen layer, có rollback, đo trước/sau.
   - Artifact cố định: `.agents/catalog/` (catalog + eval), `.agents/RND-CHANGELOG.md` (mới nhất lên đầu), backlog ưu tiên P0–P2.
   - Quy ước: mỗi tuần ít nhất 1 vòng scan; repo mới phải vào catalog trước khi cài; không adopt quá 1 thay đổi lớn/tuần vào studio.
   Tạo luôn `.agents/RND-CHANGELOG.md` với entry đầu tiên ghi nhận vòng R&D này (ngày, input, kết quả).
7. (Nếu còn thời gian) Đo nhanh 1 tín hiệu thực tế: `du -sh writings/rd-repos/*`, số file SKILL.md tìm được; ghi vào catalog.

## Acceptance (đo được)

- [ ] Tất cả `qc=` pass.
- [ ] 13/13 repo có mặt trong bảng, mỗi dòng có verdict + bằng chứng verify (HTTP code/query + ngày).
- [ ] Không có repo nào bị ghi sai là tồn tại/đã cài khi thực tế 404/không xác định.
- [ ] ≥3 task spec `.agents/tasks/rnd-*.md` đúng template.
- [ ] `writings/rd-repos/` có repo clone thật (`git -C ... rev-parse --short HEAD` chạy được) cho các repo đã clone; repo bỏ qua có lý do.
- [ ] `.agents/RND.md` + `.agents/RND-CHANGELOG.md` mô tả đúng chu trình R&D lặp.
- [ ] Báo cáo JSON đúng schema.

## Ràng buộc

- Chỉ ghi trong: `.agents/catalog/**`, `writings/rd-repos/**`, `.agents/tasks/rnd-*.md`, `.agents/RND.md`, `.agents/RND-CHANGELOG.md` (+ copy nguồn vào `.agents/catalog/source/`).
- **Không** sửa `sokinl-ai/**`, `sokinl-ai-flow/**`, `~/.claude/skills/**`, không cài package, không chạy code repo lạ, không dùng mạng để tải model/nhạc.
- Không bịa stars/license — số nào không lấy được thì ghi "chưa xác minh".
- Trả lời bằng tiếng Việt.
