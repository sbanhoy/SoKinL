---
loai: du-lieu
cap_nhat: 2026-12-14
nguon: ls $WS (25/11), báo cáo đo ổ 24/11 (wf_da1db296), cải tổ công trường 24/11 (wf_9936725a), AGENTS.md v3, cuốn chiếu lưu trữ .agents 14/12
chu_so_huu: claude-chi-huy
---

# Cấu trúc $WS (Mac)

`$WS` = `/Users/luongthanhvanlong/VScode/Content Creater`. Git nhánh `main` (từ 15/12/2026). Gốc có ~88 mục. Đọc [[00-bat-dau]] trước.

Luật chung: chỉ ghi vào `write_scope` của task. Ghi thư mục nào thì `bash tools/scope-claim.sh claim <thư-mục> "<việc>"` trước. Luật nằm ở `$WS/AGENTS.md` (v3), không chép lại ở đây.

## Mã sống (không dời, không xoá)
| Mục | Là gì | Ai ghi | Xoá được? |
|---|---|---|---|
| `AGENTS.md` | Luật v3, 103 dòng (08/12) | Chỉ sửa khi anh duyệt | Không |
| `AGENTS.local.md` | Dữ kiện riêng máy, gitignored | Quản lý | Không |
| `sokinl-ai/` | Studio, cổng 4317, studio.sokinl.io.vn | Một agent mỗi lúc (claim) | Không. `.npm-cache` bên trong thì được |
| `sokinl-core/` | Engine v2 (`core.json`) | Quản lý/DSH theo task | Không |
| `sokinl-house/` | HUD văn phòng, cổng 7787, repo git riêng. Có vùng RM (xem Vùng cấm) | House | Không |
| `sokinl-brand/` | Script đồng bộ brand vào kit | Quản lý | Không |
| `tools/` | Script: `itops/` (backup, sre-daemon), `night/`, `youtube/`, `llm/gateway.mjs`, `studio-ci/`, `core/render-lock.sh` | DSH theo `write_scope` | Không |
| `brand/sokinl/` | `brand.json` v1.2.0, fonts, logo. `BRAND.md` còn v1.1 | Quản lý | Không. Xem [[nhan-dien]] |
| `music-lib/` | Nhạc synth CC0 (`moods/`, `MUSIC-LICENSE.md`, `venv`) | Script | Không |
| `skills/minimal-talking-head/` | Claude Team chỉ huy, Pro là worker (tới 15/12) | Claude Team, Pro | DSH, agent khác KHÔNG ghi (AGENTS.md §16) |

## Kit, project, đầu ra
| Mục | Là gì | Ai ghi | Xoá được? |
|---|---|---|---|
| `kits/` (69 mục) | Mẫu `kit-*` lẫn project thử | DSH | Từng cái cần anh duyệt (R3) |
| `work/` | Job đang làm, không có git. Có: demo15s, f0-footage, mwg-ab, chatgpt-wallet, f1-rerun-f0, framejam, framejam-slopcore, inspect-lecm-1105, pcv3-review; `work/studio/<slug>`: project Studio tạo từ web/API (16/12) | Job | Bản trung gian xoá được sau khi giao. Giữ footage gốc + bản giao (wallet v4, f0 v6) |
| `out/` (61 mục) | Đầu ra video, gitignore | Studio/kit | `frames/` xoá được. Video thành phẩm hỏi anh |
| `studio-groups/` | Repo ngoài clone về, 1,6 GB | Không ai | Chờ anh. Kiểm code trỏ tới trước |
| `_archive/` | Tàn dư: `kits-superseded`, `launchagents-p15-20261124`, `run-ledger-20261124.csv`… | Quản lý | Chỉ thêm, không xoá |
| `.studio/` | `jobs/`, `route-log.jsonl`, `gflow-profiles/` (phiên đăng nhập) | Studio | Không |
| `tmp/` | Gitignore. Có `chrome-userloop` (phiên đăng nhập ca YouTube) | Script | Cache thì được. `chrome-userloop` thì không |
| `ace-step-local/` | Model nhạc AI, ~11 GB | Không ai | ĐÃ XOÁ 22/12/2026 (anh duyệt); cần lại: `tools/ace-step-install.sh` |
| Project lẻ ở gốc | Còn `truyen-so-canh-cua-*`, `footage-bum-danh-van-9x16`, `du-an-01` (fixture test `tools/auto-edit`) | Không ai | 09/12 anh duyệt đưa vào Thùng rác 15 thư mục chưa sửa từ 02/12 (`truyen-be-so`, `ke-*`, `chip-3nm*`, `studio-groups`, `ref`, `reelcrew-ref`, `footage-in`, `danh-gia-du-an-vinhomes-grand`…) |
| Rác gốc | `dsh-ask-*.txt`, `loudnorm_*`, `_tmp_v2-*.json`, `Creater/`, `releases/` | — | Dọn xong 09/12. Thấy lại thì dọn (R1) |

