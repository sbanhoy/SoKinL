# DSH 0.2.2 nạp hook thế nào, và khối `insert:` trong patch

Nghiên cứu chỉ đọc cho P3.2 bước 1 (gắn 4 hook ECC v2.2.3 vào DSH headless). Mọi
khẳng định dưới đây kèm đường dẫn: dòng, hoặc lệnh đã chạy. Không có giá trị khoá nào
trong báo cáo này.

## Phiên bản DSH

- Bản thật: **0.2.2-rc.5**, không phải "0.2.2" chính thức.
  - `/Applications/DeepSeek Harness.app/Contents/Resources/runtime/primary-runtime/runtime.json:2` → `"desktopVersion": "0.2.2-rc.5"`.
  - Trong `app.asar`, `dsh/package.json` → `name: @deepseek-ai/dsh-desktop-runtime`, `version: 0.2.2-rc.5` (gói `@deepseek-ai/dsh` cũng 0.2.2-rc.5).
  - Lệnh đã chạy: `"…/runtime/cli/bin/dsh" --version` → in `0.2.2-rc.5`, exit 0.
- Không có `package.json` rời trong `runtime/cli/`; CLI là launcher shell
  (`runtime/cli/bin/dsh`) trỏ vào `app.asar/dsh/node_modules/@deepseek-ai/dsh-desktop-host/lib/cli.js`.
- Cây mã nguồn thật nằm **trong** `app.asar` (210 MB): 340 gói `@deepseek-ai/dsh-*` + tài liệu
  (`dsh/docs/**`). Đọc bằng script đọc-only `.agents/runs/p41-dsh-ecc-research-2711/asar_read.py`.

## Cách DSH nạp hook

**Không có cơ chế hook shell kiểu Claude Code trong lõi.** DSH chỉ có "interception seam"
(Cordis waterfall/serial event). Muốn có hook CC thì phải cài thêm một **bridge plugin**.

- Các seam thật (đọc từ `dsh/docs/tool-execution-pipeline.md`):
  `tools/pre-execute` (allow/deny/ask) → guard monotonic → `tools/execute` (around) →
  `tools/post-execute` (inspect/replace) → `tools/result` (observe).
  Chữ ký: `'tools/pre-execute'(exec, next) => PreToolDecision` —
  `dsh/node_modules/@deepseek-ai/dsh/docs/subsystems/tools.md:844`;
  quyết định `{kind:'allow'|'deny'|'cancel'|'ask'}` — cùng file `:541`.
  `exec` có `{callId, name, arguments, agent?, signal}` — `tools.md:326-346`.
- Seam vòng đời session: `agent/created` (serial, mang `SessionStartSource`) —
  `docs/subsystems/core.md:875` (chữ ký `:893`; `SessionStartSource` khai ở `:412`, mô tả ở `:408`).
  `agent/turn-stopping` (serial, chốt cuối mỗi turn) — `core.md:1092` (chữ ký `:1114`).
- Bridge chính thức (nếu cài) tên `@deepseek-ai/dsh-hooks-claude-code` (và `-codex`):
  "run a Claude Code hooks.json / settings hook config on the DeepSeek Harness interception
  seams" — bảng *Loadable Harness plugin packages* nhúng trong `app.asar` (tìm chuỗi
  `dsh-hooks-claude-code`). Config của bridge:
  `dsh/node_modules/@deepseek-ai/dsh/docs/config-catalog.md:1754-1791`:
  `configPath` (hooks.json hoặc settings có khoá `hooks`), `pluginRoot`, `projectDir`,
  `defaultTimeoutMs`, `stderrSummaryMaxChars`; `inject: shell, agents, workingDirectory`.
- **Bridge đó KHÔNG có trên máy này.** Bằng chứng:
  - Danh sách 340 gói trong asar không có gói nào tên chứa `hook` (grep danh sách gói rỗng).
  - Chèn thử một row tên `@deepseek-ai/dsh-hooks-claude-code` rồi
    `dsh --profile headless --dump-config-schema` → exit 1:
    `dsh: error: [/101] Cannot find package '@deepseek-ai/dsh-hooks-claude-code' imported from …/cordis.yml`.
  - Không có bản offline trong `~/Library/pnpm`, `~/.dsh/profiles/**/node_modules`, `~/.cache`.
