# BÁO CÁO DSH — TRIỂN KHAI BIG UPDATE v12 & 3 HẠNG MỤC KỸ THUẬT

- **Ngày**: 2026-11-06 (23:15 GMT+7)
- **Người thực hiện**: DSH (DeepSeek Harness)
- **Nguồn bàn giao**: `/private/tmp/viral-studio-upgrade/BAO-CAO-BAN-GIAO-BIG-UPDATE-V12-DSH.md`
- **Phạm vi**: áp v12, kiểm 5 luật bất biến, đẩy Git, làm 3 hạng mục Mục 4.2.

---

## 1. Đã áp BIG UPDATE v12

Chạy `bash /private/tmp/apply-studio-big-update.sh` → đồng bộ 10 tệp + `.gitignore`, `node --check` 7 tệp JS/MJS pass, kickstart `com.sokinl.studio`.

Kiểm chứng sau khi khởi động lại (`http://127.0.0.1:4317`):

| Hạng mục | Yêu cầu | Thực tế | Kết luận |
| :--- | :--- | :--- | :--- |
| `/health` | `ok:true` | `{"ok":true,"version":"1.0.0"}` | Đạt |
| `/mcp` GET + `tools/list` | 10 tools | 10: `studio_list_kits`, `studio_ideate`, `studio_get_playbook`, `studio_get_style`, `studio_open_picker`, `studio_create_project`, `studio_open_framejam`, `studio_get_feedback`, `studio_export_user_vault`, `studio_import_user_vault` | Đạt |
| Playbooks | 138 | **141** | Vượt 3 |
| Styles | 154 | **157** | Vượt 3 |
| Kits | 40 | **41** | +1 kit |

**Vì sao 141/157 thay vì 138/154**: công thức của v12 là `số kit × 3 playbook + 18 playbook nền FrameJam`, `số kit × 3 style + 30 style nền + 4 style phụ`. Workspace hiện có **41 kit** (không phải 40 như lúc Gemini test) → 41×3=123 kit playbook + 18 = **141**; 123 + 4 style phụ (product-promo 5, profile-intro 4, footage-bum 4) + 30 nền = **157**. Con số 138/154 đúng cho 40 kit, tức bản v12 đã phủ **đủ và dư** so với yêu cầu.

Route mới kiểm trực tiếp: `GET /api/kits/:id/playbooks-styles` (3 playbook + 3 style + 3 Thẻ Ý Tưởng + `mandatoryIntakeGate`), `POST /api/ideate` (3 card), `GET /review/rev_*` (200), `/api/vault/*`.

## 2. Tuân thủ 5 luật bất biến

1. **Zero Mac mini retention**: `ephemeral-vault.mjs` có TTL + `sweepExpiredEphemeralProjects` chạy 5 phút/lần (`server.mjs`), nút 🧹 purge, API `/api/vault/snapshot|export|import|purge`. **Đã vá 2 lỗ hổng**: (a) TTL đang 30 phút, sửa về **2 giờ** đúng luật; (b) sổ đăng ký chỉ nằm trong RAM nên restart là "quên" project cũ → không bao giờ dọn, nay **ghi/đọc `data/ephemeral.json`**.
   Test thật: register → snapshot → purge (xoá thư mục) → ghi file state → nạp lại process mới → sweep project hết hạn (xoá đúng 1, thư mục mất).
2. **Bước 1 bắt buộc**: `restoreSessionIfNeeded()` chỉ tự mở khi có `?project=` tường minh hoặc job `done` của chính người dùng; không còn `finishBuild(defaultProj)` tự động. Vào Kit chỉ thấy Bước 1 + danh sách project đã lưu trong IndexedDB.
3. **Phân luồng 2 nhóm**: banner `.su-postbuild-banner` có 2 cột Casual/Marketer; nút `🎬 Mở Cửa Sổ FrameJam` mở `/review/rev_<projectId>`.

**Phát hiện thêm**: 5 nút trong banner v12 (Casual: `.json`, `.zip`, purge; Marketer: mở FrameJam, focus editor) **chỉ có markup, chưa nối handler** — bấm không có tác dụng. Đã nối lại toàn bộ + toast phản hồi (xem mục 3.2).

## 3. Ba hạng mục kỹ thuật Mục 4.2

### 3.1. Hạng mục #1 — màu Kit đọc biến CSS

Công cụ mới: `sokinl-ai/app/tools/kit-css-vars.mjs` (deterministic, idempotent, có `--report` / `--write` / `--path`, env `KIT_CSS_TOLERANCE`).

Cách làm: chỉ thay mã màu **nằm trong giá trị khai báo** (không đụng selector `#id`, `url(#grad)`, comment); ưu tiên `var(--paper|--ink|--accent, hex-gốc)`; `rgba()` trùng token đổi sang `rgb(var(--x-rgb, R G B) / a)`; token phụ (`--paper-deep`, `--muted`, `--accent-deep`…) suy ra bằng `color-mix` theo tỉ lệ giải từ chính cặp màu gốc.

