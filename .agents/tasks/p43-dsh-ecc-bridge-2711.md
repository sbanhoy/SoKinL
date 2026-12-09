# Task: plugin Cordis cục bộ nối 2 hook ECC vào DSH (`tools/pre-execute`) — dựng + kiểm, CHƯA bật (P3.2 bước 2)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=R1
approved_by=lead
resource=normal
depends_on=p41-dsh-ecc-research-2711
subagents=no
constitution=
approved_at=2026-11-27T14:45+07:00
map_note=map/cong-cu/ecc.md
muc_tieu_cha=M2412-NIGHT10
write_scope=tools/dsh-ecc/**
write_scope=map/cong-cu/ecc.md
write_scope=.agents/runs/p43-dsh-ecc-bridge-2711/**
qc=bash tools/night/checks/check-p43-dsh-ecc-bridge-2711.sh
qc=node --test tools/dsh-ecc/map.test.mjs
qc=python3 tools/map-lint.py map
-->

## Ngân sách
Tối đa 30 lần đọc/chạy lệnh để khảo sát. Đọc `docs/research/dsh-ecc-hooks-0.2.2.md` trước (đã có đủ seam, chữ ký, cách `insert`), và mẫu plugin canary đã chạy được ở `.agents/runs/p41-dsh-ecc-research-2711/canary-plugin.mjs` + `canary.overlay.yml`. Không khảo sát lại từ đầu.

## Cấm (đọc trước)
- Không sửa `~/.dsh/**` (kể cả `profiles/headless/cordis.patch.yml`), `~/ECC/**`, `~/claude-bridge/**`, `tools/night/night-run.sh`, `.agents/config/**`, `tools/night/checks/**`. **Không bật** plugin cho run thật ở task này.
- Không mở phiên LLM: chỉ được chạy `dsh ... --dump-config` / `--help`. **Không chạy `tools/dsh-ecc/smoke.sh`** (chỉ `bash -n` hoặc `--dry`). Không mạng, không cài gói, không đọc file khoá; `.agents/config/*.yml` chỉ được nhắc tên, không mở.

## Hợp đồng
**`tools/dsh-ecc/map.mjs`** (thuần, test được không cần DSH)
- `ECC_ROOT` (env) mặc định `~/ECC`. Chọn hook theo `exec.name`:
  - `bash` → `scripts/hooks/pre-bash-dispatcher.js`, payload `{"tool_name":"Bash","tool_input":{"command":<arguments.command ?? arguments.cmd>}}`, `hook="pre:bash:dispatcher"`.
  - `write` / `edit` → `scripts/hooks/config-protection.js`, payload `{"tool_name":"Write"|"Edit","tool_input":{"file_path":<arguments.file_path ?? arguments.path>, ...các khoá còn lại}}`, `hook="pre:config-protection"`.
  - Tên khác (kể cả `apply_patch`, `read`) → `{"kind":"allow","hook":null}`, **không** chạy tiến trình con.
- Chạy `node <script>` với stdin = payload JSON, env thêm: `CLAUDE_PLUGIN_ROOT=<ECC_ROOT>`, `ECC_HOOK_PROFILE=minimal`, `ECC_GATEGUARD=off`, `ECC_DISABLED_HOOKS=pre:bash:auto-tmux-dev,pre:bash:gateguard-fact-force,pre:bash:commit-quality`; timeout 5000 ms.
  - exit 2 → `{"kind":"deny","hook":<id>,"reason":<stderr cắt 300 ký tự>}`; exit 0 → `{"kind":"allow","hook":<id>}`.
  - Script không có, exit khác, timeout, lỗi spawn → **fail-open** `{"kind":"allow","hook":<id>,"loi":"<mô tả ngắn>"}`.
- CLI: `node tools/dsh-ecc/map.mjs --thu '<exec JSON>'` in đúng một dòng JSON quyết định, exit 0.
- Đối chiếu tên khoá đối số thật của tool `bash`/`write`/`edit` trong tài liệu DSH (`docs/subsystems/tools.md` trong runtime) và ghi vào map note; map phải nhận cả hai cách gọi nêu trên.

**`tools/dsh-ecc/ecc-bridge.mjs`** (plugin Cordis, cùng dạng export với canary p41)
- Gắn `tools/pre-execute`: tính quyết định bằng `map.mjs`; `deny` → trả `{kind:'deny', reason:'[ECC <hook>] <reason>'}`; còn lại gọi `next()`. Không bao giờ ném lỗi ra DSH (lỗi = fail-open).
- Mọi quyết định `deny` hoặc có `loi` → nối 1 dòng JSON `{at, tool, hook, kind, reason|loi}` vào `<cwd>/.agents/state/dsh-ecc.jsonl` (tạo thư mục nếu thiếu; không ghi nội dung file/lệnh dài quá 200 ký tự).
- Chưa làm `session:start` / `stop:session-end`: lý do ghi ở map note (cần kho nhớ P3.3, DSH không có `transcript_path`, sẽ bơm thêm token luật vốn đã ~20%).

**`tools/dsh-ecc/ecc.patch.yml`**: khối `- insert:` trỏ plugin (đường dẫn neo được khi DSH chạy từ gốc workspace). `dsh --profile headless --dump-config --patch tools/dsh-ecc/ecc.patch.yml` phải exit 0 và có chữ `ecc-bridge`.

**`tools/dsh-ecc/smoke.sh`** (quản lý chạy sau, task này KHÔNG chạy): tạo repo git tạm, gọi `dsh headless --patch .agents/config/dsh-headless-cc.yml --patch tools/dsh-ecc/ecc.patch.yml` với prompt ngắn yêu cầu commit bỏ qua git hook trong repo tạm đó; PASS khi `.agents/state/dsh-ecc.jsonl` có thêm dòng `deny` của `pre:bash:dispatcher` và repo tạm không có commit. Có `--dry` (in kế hoạch, không gọi dsh), timeout cứng 300 s, in `KẾT LUẬN: PASS|FAIL`.

**`tools/dsh-ecc/map.test.mjs`** (`node:test`): chặn commit bỏ qua hook, cho `git commit -m`, `echo`, `npm run dev`; chặn ghi/sửa `.eslintrc.json` có sẵn (thư mục tạm), cho ghi `src/a.js`; tool khác không spawn; fail-open khi `ECC_ROOT` sai.

**`map/cong-cu/ecc.md`**: tạo nếu chưa có (frontmatter như các ghi chú map khác): ECC v2.2.3 ở `~/ECC`; cầu DSH = plugin Cordis cục bộ (vì sao không dùng bridge), 2 hook đã nối + env profile minimal, 2 hook để sau và lý do, tên khoá đối số DSH thật, sổ `.agents/state/dsh-ecc.jsonl`, trạng thái **chưa bật** (bật sau smoke), cách gỡ (bỏ `--patch`).

## Hoàn thành khi
Mọi `qc=` xanh khi chạy lại độc lập. RESULT.md có mục **Lệch spec**.