- Tên sự kiện phía bridge (dialect CC) theo tài liệu DSH: `hook/invoked` / `hook/result` với
  `dialect ∈ {"claude-code","codex"}`, `point`, `matcher`, `handlerId` —
  `docs/persistence-catalog.md` (mục `hook/*`, nguồn `packages/experimental/hook-protocol/src/types.ts:19`).
  `docs/subsystems/session.md:784` nói rõ: `UserPromptSubmit`, `PreToolUse`, `PostToolUse`,
  `Stop` chạy trong turn đang mở; `SessionStart` chạy **trước turn 1** nên **không** có bản ghi
  `hook/*`, context của nó nằm chờ trong inbox.
  `grep -a -o -E "PreCompact|PostToolUseFailure|SessionEnd" app.asar` → 0 lần: ba điểm hook này
  **chưa thấy** trong bridge bản này, đừng thiết kế dựa vào chúng.
- Dữ liệu vào/ra: bridge ghi payload JSON vào **stdin** của lệnh hook và đặt env
  `CLAUDE_PROJECT_DIR`, `CLAUDE_PLUGIN_ROOT` — `docs/subsystems/shell.md:44` và `:53`
  (`ShellExecRequest.stdin` / `.env` "set by in-process plugins (e.g. the hooks bridges)").
  Chặn hay không: bridge parse kết quả hook thành `decision`; `hook/result` ghi
  "parsed permission result, `stop` for `continue:false`, or `pass`" —
  `docs/persistence-catalog.md` mục `hook/result`. Tức là hợp đồng CC (exit 2 + stderr,
  hoặc JSON quyết định) được bridge dịch sang `PreToolDecision`, không phải DSH hiểu exit code trực tiếp.
- Đường thay nếu không cài bridge: viết **plugin Cordis cục bộ** (một file `.mjs` export
  `name`/`inject`/`apply(ctx)`) nghe thẳng `tools/pre-execute` và `agent/turn-stopping`.
  Đã chứng minh chạy được, xem mục *Kế hoạch canary*.

## Khối insert

- Patch là **mảng YAML cấp đầu** (`loadOptionalPatches` / `loadOverlayPatches` —
  `dsh/node_modules/@deepseek-ai/dsh-app-boot/src/index.ts:536` và `:556`; sai kiểu thì
  ném lỗi "must be a top-level YAML array of loader patch entries", `:601`). `!!js` được phép.
- Thuật toán (`dsh/node_modules/@deepseek-ai/cordis-plugin-include/src/patch.ts`):
  - `- insert: [...]` **không kèm `id`** → append các entry vào **gốc** cây (`data.push(...clone)`, `:79-81`).
  - `- id: X` + `insert:` → append vào `config` của group X; X phải tồn tại và là `group`,
    nếu không chỉ cảnh báo rồi bỏ qua (`:67-78`).
  - Entry thiếu `id` được gán id ngẫu nhiên (`ensureIds`), nhưng patch runtime định tuyến
    theo id nên **luôn tự đặt id**.
  - Patch không có `insert` là override theo id; **`config` bị thay nguyên khối, không merge**
    (`target[key] = value`, `:102-105`; ghi chú đầu `dsh-base/cordis.patch.yml:5-7`).
    Cùng một id bị nhiều lớp đè thì **lớp sau thắng** (`dsh-base/cordis.patch.yml:1-4`).
  - Tên gói dạng `./x`, `../x`, hoặc tuyệt đối trong `insert` được neo thành file URL theo
    thư mục của file patch (`anchorInsertedPluginNames`, `app-boot/src/index.ts:567-580`).
- Thứ tự ghép (thấp → cao), `dsh-app-boot/src/profile-context.ts:74-79`:
  1. các bundle trong `package.json` → `dsh.profile.bundles`;
  2. `$DSH_HOME/profiles/<tên>/cordis.patch.yml` (patch của ta);
  3. `$DSH_HOME/cordis.patch.yml` (mức home, máy này **không có file**);
  4. từng `--patch <file>` theo thứ tự argv — đây là kênh `run-task.sh` dùng;
  5. patch telemetry tự sinh nếu `DSH_TELEMETRY_DISABLED` khác rỗng.
  Tất cả được **flatten thành MỘT danh sách** rồi gọi `applyEntryPatches` một lần
  (`composeEntries`, `app-boot/src/profile.ts:755`), nên chỉ số id dựng một lượt:
  patch sau thấy được row do `insert` trước đó tạo, không thấy row của `insert` sau nó.
