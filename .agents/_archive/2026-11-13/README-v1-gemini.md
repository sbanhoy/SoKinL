# .agents — cầu giao việc DSH → Gemini 4

DSH (DeepSeek Harness) là **tổng chỉ huy**. Gemini 4 là **worker thực thi** (code, render video, golive, mọi việc tốn token). Hai bên dùng chung workspace này và chạy trên cùng Mac mini.

```
Anh ──lệnh──▶ DSH (lead)                              Gemini 4 (agy, headless)
                 │  viết plan + task spec (đã duyệt)         ▲
                 │  bash .agents/bin/gem-task run <task>      │
                 └────────────── task ────────────────────────┘
                        RESULT.md (ngắn) ◀── QC độc lập + artifact
                 │
                 └── báo cáo anh (1 lần, ≤ 12 dòng)
```

Vì sao chạy được: `agy` là CLI của Gemini.app (Antigravity) cài sẵn tại
`/Applications/Gemini.app/Contents/Helpers/agy`, chạy headless `-p` trong đúng workspace,
trả JSON + token usage. Cần **đăng nhập OAuth 1 lần** (xem `gem-task health`).

## Lệnh nhanh (DSH dùng)

| Việc | Lệnh |
|---|---|
| Kiểm tra cầu + trạng thái đăng nhập | `bash .agents/bin/gem-task health` |
| Chạy dry-run (không gọi model) | `bash .agents/bin/gem-task dry-run .agents/tasks/<id>.md` |
| Giao task, chờ xong | `bash .agents/bin/gem-task run .agents/tasks/<id>.md` |
| Xem run gần nhất + token hôm nay | `bash .agents/bin/gem-task status 8` |
| Xem 30 dòng log cuối (khi RESULT mơ hồ) | `bash .agents/bin/gem-task tail <run-id>` |
| Dừng khẩn cấp | `bash .agents/bin/gem-task stop` |
| Bỏ STOP | `bash .agents/bin/gem-task resume` |
| Xếp hàng cho daemon (nếu đã bật) | `bash .agents/bin/gem-task enqueue .agents/tasks/<id>.md` |
| Chạy task smoke test | `bash .agents/bin/gem-task run .agents/smoke/smoke-task.md` |
| Bật always-on (LaunchAgent) | `bash .agents/bin/gem-daemon-install.sh` |
| Tắt always-on | `launchctl unload ~/Library/LaunchAgents/com.sokinl.agy-worker.plist` |
| Xem/đổi model chính (công tắc) | `bash .agents/bin/gem-task model` · `… model gemini` · `… model gptoss` · `… model auto` |

## Công tắc model (Gemini 3.8 Flash ⟷ GPT-OSS 120B)

Một cầu dùng chung 2 model: `DEFAULT_MODEL`/`DEFAULT_EFFORT` là model chính, `MODEL_CHAIN` (trong
`config.env`) là danh sách dự phòng theo thứ tự ưu tiên, mỗi mục dạng `model:effort`.

- Model chính hết quota (429 / "AI credits balance is too low") → wrapper đánh cooldown account rồi thử
  account khác **cùng model**; hết account → **tự chuyển sang model kế tiếp** trong `MODEL_CHAIN` (kèm
  effort riêng: Gemini = `high`, GPT-OSS = `medium`) và xoá cooldown quota để model mới được thử trên
  account cũ. Không cần người can thiệp khi quota đổi.
- Muốn ép 1 model: `bash .agents/bin/gem-task model gemini|gptoss|auto` (sửa `config.env`).
- Model thực tế đã chạy + chuỗi được ghi vào `RESULT.md` (`model`, `chuỗi model`, `lượt chạy`) và
  `.agents/runs/<id>/meta.txt` (`# model-chain`, `# attempt N account=… model=…`).

Task lâu: DSH gọi `run` bằng **background job**, làm việc khác, được notify khi xong.

## Vòng đời 1 task

1. DSH viết `.agents/tasks/<id>.md` từ `.agents/task-template.md` (mục tiêu, `write_scope`, acceptance, `qc=`).
2. `gem-task run` → khoá worker (1 run/lúc) → chạy `agy -p ... --output-format json --json-schema .agents/result.schema.json`.
3. Worker tự làm + tự QC → trả JSON đúng schema.
4. Wrapper **chạy lại `qc=` độc lập** (không tin lời worker), ghi `RESULT.md` + token vào `state/token-usage.csv`.
5. DSH chỉ đọc `RESULT.md` (≤ 40 dòng) + exit code → báo anh. Không đọc log dài.

