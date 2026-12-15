# Task: Đăng ký 4 kit còn lại vào `kits.mjs` (kinetic-type, saas-demo, app-teardown, footage-bum)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=50
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-01T23:05+07:00
write_scope=sokinl-ai/app/kits.mjs
qc=node --check sokinl-ai/app/kits.mjs
qc=node --input-type=module -e 'import("./sokinl-ai/app/kits.mjs").then(m=>{const k=Object.keys(m.KITS);if(k.length!==16)throw new Error("expected 16 got "+k.length);for(const id of ["kinetic-type","saas-demo","app-teardown","footage-bum"]){const e=m.KITS[id];if(!e)throw 0;if(!e.steps||e.steps.length<3)throw new Error(id+" steps<3")}console.log("ok")})'
-->

## Mục tiêu
`sokinl-ai/app/kits.mjs` đang có 12 kit chạy được. 4 kit còn lại (`kinetic-type`, `saas-demo`, `app-teardown`, `footage-bum`)
đã có engine + playbook nhưng **chưa có entry** → studio không tạo được dự án. Thêm 4 entry đúng khuôn entry cũ.

## Input (đọc, KHÔNG sửa)
- Khuôn để bắt chước: entry `product-promo` (music-only, 7 steps) và `farm` (9 steps) trong `sokinl-ai/app/kits.mjs`.
- Playbook: `~/.claude/skills/sokinl-kit-kinetic-type/SKILL.md`, `~/.claude/skills/sokinl-kit-saas-demo/SKILL.md`,
  `~/.claude/skills/sokinl-kit-app-teardown/SKILL.md`, `~/.claude/skills/sokinl-kit-footage-bum/SKILL.md`.
- Engine: `~/.claude/skills/agentvid-motion-kinetic-type-9x16/`, `...-saas-demo-9x16/`, `...-app-teardown-9x16/`,
  `video-kit-vn/studio/` (footage-bum).

## Việc phải làm
1. Thêm 4 entry vào object `KITS` (giữ nguyên 12 entry cũ, không đổi thứ tự cũ):
   - `kinetic-type` — 9:16, chữ động, **music-only**, engine `agentvid-motion-kinetic-type-9x16`, aspect "9:16",
     outputLength "10–25 s", 3 styles lấy đúng id trong playbook (`night-teal`, `grid-whiteboard`, `paper-type`).
   - `saas-demo` — engine `agentvid-motion-saas-demo-9x16`, aspect "9:16" (có cả 16:9 → `notes` ghi), "20–40 s", music-only.
   - `app-teardown` — engine `agentvid-motion-app-teardown-9x16`, "13–32 s", music-only, styles đúng id trong playbook.
   - `footage-bum` — engine `sokinl-kit-footage-bum`, "45–60 s", **có giọng người thật từ footage** (`voiceDefault: "footage"`),
     `requiredAssets: ["clip","transcript"]`.
2. Mỗi entry đủ các field như entry cũ: `id,name,aspect,subtitle,playbook,skillName,kind,primaryIntent,requiredAssets,createMode,languageDefault,styleDefault,styles,voiceDefault,voices,inputs,outputLength,steps,quickActions,notes`.
   - `playbook`: `"sokinl-kit-kinetic-type"`, `"sokinl-kit-saas-demo"`, `"sokinl-kit-app-teardown"`, `"sokinl-kit-footage-bum"`.
   - `steps`: **chép nguyên văn lệnh** từ mục Pipeline của playbook (dùng `<SKILL_DIR>` như entry explainer nếu lệnh gọi script trong skill; giữ `custom: "deliver"` ở bước cuối nếu kit có bước đóng gói).
     Mỗi kit ≥3 step, id ngắn (`capture|build|gateA|gateB|render|encode|deliver`…).
   - `notes`: 1–2 câu tiếng Việt nói rõ kit này cần gì mà kit khác không cần (vd footage-bum cần footage tự quay + bản bóc băng).
3. Không sửa `HOME`, `SKILLS_DIR`, `VIEU_VOICES`, hay bất kỳ entry cũ nào (kể cả field `playbook` vừa thêm).

## Acceptance (đo được)
- [ ] `node --check sokinl-ai/app/kits.mjs` pass.
- [ ] Import ra đúng **16** kit; 4 kit mới mỗi kit `steps.length ≥ 3`, `steps[*].cmd` hoặc `.custom` có giá trị.
- [ ] Diff chỉ thêm dòng (không xoá/sửa entry cũ): `grep -c '^  [a-z-]*: {'` trước = 12, sau = 16.
- [ ] Không có lệnh bịa: mỗi `cmd` chứa tên script/file có thật trong skill dir tương ứng (kiểm bằng `ls`).

## Ràng buộc
- Tiếng Việt đúng dấu; không render; không chạy server.
- Nếu playbook không có bước tương ứng, ghi step `{ id:"manual", label:"…", custom:"manual" }` thay vì bịa lệnh.

## Báo cáo cần có
- 4 entry (dòng bắt đầu), số step mỗi kit, kết quả import 16, QC pass/fail.