Kết quả: **120/297 tệp CSS đổi**, 53 mã hex, 419 rgba, 71 token phụ, 349 màu blend. `framejam-bridge.mjs` sinh thêm `--paper-rgb`, `--ink-rgb`, `--accent-rgb`.

Kiểm chứng (Chrome headless, kit `chom-chom-long-khanh-45k-kg`):

| Test | Kết quả |
| :--- | :--- |
| Fidelity khi Style trùng bản gốc | 7/10 selector giống tuyệt đối; gradient nền lệch tối đa **6/255 (2,4%)**, không thấy bằng mắt |
| Đổi sang Style tối (`paper #0b0b0f`, `ink #f6f1e6`, `accent #ff2d55`) | Nền `#paper` từ kem → đen; chữ `#stage` `rgb(42,31,22)` → `rgb(246,241,230)`; `.jl-title` `#6e1c1c` → `#ff2d55`; `.stamp` nền theo accent |
| Cú pháp CSS | 0 tệp lệch ngoặc, 0 lỗi `::`/`background::` |
| Impeccable trên tệp đã sửa | `studio-3d-live.html`, `framejam-clone.css`, `client-vault.js` PASS |

Báo cáo chi tiết từng tệp: `sokinl-ai/docs/KIT-CSS-VARS-REPORT.json`.

### 3.2. Hạng mục #2 — Web Share API trên điện thoại

`web/client-vault.js` thêm: `shareProjectPackage()` (MP4 + `.sokinl-project.json` + `.sokinl-project.zip` trong 1 lần `navigator.share({files})`), `shareVideoOnly()`, `buildShareFiles()`, `shareCapability()`; có nhánh dự phòng tải file khi máy không hỗ trợ.

`web/studio-3d-live.js`: nút **📤 Chia sẻ 1 chạm (Drive · iCloud · Zalo)** trong cột Casual, kèm toast trạng thái; đồng thời nối 5 nút banner còn treo. Cache-busting nâng `?v=big-update-v12.1` để trình duyệt không dùng JS cũ.

### 3.3. Hạng mục #3 — đăng ký MCP cố định

Node pinned tuyệt đối: `/opt/homebrew/bin/node` + `sokinl-ai/app/mcp-server.mjs`.

| Nơi | Tệp | Trạng thái |
| :--- | :--- | :--- |
| DSH (mọi phiên) | `~/.dsh/profiles/web/cordis.patch.yml` → entry `sokinl-studio-mcp` (`@deepseek-ai/dsh-mcp-client`, stdio, `failOnStartupError:false`) | Đã thêm, YAML parse OK, có bản `.bak` |
| Claude CLI | `~/.claude.json` → `mcpServers.sokinl-studio` | Đã thêm |
| Cursor | `~/.cursor/mcp.json` → `mcpServers.sokinl-studio` | Đã tạo mới |

Kiểm chứng giao thức STDIO thật: `initialize` trả `serverInfo.name = sokinl-studio-mcp (2.0.0)`, `tools/list` trả **10 tools**.

## 4. Git

- Repo: `github.com/sbanhoy/content-creater` (nhánh `feat/harness2-code-adapter`), commit v12 `f89c1cf`.
- Script bàn giao tự `git init` **lồng** trong `sokinl-ai/` (repo con 1 commit, không remote) → đã chuyển sang `/tmp/sokinl-ai-nested-git-20261106-230143` và push bằng repo cha, tránh 2 lịch sử song song cho cùng thư mục.
- `.gitignore` bổ sung cho v12: `*.sokinl-project.json/.zip`, `data/ephemeral.json`, `.npm-cache/`, `.studio/`, `renders/`, `snapshots/`, `review/framejam-store/`; đã xác nhận 0 tệp `.mp4/.wav/.flac/.zip` nào bị stage (24 tệp media trong `sokinl-ai/kits/*` đều bị chặn).

---

## 5. Việc nên làm tiếp (chưa làm, cần anh quyết)

1. **Restart DSH app** để nạp entry MCP mới — em không restart vì đang chạy phiên này.
2. **Style tối + Kit sáng**: các khối "surface/card" cố định `#fff` vẫn trắng khi đổi sang Style tối (nằm ngoài 3 biến gốc). Muốn xử lý thì mở rộng token `--surface` thành biến thứ 4.
3. **Màu bão hoà** (lemon/lime/gold/bad/ok) trong Kit không suy ra được từ paper/ink/accent nên giữ nguyên có chủ ý — đổi Style sẽ không đổi các mảng màu này, tránh phá look.
4. Nhánh đang push là `feat/harness2-code-adapter`; `main` chưa fast-forward. Muốn đưa lên `main` thì `git push origin HEAD:main` (fast-forward, không force).