## Kết quả một run

```
.agents/runs/<run-id>/
├── task.snapshot.md   # bản task lúc giao (audit)
├── prompt.md          # prompt đã gửi worker
├── meta.txt           # mode/effort/model/risk/thời điểm
├── worker.log         # log đầy đủ (chỉ mở 20–30 dòng cuối khi cần)
├── RESULT.json        # worker JSON + QC wrapper + token
└── RESULT.md          # bản ngắn cho DSH/anh
```

## Song song & subagent (cập nhật 2026-10-23)

- Wrapper chạy tối đa **MAX_PARALLEL** task cùng lúc (`.agents/config.env`, mặc định **2**). Ba lớp khoá:
  slot toàn cục · `write_scope` trùng (tự xếp hàng) · render độc quyền (1 render/lúc).
- Task `depends_on=<task>` sẽ chờ task đó xong (daemon hiểu).
- Task lớn chia được ≥2 phần độc lập: đặt `subagents=allow` trong meta → worker dùng `invoke_subagent`
  (tối đa 3) chạy song song; **không** dùng cho render/ffmpeg.
- Task bị khoá trả exit 4 → daemon tự requeue; `gem-task health` hiện slot/render/legacy.
- Muốn tăng throughput: thêm **tài khoản Google** (xem mục dưới) để nhân số "cổng"; render vẫn tuần tự.

## Pool tài khoản Google — nhiều cổng song song (2026-10-23)

- Mỗi tài khoản Google Pro có quota riêng. `agy` chỉ giữ đăng nhập trong **1 slot keychain**
  (`svce=gemini`, `acct=antigravity`); cầu lưu chứng thư từng tài khoản vào `.agents/accounts/<email>.json`
  và nạp đúng chứng thư trước khi spawn worker. Worker khác tài khoản chạy song song được.
- **Thêm tài khoản** (1 lần / account): `bash .agents/bin/gem-task account add`
  → mở cửa sổ Terminal, chọn đúng tài khoản Google mới trên trình duyệt. Sau khi thêm:
  `gem-task accounts` (bảng tài khoản) và `gem-task health`.
- `MAX_PARALLEL=auto` → số slot = số tài khoản (1 tài khoản vẫn giữ 2 slot như trước),
  chặn trên bởi `GEM_MAX_SLOTS` (mặc định 6). Đặt số cụ thể nếu muốn giới hạn.
- Khoá keychain chỉ giữ ~1–2 giây lúc spawn; wrapper đọc log `agy` (`applyAuthResult: email=…`)
  để chắc worker đăng nhập đúng tài khoản trước khi chạy; sai thì kill + chuyển account.
- Tài khoản hết quota/rate-limit/lỗi login → cooldown `ACCOUNT_COOLDOWN_MIN` (10 phút) và task
  **tự retry 1 lần bằng tài khoản khác**; ghi chú trong `RESULT.md` + `meta.txt`.
- Bảo mật: `.agents/accounts/*.json` chứa refresh token (quyền 600) — không commit/chia sẻ.
  Dùng nhiều tài khoản song song có thể vướng ToS của Google: giữ số slot hợp lý.

## Luật

- `.agents/STOP` = dừng khẩn cấp; watchdog kill worker, run mới bị từ chối.
- 1 worker/lúc (`.agents/.locks/worker`); render vẫn giữ `.claims/render` theo `COORDINATION.md`.
- `risk=high` (golive public, xoá dữ liệu, chi tiền) bắt buộc `approved_by` thuộc whitelist.
- Task phải nằm trong workspace; worker chỉ ghi trong `write_scope`; không đưa secret vào task.
- Không sửa `.agents/` ngoài `runs/` của chính mình.

Chi tiết vai trò/duyệt/báo cáo: `.agents/PROTOCOL.md`. Kế hoạch triển khai: `.agents/PLAN.md`.

## Qoder worker — ⛔ ĐÃ XOÁ 2026-10-27 (hết credit)

`qoder-task` wrapper đã gỡ (stub exit 78), `.agents/QODER.md` archive. **Không dùng lại** qoder/DeepSeek-Flash.
Worker free hiện có: **Gemini** (`gem-task`, 2 account) + **command-code free** (`command-code -p -m reflection/beam:free`).
Luật cứng chống đốt tiền DSH: `AGENTS.md §0.2`; phân công: `.agents/WORKERS-ALLOCATION.md`.
