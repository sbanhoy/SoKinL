# Task: Fix dứt điểm đăng nhập Gemini Pro pool — không bắt login lại, tự heal token

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=35
risk=normal
approved_by=lead
approved_at=2026-10-26T10:50+07:00
resource=normal
depends_on=
subagents=no
write_scope=.agents/bin/gem_cred.py
write_scope=.agents/bin/gem-task
write_scope=.agents/bin/gem-account
write_scope=.agents/tests/**
write_scope=.agents/reports/account-login-fix-2026-10-26.md
qc=bash -n .agents/bin/gem-task
qc=python3 -m py_compile .agents/bin/gem_cred.py
qc=bash -n .agents/bin/gem-account
qc=bash .agents/tests/test-account-heal.sh
qc=grep -q "heal" .agents/reports/account-login-fix-2026-10-26.md
-->

## Bối cảnh (bằng chứng)
Anh Long báo: "phiên trước đã đăng nhập Gemini Pro rồi mà vẫn bị bắt làm lại". Điều tra sơ bộ:
- Pool hiện có 2 account, cả 2 còn refresh token (`gem_cred.py info` → `has_refresh:true`), slot keychain `gemini/antigravity` đang là `longkin93@gmail.com`.
- `.agents/state/accounts.json` từng ghi cooldown `"lỗi đăng nhập"` cho `long.luongthanhvan@gmail.com` lúc ~09:02, dù account này chạy task thành công lúc 10:05.
- Run `house-p0d-runtime-split__20261026-090242-50130` fail vì **model/effort conflict** (không phải auth), nhưng `worker.log`/cli log có dòng transient `You are not logged into Antigravity.` xuất hiện trước `applyAuthResult` → rule cooldown hiện tại (`grep 'not logged in'`) đánh dấu nhầm là lỗi đăng nhập.
- **Tái hiện mới 11:16 26/10** (`sokinl-house-v3-ui-fix-signs__20261026-111641-21627`): cả 2 attempt đều `applyAuthResult: email=...` thành công, nhưng agy fail vì `--model gemini-3.8-flash-high conflicts with --effort=medium`; wrapper vẫn ghi "⚠️ longkin93@gmail.com lỗi đăng nhập" + cooldown 10 phút (54 dòng `You are not logged` transient trong log). → **false positive** khiến anh tưởng phải login lại. Phải sửa + test hồi quy đúng kịch bản (log fixture: có applyAuthResult + conflict model, rc=1 ⇒ KHÔNG cooldown login).
- Thêm: preflight `gem-task` nên **từ chối sớm** cặp `--model` + `--effort` không hợp lệ (vd model high + effort medium) để không phí attempt.
→ Cần: (1) hết báo nhầm; (2) token refresh xong phải được lưu lại chắc chắn; (3) có lệnh tự heal/refresh không cần trình duyệt; (4) chỉ yêu cầu login lại khi refresh token thật sự chết.

## Ràng buộc an toàn (bắt buộc)
- **KHÔNG chạy `gem-task run`** trong task này (không chiếm slot, không phá worker khác). Chỉ dùng `gem-account verify` / `agy models` để test refresh.
- Trước khi ghi keychain: lưu email slot hiện tại; cuối task **khôi phục đúng slot ban đầu**. Không in token/refresh token ra log/RESULT (mask như code hiện có).
- Không đổi client_id/scopes/flow login; không xoá account; không sửa `.agents/config.env` trừ khi cần thêm hằng số (không đổi MAX_PARALLEL).

## Việc phải làm
1. **`gem_cred.py`**: thêm lệnh `slot-email` đã có → dùng; thêm `refresh-check <file>` (JSON: expired/expires_in/has_refresh); thêm hàm capture-an-toàn: `capture <file> [--expect]` giữ nguyên. Thêm `sanitize` nếu thiếu.
2. **`gem-task`**:
   - `capture_account_token`: sau mỗi run, đọc email trong slot (`cred slot-email`); nếu khớp **bất kỳ** file account nào → `cred capture <file>` (không chỉ account dự kiến) + retry 1s×3 khi slot trống (race 2 worker). Không lỗi nếu slot là account khác.
   - Phân loại lỗi đăng nhập: chỉ cooldown khi log có `invalid_grant|401 Unauthorized|Authentication required|refresh token.*(expired|revoked)` **và** không khớp exclusion (`conflicts with --effort|invalid model selection|Unknown argument|model.*not found`). Nếu `applyAuthResult: email=<đúng>` xuất hiện → lỗi là việc, không cooldown account. Báo rõ trong RESULT note: "lỗi tác vụ, không phải đăng nhập".
   - Thêm preflight nhẹ: trước `cred write`, nếu `expires_in < 0` (access token đã hết hạn) vẫn OK (refresh token lo), không cần heal ở đây.
3. **`gem-account`**:
   - Thêm `gem-account heal [email|--all] [--dry-run]`: kiểm tra busy slots trước (nếu có → từ chối, in "đang có worker"); với từng account: nếu `expires_in < 300` hoặc `--force`: `cred write` → chạy `config.AGY models` timeout 90s log `.agents/logs/heal-<email>-<ts>.log` → chờ `applyAuthResult: email=<email>` (tối đa 20s) → `cred capture` → in kết quả `OK (còn Xs)`. Nếu lỗi `invalid_grant` → in `CẦN ĐĂNG NHẬP LẠI: bash .agents/bin/gem-account add` + cooldown 0 (không đánh cooldown giả). `--dry-run` chỉ in bảng.
   - Thêm `gem-account verify --all` (hiện verify 1 account): verify không cần browser.
   - `list` thêm cột `refresh` (có/không), `hết hạn sau` (phút), và hint heal ở footer.
   - Cuối task: khôi phục slot về email ban đầu.
4. **Test `.agents/tests/test-account-heal.sh`** (bash, no network, không gọi model): 
   - `python3 -m py_compile`/`bash -n` 3 file; `gem_cred.py info` 2 account → JSON có email + has_refresh.
   - slot round-trip: lưu slot email hiện tại → `gem-account use long.luongthanhvan@gmail.com` → `cred slot-email` đúng → `use longkin93...` → đúng → restore.
   - `gem-account heal --dry-run` in bảng 2 account, exit 0.
   - `gem-account list` có cột `refresh`.
   - In `TEST-ACCOUNT-HEAL PASS`, cleanup slot.
5. **`gem-account verify` thật** (được phép, không cần browser): chạy lần lượt cho 2 account, lưu output (masked) vào RESULT; nếu 1 account fail vì refresh token chết → ghi rõ "cần anh login lại account X" (không tự mở browser).
6. **Report** `.agents/reports/account-login-fix-2026-10-26.md` (≤80 dòng): nguyên nhân gốc, 3 fix, bằng chứng verify, quy trình khi cần thêm account, lệnh heal định kỳ, điều kiện thật sự cần login lại.

## Acceptance
- [ ] Syntax pass; `test-account-heal.sh` PASS; heal --dry-run OK; list có cột refresh.
- [ ] `gem-account verify` cho 2 account chạy được và ghi kết quả (login ✓ không cần browser).
- [ ] Slot keychain cuối task = email ban đầu; không lộ token; không chạy gem-task.

## Báo cáo cần có
Nguyên nhân gốc (dẫn file/dòng); file sửa; test/verify output; còn account nào cần login lại; lệnh anh Long dùng khi cần.
