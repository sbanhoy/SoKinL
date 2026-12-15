# Task: R&D agent Gemini (được dạy skill) + cài trọn Group 3D & Group Video thành module studio

<!-- meta
mode=accept-edits
effort=high
timeout_min=70
risk=normal
approved_by=lead
approved_at=2026-10-27T10:58+07:00
resource=normal
subagents=allow
write_scope=studio-groups/3d/**
write_scope=studio-groups/video/**
write_scope=studio-groups/blueprint/**
write_scope=studio-groups/README.md
write_scope=studio-groups/STUDIO-COMPLETE.md
write_scope=.agents/roles/rnd-gemini/**
write_scope=.agents/tasks/group-*.md
write_scope=.agents/catalog/GROUPS.md
qc=test -f .agents/roles/rnd-gemini/ROLE.md
qc=test -f .agents/roles/rnd-gemini/SKILLS.md
qc=test -f .agents/roles/rnd-gemini/TASK-TEMPLATES.md
qc=test -f studio-groups/README.md
qc=test -f studio-groups/STUDIO-COMPLETE.md
qc=test -f .agents/catalog/GROUPS.md
qc=for r in img2threejs Motion2MixamoRig dsh-blender-plugin dioramas; do d=$(find studio-groups/3d -maxdepth 2 -type d -iname "*$r*" | head -1); [ -n "$d" ] || { echo "thiếu group3d $r"; exit 1; }; done; echo "group3d đủ"
qc=for r in video-shotcraft lemo-opuscar mg-styles-15 printfilm; do d=$(find studio-groups/video -maxdepth 2 -type d -iname "*$r*" | head -1); [ -n "$d" ] || { echo "thiếu group video $r"; exit 1; }; done; echo "group video đủ"
qc=for r in img2threejs Motion2MixamoRig dsh-blender-plugin dioramas video-shotcraft lemo-opuscar mg-styles-15 printfilm anatomy; do grep -qi "$r" .agents/catalog/GROUPS.md || { echo "catalog thiếu $r"; exit 1; }; done; echo "catalog đủ 9 repo"
-->

## Mục tiêu

1. **Giao R&D cho Gemini** và **dạy nó các skill cần thiết**: tạo role `.agents/roles/rnd-gemini/` (ROLE.md, SKILLS.md, TASK-TEMPLATES.md) để từ giờ mọi vòng R&D do worker Gemini chạy, DSH chỉ giao task + duyệt.
2. **Cài trọn từng group** (theo tài liệu `Tổng hợp Repository AI 3D & Video.md` — không bỏ sót, không cherry-pick):
   - **Group 3D & Animation**: `img2threejs`, `Motion2MixamoRig`, `dsh-blender-plugin`, `dioramas`
   - **Group Programmatic Video**: `video-shotcraft`, `lemo-opuscar`, `mg-styles-15`, `printfilm`
   - **Group Blueprint**: `anatomy`
3. Chứng minh **"cài chung từng group → tạo thành 1 studio hoàn chỉnh"**: viết blueprint `studio-groups/STUDIO-COMPLETE.md` map từng group → module trong SoKinL AI Studio, và task spec tích hợp cho Qoder.

## Input (đã có)

- `writings/rd-repos/` đã có: `img2threejs`, `Motion2MixamoRig`, `dsh-blender-plugin`, `video-shotcraft`, `lemo-opuscar`, `printfilm`, `anatomy` (clone shallow).
- Cần clone thêm vào `studio-groups/`: `dioramas`, `mg-styles-15` (repo lớn >200MB — **vẫn cài**, `--depth 1`, đĩa còn 41GB).
- Catalog/đánh giá: `.agents/catalog/REPOS-3D-VIDEO.md`, `APPLY-TO-SYSTEM.md`, `THIRD-PARTY-SKILLS.md`.
- Nguồn gốc: `~/.claude/catalog/source/` nếu có; nếu không copy từ `Downloads` đã có trong `.agents/catalog/source/`.

## Việc phải làm

1. **R&D role** (tiếng Việt, ngắn gọn):
   - `ROLE.md`: Gemini worker là "Senior R&D Engineer" dưới quyền Head of R&D (DSH); chu trình Horizon scan → Verify → Pilot → Eval → Adopt → Changelog; gate license/rollback; luật không bịa, không chạy code lạ, không đụng frozen layer, không tự sửa `sokinl-ai/**`.
   - `SKILLS.md`: dạy Gemini các skill/nguồn phải đọc trước khi làm R&D: `~/.claude/skills/{ds-tao-video,remotion-video-creation,google-flow-scripting,ui-demo,video-editing,article-writing}/SKILL.md` + `AGENTS.md`, `COORDINATION.md`, `.agents/QODER.md`, `sokinl-video` router + `sokinl-brand/`; kèm quy tắc khi nào dùng skill nào, checklist đọc (≤ files, không đọc cả repo lớn).
   - `TASK-TEMPLATES.md`: mẫu task R&D (verify repo, pilot feature, port component, eval) + acceptance/qc mẫu.
2. **Cài group đầy đủ**: `studio-groups/<group>/<repo>/` (clone `--depth 1`; repo đã clone ở `writings/rd-repos/` thì **copy hoặc symlink** vào đúng group, ghi rõ trong manifest). Mỗi group có `MANIFEST.md`: bảng repo · license · stars · loại · entry point chính (file lệnh) · phụ thuộc (node/python/browser) · credit/tiền · cách studio dùng · rủi ro.
3. `studio-groups/README.md`: cấu trúc 4 group, nguyên tắc "1 group = 1 module studio", cách thêm repo mới, cách revert (xoá group).
4. `studio-groups/STUDIO-COMPLETE.md` (blueprint): 
   - Sơ đồ studio hoàn chỉnh: Editor (kits/scripts) + Flow (Veo) + module 3D (img2threejs/dioramas/blender/mixamo) + module Video code (shotcraft/lemo/mg-styles/printfilm) + module Auto-edit (group autoedit do task khác cài, ghi placeholder) + module Blueprint (anatomy).
   - Mỗi module: chức năng người dùng thấy, input/output, màn UI mới trong studio (tên trang + vị trí), dữ liệu lưu, credit, thứ tự triển khai P0/P1/P2.
   - Viết **≥4 task spec Qoder** `.agents/tasks/group-<group>-<module>.md` (đúng `.agents/task-template.md`, write_scope thật, qc đo được) để DSH giao build module tiếp theo.
5. `.agents/catalog/GROUPS.md`: bảng 4 group × repo (9 repo của task này) + trạng thái clone/verify + link manifest + mapping module; ghi rõ repo nào lớn/đã cài, khác với bản catalog cũ (không xoá catalog cũ).
6. Verify: `git -C studio-groups/... rev-parse --short HEAD` cho từng repo; `du -sh` từng group; đếm file SKILL.md/entry point. Không chạy code repo lạ, không `npm install`.
7. **Teach proof**: trong báo cáo JSON, ghi rõ 3 skill/nguồn bạn đã đọc để làm task này (để chứng minh R&D agent được "dạy").

## Acceptance

- [ ] Tất cả `qc=` pass.
- [ ] Đủ 9 repo nằm trong 3 group; mỗi repo có MANIFEST entry + commit hash thật.
- [ ] `STUDIO-COMPLETE.md` có sơ đồ module + ≥4 task spec Qoder trong `.agents/tasks/group-*.md`.
- [ ] 3 file role R&D (ROLE/SKILLS/TASK-TEMPLATES) đủ để Gemini làm vòng R&D sau mà không cần DSH giải thích.
- [ ] Không sửa `sokinl-ai/**`, `sokinl-ai-flow/**`, `video-lib/**`, không đụng `~/.claude/skills/**`; không chạy code repo lạ; không bịa stars/license.
- [ ] Báo cáo JSON đúng schema.

## Ràng buộc

- Clone bằng `git clone --depth 1` (không submodule), không tải thêm mạng ngoài GitHub; đĩa còn ~40GB, tổng thêm ≤ 2GB.
- Không xoá/ghi đè `writings/rd-repos/**` (chỉ copy/symlink sang group).
- Trả lời tiếng Việt.
