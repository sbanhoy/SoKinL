---
loai: cong-cu
cap_nhat: 2026-12-08
nguon: docs/research/dsh-ecc-hooks-0.2.2.md; ~/ECC (commit c05b2d6, v2.2.3) hooks/hooks.json + hooks.metadata.json; tools/dsh-ecc/*; dsh 0.2.2-rc.5 docs/subsystems/tools.md + dsh-tool-fs/README.md; check p43; check p45 + chạy thật 27/11/2026
chu_so_huu: chi-huy
---
# Cầu ECC → DSH (`tools/dsh-ecc`)

ECC v2.2.3 nằm ở `~/ECC` (commit `c05b2d6`). DSH không có cơ chế hook shell kiểu Claude Code,
chỉ có seam Cordis, nên cầu là **plugin Cordis cục bộ** `tools/dsh-ecc/ecc-bridge.mjs` nghe
`tools/pre-execute`. Không dùng bridge chính thức `@deepseek-ai/dsh-hooks-claude-code`: bản
0.2.2-rc.5 **không ship** gói đó, cài nó cần mạng + `dsh plugin add` (đổi ngoài workspace).

## 2 hook đã nối
| Tool DSH | Hook ECC | Script | Chặn gì |
|---|---|---|---|
| `bash` | `pre:bash:dispatcher` | `scripts/hooks/pre-bash-dispatcher.js` | bỏ qua git hook (`--no-verify`, `-n`, `core.hooksPath=`) |
| `write` / `edit` | `pre:config-protection` | `scripts/hooks/config-protection.js` | sửa config lint có sẵn (`.eslintrc.json`, …) |

Env đặt cho tiến trình hook: `CLAUDE_PLUGIN_ROOT=<ECC_ROOT>`, `ECC_HOOK_PROFILE=minimal`,
`ECC_GATEGUARD=off`, `ECC_DISABLED_HOOKS=pre:bash:auto-tmux-dev,pre:bash:gateguard-fact-force,pre:bash:commit-quality`.
Timeout 5 s/hook. Exit 2 → `deny` (stderr cắt 300 ký tự); exit 0 → `allow`; script thiếu, exit lạ,
timeout, lỗi spawn → **fail-open** `allow` kèm `loi` (ghi sổ, không chặn run).

## 2 hook để sau, và lý do
- `session:start` (`agent/created`): output `additionalContext` phải bơm qua inbox vì seam chạy
  trước turn 1, và DSH **không có `transcript_path`**. Cần kho nhớ P3.3 trước.
- `stop:session-end` (`agent/turn-stopping`): script đọc JSONL transcript để tự tóm tắt; DSH không
  có đường đó. Ngoài ra bơm thêm token vào luật vốn đã ~20% ngân sách context.

## Tên khoá đối số DSH thật (đối chiếu docs runtime)
- `bash`: `command` (bắt buộc), `description`, `timeoutMs`, `workdir`, `run_in_background`,
  `sandbox_permissions`, `justification` — `dsh-tool-bash/README.md` §Running a command.
- `write`: `file_path`, `content`; `edit`: `file_path`, `old_string`, `new_string`, `replace_all?`
  — `dsh-tool-fs/README.md:48-51` (snake_case, "to match Claude Code"), model phát `file_path` trước.
- Vì vậy `map.mjs` nhận **cả hai** cách gọi: `command` hoặc `cmd`; `file_path` hoặc `path`
  (đường cũ/dự phòng), và chuyển thành payload CC `{tool_name, tool_input:{…}}` cho hook ECC.
- `apply_patch` không có `file_path` đơn → hook config-protection **mù** với nó, nên map trả `allow`
  và không spawn; đừng tưởng nó được bảo vệ.

## Sổ quyết định
`.agents/state/dsh-ecc.jsonl` trong **cwd của tiến trình DSH** (gốc workspace khi chạy task), mỗi
dòng `{at, tool, hook, kind, reason|loi}`, cắt 200 ký tự. Chỉ ghi khi `deny` hoặc có `loi`;
allow sạch thì im lặng. Lỗi ghi sổ không chặn tool.

## File trong `tools/dsh-ecc/`
- `map.mjs` — ánh xạ thuần + CLI `--thu '<exec JSON>'` (in 1 dòng JSON, exit 0).
- `ecc-bridge.mjs` — plugin Cordis (`name`/`inject`/`apply`), deny → `{kind:'deny', reason:'[ECC <hook>] …'}`.
- `ecc.patch.yml` — khối `- insert:` trỏ `./ecc-bridge.mjs`; `name` được neo theo thư mục file patch.
- `map.test.mjs` — `node --test`, 16 test, không cần DSH.
- `smoke.sh` — bật thử 1 phiên headless trong repo tạm, timeout 300 s, có `--dry`.

## Trạng thái: ĐÃ BẬT (27/11 15:1x)
`smoke.sh` PASS 27/11 14:49 (phiên DSH thật bị chặn commit bỏ qua git hook, repo tạm 0 commit).
`~/claude-bridge/run-task.sh` và `tools/night/night-run.sh` ghép `--patch <ws>/tools/dsh-ecc/ecc.patch.yml`
vào mọi lần gọi `dsh headless` (biến `ECC_ARGS`). Profile `~/.dsh/profiles/headless/cordis.patch.yml`
vẫn **không** đổi. Gỡ nhanh: đặt `DSH_ECC=0`. Bộ kiểm: `check-p46-ecc-bat-2711.sh`.
Theo dõi: `tail .agents/state/dsh-ecc.jsonl` (dòng `deny` = đã chặn; có `loi` = fail-open, cần xem).
Kiểm chứng nạp patch (không mở phiên LLM):
`dsh --profile headless --dump-config --patch tools/dsh-ecc/ecc.patch.yml` → exit 0, có `ecc-bridge`.

- Lưu ý khi chạy từ shell bị sandbox của DSH (workspace-write): `dsh --profile headless …` ghi lại
  `~/.dsh/profiles/headless/cordis.yml` mỗi lần chạy (`prepareProfile`), mà `~/.dsh/**` nằm ngoài
  workspace → `EPERM`. Muốn thử trong sandbox, chép profile sang `DSH_HOME` nháp trong run dir rồi
  đặt `DSH_HOME=<đó>` (xem `.agents/runs/p43-dsh-ecc-bridge-2711/dsh-home/`). Chạy trên host
  (verify-task.sh) thì không cần né.

## Cách gỡ
1. Bỏ `--patch tools/dsh-ecc/ecc.patch.yml` khỏi lệnh gọi `dsh` (run-task/night-run đều ghép qua argv).
2. `dsh --profile headless --dump-config | grep ecc-bridge` phải rỗng.
3. Xoá `.agents/state/dsh-ecc.jsonl` nếu không cần sổ cũ.
Không sửa `cordis.yml` (DSH tự ghi lại `[]` mỗi lần boot).

## Kho nhớ (P3.3, 27/11)

Bọc CLI của `~/ECC` bằng `tools/brain/ecc.sh` (đặt `ECC_MEMORY_HARNESS=sokinl` mặc định, thiếu
`~/ECC` thì exit 2; ngoại lệ `memory index` gọi thẳng `tools/brain/ecc-index.mjs` để sinh `.ecc/memory/INDEX.md` vì ECC 2.2.3 không có lệnh đó). **Vì sao không `npm i -g`:** bản `-g` cần mạng + ghi ngoài workspace, còn
`~/ECC` đã có sẵn commit `c05b2d6`; bọc bằng script giữ đường cập nhật một chỗ, task nào cũng gọi
được mà không đụng `PATH` của máy.

Kho nhớ nằm ở `<repo>/.ecc/memory` (đã vào `.gitignore`, chưa commit ở giai đoạn này). Đổi chỗ
bằng `ECC_MEMORY_PROJECT_ROOT`.

Lệnh nhập lại (idempotent, khử trùng bằng tag `h-<8 hex>` của sha256 văn bản chuẩn hoá):

```bash
node tools/brain/import-learnings.mjs --dry --json   # đếm trước
node tools/brain/import-learnings.mjs --json         # lưu thật
bash tools/brain/ecc.sh memory search "render" --limit 3
```

Nguồn: mọi `learnings.md` (bỏ `node_modules`, `.git`, `history`, `_archive`, `.ecc`), mỗi khối
`## ` trong `.agents/evolve/LEDGER.md`, và `*.md` trong auto-memory `~/.claude/projects/…/memory`
(trừ `MEMORY.md`). Mục giống khoá (`sk-…`, `Bearer …`, `ghp_`, `AKIA…`, `-----BEGIN`) bị bỏ, chỉ đếm.

**Đã nhập 27/11/2026:** 24 file nguồn → 48 mục, 0 trùng, 0 khoá, lưu 48. Chạy lại: 48 trùng, 0 lưu mới.
`memory doctor` PASS (48 memories, 0 invalid).

## Claude Code: plugin ECC 2.2.3 (từ 06/12/2026)
- Claude Code (Mac) chạy plugin `ecc@ecc` 2.2.3, scope user, hook `minimal`, `ECC_GATEGUARD=off` (env trong `~/.claude/settings.json`). Hook 1.10 gộp tay (32 lệnh) đã bỏ; `settings.json` chỉ còn hook `superpowers-session-start.sh`.
- Bản managed 1.10 không gỡ được bằng `ecc uninstall` của 2.2.3 (giữ hết vì không xác minh nguồn); chặn `setup` chỉ do sổ `~/.claude/ecc/install-state.json`, đã cất thành `install-state.ecc110.json`.
- 8 skill dây chuyền (`article-writing`, `brand-voice`, `content-engine`, `crosspost`, `fal-ai-media`, `remotion-video-creation`, `ui-demo`, `video-editing`) có cả bản user (tên cũ) lẫn bản plugin; sao lưu ở `.agents/backup/ecc110-skills-20261206/`.
- Đường lui: `cp ~/.claude/settings.json.bak-ecc110 ~/.claude/settings.json` (hoặc `.bak-pre-ecc223`), `claude plugin uninstall ecc@ecc`, đổi tên lại `install-state.ecc110.json`.

## Dọn skill (13/12/2026, anh Long duyệt)
Plugin `ecc@ecc` vẫn bật (hook chạy bình thường), nhưng 523 skill/lệnh ít dùng bị ẩn bằng
`skillOverrides: "off"` trong `~/.claude/settings.json`: ~400 của ECC, 71 lệnh cũ ở `~/.claude/commands`,
52 skill riêng (gsap lẻ, threejs, mọi kit `agentvid-*` / `sokinl-kit-*`). Kit vẫn dùng được vì router
`sokinl-video` đọc `SKILL.md` của kit theo đường dẫn; file không bị xoá.
ECC giữ lại: dynamic-workflow-mode, short-video-distribution, social-publisher, council, cost-tracking,
context-budget, verification-loop, strategic-compact, save/resume-session, code-review, plan, learn-eval, skill-health.
Số liệu gốc: đếm lượt gọi Skill + đọc SKILL.md trong log `~/.claude/projects` từ 20/11/2026.
Sửa danh sách: `tools/skills/tat-skill-khong-dung.py` (chạy không đối số = xem thử; `--apply` = ghi).
Khôi phục: `~/.claude/backups/settings.json.truoc-don-skill-20261213`, hoặc xoá khoá trong `skillOverrides`.