- `cordis.yml` **bị ghi lại thành `[]` mỗi lần boot**
  (`dsh/lib/profile-boot-QhDEDXsF.js:122` nội dung, `:221` `writeFileSync`): đừng sửa file đó,
  mọi trạng thái phải nằm ở lớp patch.
- Ví dụ tối thiểu (không khoá), đúng thứ `run-task.sh` chấp nhận:

```yaml
- insert:
    - id: p41-canary-probe
      name: ./canary-plugin.mjs      # tương đối theo thư mục file patch
      config: {}
- id: system-prompt               # override một row có sẵn: thay NGUYÊN config
  config:
    personaPrefix: "…"
```

## Ánh xạ 4 hook ECC

ECC ở `~/ECC`, commit `c05b2d6` (2026-10-01). Nguồn: `hooks/hooks.json`, id ở
`hooks/hooks.metadata.json`, script ở `scripts/hooks/`.

| Hook ECC (id → script) | Sự kiện CC | Seam DSH tương ứng | Cần bộ chuyển đổi gì |
|---|---|---|---|
| `pre:bash:dispatcher` → `scripts/hooks/pre-bash-dispatcher.js` | `PreToolUse`, matcher `Bash` (`hooks.json:5`) | `tools/pre-execute`, lọc `exec.name === "bash"` | Dịch `exec.arguments` → `{tool_name:"Bash", tool_input:{command,…}}`; `CLAUDE_PLUGIN_ROOT` phải set tay; dịch ngược exit 2 + stderr → `{kind:'deny', reason}`. Script đọc stdin tối đa 1 MiB (`scripts/hooks/hook-input.js:5`) và **từ chối chạy nếu stdin bị cắt** (exit 2) — payload DSH phải đủ. |
| `pre:config-protection` → `scripts/hooks/config-protection.js` | `PreToolUse`, matcher `Write\|Edit\|MultiEdit` (`hooks.json:63` (lệnh ở `:67`)) | `tools/pre-execute`, lọc `write`/`edit`/`apply_patch` | Script đọc `input.tool_input.file_path` (`scripts/hooks/config-protection.js:159`) nhưng DSH đặt `arguments.file_path` → phải đổi tên. DSH không có `MultiEdit`; `apply_patch` không có `file_path` đơn nên hook này sẽ mù với nó. |
| `session:start` → `scripts/hooks/session-start-bootstrap.js` | `SessionStart`, matcher `.*` (`hooks.json:105` (khối ở `:103`)) | `agent/created` (serial) | Không có `transcript_path`; `session_id` phải tự sinh từ `agent.session.id`; `source` map `'startup'` cho create, `'resume'` cho resume (`core.md:408`). Output `additionalContext` phải bơm vào inbox vì `agent/created` chạy trước turn 1 (`session.md:784`). |
| `stop:session-end` → `scripts/hooks/session-end.js` | `Stop`, matcher `.*` (`hooks.json:196` (lệnh ở `:200`)) | `agent/turn-stopping` (serial) | Script cần `transcript_path` để đọc JSONL và tự tóm tắt; DSH không có đường đó → bridge phải xuất log session ra file tạm hoặc bỏ phần tóm tắt. Timeout CC trong `hooks.json` là 10 s nhưng một hook `Stop` khác đặt 300 s — cấm bê nguyên. |

Ghi chú: `session:end:marker` của ECC dùng `SessionEnd`, điểm này **chưa có** trong bridge
0.2.2-rc.5 (grep 0 lần), nên `stop:session-end` chỉ có thể gắn vào `Stop`/`agent/turn-stopping`.

## Kế hoạch canary

Mục tiêu: chứng minh hook chạy **trước khi** đụng cấu hình thật, và gỡ được bằng 1 bước.

- **Bước 0 — đã làm được, KHÔNG mở phiên LLM.** Hai kênh, mỗi kênh 1 lần, đều exit 0 và
  ghi đúng **1 dòng** `p41-canary load pid=… seam=ctx.on` vào log:
  (a) `dsh headless --patch canary.overlay.yml --help` → `canary-via-overlay.log`;
  (b) lớp patch của profile trong `DSH_HOME` nháp → `canary-via-profile.log`.
  Plugin canary là `canary-plugin.mjs` (export `name`/`inject`/`apply`), trỏ bằng `insert`.
  File thật `~/.dsh/profiles/headless/cordis.patch.yml` giữ nguyên mtime `Oct 22 14:33` và
  `cordis.yml` `Nov 27 13:52` suốt quá trình.
