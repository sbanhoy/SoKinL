# Task: Áp 3 repo adopt-now vào hệ thống — video-lib (shot cards/blueprint/styles) + cài skill x-thirdparty

<!-- meta
mode=accept-edits
effort=high
timeout_min=55
risk=normal
approved_by=lead
approved_at=2026-10-27T10:32+07:00
resource=normal
subagents=allow
write_scope=video-lib/**
write_scope=.agents/catalog/APPLIED-*.md
qc=test -d video-lib/shots
qc=test -f video-lib/shots/README.md
qc=test -f video-lib/shots/index.ts
qc=[ "$(find video-lib/shots -name '*.tsx' | wc -l | tr -d ' ')" -ge 3 ]
qc=test -d video-lib/blueprint
qc=test -f video-lib/blueprint/README.md
qc=test -f video-lib/blueprint/IsometricWrapper.tsx
qc=python3 -c "import xml.dom.minidom,glob,sys; f=glob.glob('video-lib/blueprint/samples/*.svg'); assert f, 'thiếu sample svg'; xml.dom.minidom.parse(f[0]); print('svg ok')"
qc=test -f video-lib/styles/README.md
qc=test -f video-lib/README.md
qc=test -f ~/.claude/skills/x-anatomy/SKILL.md
qc=test -f ~/.claude/skills/x-video-shotcraft/SKILL.md
qc=test -f ~/.claude/skills/x-img2threejs/SKILL.md
qc=grep -qi "revert" video-lib/README.md
-->

## Mục tiêu

Biến 3 repo `adopt-now` trong catalog (đã clone sẵn) thành capability dùng được **ngay**:
1. `writings/rd-repos/video-shotcraft` (13.8k⭐, Apache-2.0) → port ≥3 shot card component Remotion vào `video-lib/shots/`.
2. `writings/rd-repos/anatomy` (21.1k⭐, MIT) → wrapper isometric blueprint SVG cho tech-brief vào `video-lib/blueprint/`.
3. `writings/rd-repos/lemo-opuscar` (8.2k⭐, MIT) → trích 2 style guide code-first vào `video-lib/styles/` (Satellite Briefing, Exploded Teardown) + prompt template.
4. **Cài 3 skill repo** vào tầng skill để agent dùng ngay: copy thư mục có `SKILL.md` vào `~/.claude/skills/x-anatomy`, `~/.claude/skills/x-video-shotcraft`, `~/.claude/skills/x-img2threejs` — CHỈ KHI dest chưa tồn tại; KHÔNG sửa/xoá skill hiện có (`agentvid-*`, `sokinl-*`, `explainer-*`).

## Input (đã có sẵn, không clone lại)

- `writings/rd-repos/video-shotcraft/` (SKILL.md ở root, 124 shot cards), `writings/rd-repos/anatomy/` (SKILL.md root, 21k⭐), `writings/rd-repos/img2threejs/` (SKILL.md root), `writings/rd-repos/lemo-opuscar/` (SKILL.md + 51+ styles).
- Catalog/đánh giá: `.agents/catalog/REPOS-3D-VIDEO.md`, `.agents/catalog/THIRD-PARTY-SKILLS.md`, `.agents/catalog/APPLY-TO-SYSTEM.md` (đọc trước).
- Task specs gợi ý: `.agents/tasks/rnd-video-shotcraft-port.md`, `rnd-anatomy-blueprint.md`, `rnd-lemo-opuscar-styles.md` (dùng tham khảo, deliverable chính theo task này).

## Việc phải làm

1. Đọc `SKILL.md` của 3 repo + inventory file (không chạy code repo lạ, không `npm install`, không render video thật).
2. `video-lib/shots/`: port ≥3 component Remotion (TSX, không import package ngoài `remotion`/`react`, dùng `interpolate/spring` đúng chuẩn — **không `useFrame`**, tuân `remotion-video-creation`): tối thiểu FeatureCallout, CameraPushZoom, ProductShowcaseFrame. Mỗi component props typed, có comment ngắn "dùng cho cảnh nào trong kit tech-brief/product-promo". `index.ts` export đủ; README ghi cách import vào project kit (copy thư mục vào `src/components/shots/`), license Apache-2.0 attribution.
3. `video-lib/blueprint/`: `IsometricWrapper.tsx` (render SVG isometric inline, scale/animate props an toàn), `samples/<tên>.svg` là sample **tự tạo hợp lệ XML** (không copy asset không license), README cách dùng trong scene tech-brief + attribution MIT `wheresryan22/anatomy`.
4. `video-lib/styles/`: 2 thư mục style (`satellite-briefing/`, `exploded-teardown/`) mỗi thư mục có `style-guide.md` (palette, typography, camera/transition, scene recipe 4–6 shot) + `prompt-template.md`; README tổng hợp + cách chọn style theo intent; attribution MIT.
5. `video-lib/README.md`: mục lục, cách dùng từng phần, **cách revert/xoá** (link skill copy + thư mục), bảng license/nguồn (repo + license + ngày).
6. **Cài skill**: kiểm tra dest chưa tồn tại → `cp -R` phần skill (thư mục chứa SKILL.md; nếu SKILL.md ở root repo thì copy cả repo con cần thiết, không copy `.git`/node_modules) vào `~/.claude/skills/x-<name>/`; verify `SKILL.md` đọc được ở dest; ghi 3 dòng lệnh revert (`rm -rf ~/.claude/skills/x-...`) vào `video-lib/README.md` + `APPLIED-2026-10-27.md`. Nếu dest đã tồn tại → KHÔNG ghi đè, báo "đã có, bỏ qua".
7. Viết `.agents/catalog/APPLIED-2026-10-27.md`: bảng 3 repo → đã áp gì → file đích → verify evidence → revert command.
8. Tự chạy các lệnh trong `qc=` trước khi kết thúc.

## Acceptance (đo được)

- [ ] Tất cả `qc=` pass (wrapper chạy độc lập).
- [ ] ≥3 TSX shot card + index.ts + README; SVG sample parse được XML.
- [ ] 3 skill `x-*` cài được, SKILL.md ở root, không đụng skill cũ (verify `ls ~/.claude/skills | grep -c agentvid` = 7).
- [ ] `video-lib/README.md` có bảng license + revert.
- [ ] Không tạo/sửa gì trong `sokinl-ai/**`, `sokinl-ai-flow/**`, không sửa skill cũ, không cài npm package, không render.
- [ ] Báo cáo JSON đúng schema.

## Ràng buộc

- Chỉ ghi trong: `video-lib/**`, `.agents/catalog/APPLIED-2026-10-27.md` + ngoại lệ duy nhất `~/.claude/skills/x-anatomy|x-video-shotcraft|x-img2threejs` (thêm mới, không ghi đè).
- Không bịa license/attribution; số lấy từ file repo/catalog.
- Không chạy code trong repo lạ (chỉ đọc), không tải thêm mạng ngoài việc đã có.
- Trả lời tiếng Việt.