## .agents/ (bộ máy giao việc)
| Mục | Là gì | Ai ghi | Xoá được? |
|---|---|---|---|
| `tasks/` (197 file) | Bảng việc: `<id>.md`; bản cũ hơn 07/12 đã sang `_archive/tasks/` | Quản lý | Chuyển archive, không `rm` |
| `runs/<id>/` (241) | `RESULT.md`, `RESULT.json`, `QC.json`, `out.txt`; bản cũ hơn 07/12 đã sang `_archive/runs/` | `run-task.sh` | Không (ledger trỏ vào) |
| `state/` (223 mục) | Sổ, log, ~124 `HANDOFF-*`. **Có file khoá**, xem dưới | Script | Handoff cũ → archive (đã chuyển 14/12: 137 file trước 01/12) |
| `config/` | `cc-routing.json`, `dsh-headless-cc.yml`… **Chứa khoá, cấm đọc** | Anh/quản lý | Không |
| `budget/` | Cổng gflow: `gflow_gate.py`, `budget.json` (**chứa cấu hình tiền, cấm đọc**), `spend-log.jsonl` | Cổng | Không |
| `backups/` | 2 bản tar ~2,3 GB. **Chứa RM** | `backup.sh` | Xem [[sao-luu]] |
| `proposals/` | `AGENTS-md-v3.md` (đã áp), `2026-11-14-v2/` | Quản lý | Giữ |
| `inbox/` | `claude/` (lệnh đứng), `gem/` (phiếu cho Gem), `sre/`, `tg/` | Quản lý | Không |
| `reports/`, `handoff/` | Báo cáo, bàn giao cũ | Quản lý | Không |
| `_archive/` | `2026-11-13`, `2026-11-25` (luật cũ đã gộp vào AGENTS v3); từ 14/12 thêm `state-handoff/` (137 HANDOFF cũ), `inbox-claude/` (37 `TU-*` cũ), `qoder/` (qoder đã gỡ 27/10), `tasks/` (518 phiếu cũ hơn 07/12), `runs/` (441 run cũ hơn 07/12) — cả hai chia `<YYYY-MM>` | Quản lý | Chỉ thêm, không xoá |
| `.locks/` | `dsh-chat-*`, `scope/`, `slots/` | `scope-claim.sh` | Không tay. Dùng `release` |
| `STOP` (file) | Tạo ra thì `run-task.sh` dừng khẩn cấp | Anh/`/dung-het` | Xoá để chạy lại |

## File chứa khoá (chỉ ghi đường dẫn, cấm đọc)
- `.agents/state/`: `cmdcode.env`, `fosta.env`, `cloudflare.env`, `cc-chat.token`, `gemini-provider.env`, `accounts.json`.
- `.agents/config/dsh-headless-cc.yml` và các bản `.bak-*`.
- `.agents/budget/budget.json`.
- Mọi `.env`, `*.env`, token, oauth. Không `cat`, không `sed`, kể cả kèm lệnh che.
- **Một cửa từ 27/11/2026:** file khoá duy nhất `~/.config/sokinl/secrets.env` (chmod 600), đọc bằng loader `tools/lib/secrets.mjs` (Node) hoặc `tools/lib/secrets.sh` (bash). Mẫu tên biến: `.agents/secrets.env.example` (giá trị rỗng).
- Loader không bao giờ in giá trị; chỉ in tên + độ dài. File khoá cũ vẫn đọc được tới hết 24/12/2026 rồi cắt.
- Backup `tools/backup-to-drive.sh` đã loại `*.env`, `secrets*`, `*.bak-*`, `*.pem`, `*.key`, `*credentials*`, `*token*.json` khỏi tar.

## Vùng cấm (chỉ biết là có)
- `sokinl-house/server/rm-bridge.mjs`, `rm-snapshot`, `labs/vay-*`.
- `data/company`: nằm ở `$WS/data/company` hoặc `$WS/sokinl-house/data/company` (vị trí chính xác chưa xác minh), coi cả hai là cấm. Không đọc nội dung.
- Bản backup trong `.agents/backups/` cũng chứa RM.
- Các thư mục khác dưới `data/` ở gốc `$WS`: chưa xác minh có RM hay không. Chưa chắc thì coi như cấm, hỏi anh.

## Chưa xác minh
- Sau 24/11 còn 149 file trạng thái D và ~504 dòng `git status`. Chưa commit.
- `.agents/state/status.md` và `brief/`: chưa kiểm sau 24/11.

Xem thêm [[o-dia-va-don-dep]], [[so-sach]].