- **Bước 1 — kiểm thứ tự ưu tiên, không mở phiên.** Chạy
  `dsh --profile headless --dump-config --patch priority.overlay.yml --patch canary.overlay.yml`
  (`dump-evidence.yml`): hàng `system-prompt` nhận `personaPrefix: FROM-PATCH-OVERLAY` trong khi
  lớp profile đặt `FROM-PROFILE-LAYER` → **overlay thắng lớp profile**, và nhãn nguồn liệt kê
  đủ 4 lớp (`dump-evidence.yml:370`). Hàng insert hiện ở nhóm cuối với nhãn
  `# == …/canary.overlay.yml` (`:397`), tên gói được neo thành
  `file:///…/canary-plugin.mjs` (`:399-400`). Đây là cổng kiểm rẻ nhất cho mọi lần sửa patch.
- **Bước 2 — hook thật, cần đúng 1 phiên headless ngắn.** Canary nghe `tools/pre-execute`
  (chỉ ghi tên tool rồi `next()`) và `agent/turn-stopping`, ghi ra `tmp/`. Chạy một task
  vô hại 1 lượt (`dsh headless "echo ok"`); nếu file canary có dòng `bash` và dòng turn-stopping
  là seam thông. Bước này **buộc mở phiên LLM** (tốn 1 lượt gọi model) — không có đường
  không-LLM cho seam công cụ, vì `agent/created` và `tools/pre-execute` chỉ chạy khi có agent.
- **Rollback (từng bước, không xoá gì của hệ thống):**
  1. Bỏ dòng `--patch <canary>.yml` khỏi lệnh gọi `dsh` (với `run-task.sh` là biến `CFG`/argv).
  2. `dsh --profile headless --dump-config` rồi grep tên row canary: phải rỗng.
  3. Nếu canary từng nằm trong `cordis.patch.yml`: gỡ đúng block `- insert:` đó; file này
     ta sở hữu nên không cần `_archive/`, nhưng phải giữ bản `.bak` trước khi sửa.
  4. Xoá file log canary trong `tmp/`; không đụng `~/.dsh/profiles/**/cordis.yml` (DSH tự ghi lại).

## Rủi ro

- **Độ trễ nhân lên theo mỗi lần gọi tool.** `pre:bash:dispatcher` spawn `node` cho **mọi**
  lệnh bash; run đêm 36 run × hàng chục lệnh là chi phí thật. `hooks.json` đặt 5–10 s cho
  vài hook PreToolUse, `Stop` có hook 300 s. Phải hạ timeout và hook chỉ-ghi-nhận.
- **Hook chặn mà không có người trả lời.** `pre:edit-write:gateguard-fact-force` (id trong
  `hooks.metadata.json`) chặn Edit/Write đầu tiên mỗi file để "buộc điều tra". Headless không
  có ai gỡ → treo run tới hết `timeout_min`. Cấm bật nguyên bộ `hooks.json`; chỉ bật 4 hook
  trong bảng trên, và chạy ECC ở `ECC_HOOK_PROFILE=minimal` trước.
- **Xung đột với patch workspace.** `.agents/config/dsh-headless-cc.yml` là lớp `--patch`
  **thắng** lớp profile; nếu sau này nó override cùng id với row hook thì hook biến mất im lặng.
  Ngược lại, một patch `- id: …` thay **nguyên** `config` chứ không merge — thêm hook vào row
  có sẵn là cách mất cấu hình cũ.
- **Bridge là gói experimental, không ship kèm.** Bản 0.2.2-rc.5 không có
  `@deepseek-ai/dsh-hooks-claude-code`; cài nó cần mạng + `dsh plugin --profile headless add`,
  tức một thay đổi ngoài `write_scope` và cần người duyệt. Khi lên bản GA, định dạng patch
  (`insert`/`applyEntryPatches`) và bộ điểm hook có thể đổi; luôn chạy lại
  `--dump-config` + `--dump-config-schema` sau mỗi lần nâng cấp.
- `--add-dir` cho phép hook Git chạy ngoài sandbox (`dsh-headless/README.md:90`); đừng dựa vào
  sandbox để chặn hook ECC.
