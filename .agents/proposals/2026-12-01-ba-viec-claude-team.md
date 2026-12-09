# 3 việc chờ anh quyết, giao Claude Team (01/12/2026)

Nguồn: DSH đo trực tiếp trên máy 01/12, chat `session-b713254d`. Bản đầy đủ ở `.agents/inbox/claude/GIAO-VIEC-TEAM-2026-12-01.md`.

## Việc 1: `skillName` còn 15 dòng `agentvid-*` trong `sokinl-ai/app/kits.mjs`

`kits.mjs` có 41 entry, 15 entry `skillName` bắt đầu bằng `agentvid`.

Nhóm 12 kit không có `dir` nên `skillDir()` ghép `~/.claude/skills/<skillName>`: farm, tech, comic, option-compare, product-promo, profile-intro, big-canvas, property, review, saas-demo, food-recipe, book-summary.

Nhóm 3 kit có `dir: kits/kit-*` nhưng tên vẫn agentvid: kinetic-type, app-teardown, kids-story.

Không sửa riêng `skillName` được, vì `skillDir()` ghép `SKILLS_DIR + skillName` khi thiếu `dir`, đổi tên là Studio vỡ. Phải đi cùng lúc: dựng thư mục `sokinl-kit-<id>` hoặc trỏ `dir: kits/...`, sửa `kits.mjs`, rồi render 1 video kiểm.

Luật đang chặn: `map/luat/vung-cam.md` §3 ghi `~/.claude/skills/**` là tầng đóng băng, "không cài lại, không sửa". Muốn đổi tên thư mục engine phải anh gỡ luật đó, hoặc chọn đường khác là copy sang `kits/` rồi trỏ `dir`.

Đề xuất mặc định: copy 12 engine sang `kits/kit-<id>` và trỏ `dir`, không đụng tầng đóng băng.

## Việc 2: `sokinl-kit-saas-demo` nửa sống

Có playbook `~/.claude/skills/sokinl-kit-saas-demo/SKILL.md` (1 file), engine đủ `~/.claude/skills/agentvid-motion-saas-demo-9x16/`, `kits.mjs` có entry 6 steps. Nhưng router `sokinl-video` (10 kit) và catalog `~/.agents/skills` không có tên này, nên agent không biết kit tồn tại, chỉ Studio bấm được.

Đề xuất mặc định: nối vào router thành kit 11 (sửa mô tả router, copy playbook sang `~/.agents/skills`), không xoá.

## Việc 3: chuẩn hoá theo ECC (anh chốt hướng 01/12 15:15)

Anh nói: "dùng hay làm theo ECC gì cũng được, anh muốn chuẩn hoá theo ECC". Vậy đây là việc thiết kế chuẩn, không còn là câu hỏi có làm hay không.

Hiện trạng đo được:

| Nơi | Bản | Đang chạy |
|---|---|---|
| `~/.claude` (Claude Code) | 1.10.0 | Có; hook trong `settings.json`: PreToolUse 11, PostToolUse 11, Stop 6, SessionStart 2 |
| `~/ECC` | 2.2.3 (`c05b2d6`) | Chỉ kho ký ức qua `tools/brain/ecc.sh` (48 bài) |
| DSH headless | cầu `tools/dsh-ecc` | 2 hook, bật 27/11 trong `run-task.sh` + `night-run.sh` |

Việc Team phải làm trước khi nâng bản:

1. Viết định nghĩa "chuẩn ECC" thành 1 ghi chú luật: hook nào bắt buộc, skill nào lấy từ ECC, memory dùng thế nào, ai được ghi.
2. Kiểm xung đột tên skill: ECC 2.2.3 có 39 skill, trùng `video-editing`, `remotion-video-creation`, `article-writing` với skill công ty. `vung-cam.md` §3 có luật "ECC không được ghi đè skill công ty", phải giữ.
3. Nâng Claude Code 1.10 lên 2.2.3 (P5 plan `sokinl-tu-chay`, mốc sau 24/12) cần điểm lùi vì đổi hook toàn máy.

Đính chính của DSH: báo cáo trước nói "hook ECC bật 4 ngày chưa bắt được gì" là sai. `tools/dsh-ecc/ecc-bridge.mjs` dòng 11 chỉ ghi sổ khi `deny` hoặc có lỗi, allow sạch thì im lặng. Không có `dsh-ecc.jsonl` nghĩa là chưa lần nào bị chặn, không phải hook chết. Muốn chắc thì chạy `bash tools/dsh-ecc/smoke.sh`.

## Số liệu Team cần, khỏi đo lại

- `kits.mjs`: 41 entry, 15 `agentvid` trong `skillName`.
- Studio: 65 project. farm 14, tech 8, kids-story 7, option-compare 3, comic 2, product-promo / big-canvas / life-problem mỗi kit 1.
- Claude Team nền: 18 lượt, 4 ok, 14 lỗi liên tiếp, xanh cuối 27/11 22:37, toàn bộ do hạn mức gói.
- Claude Code: 14 file session sửa trong ngày 01/12, gần nhất 14:10.
- DSH: 20 run trong 24h (12 done, 6 failed, 2 blocked).
