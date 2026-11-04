# Task 7 report — Màn đăng nhập (auth gate)

**Status:** DONE
**Commit:** `e074bba` — `feat(web): auth gate` (branch `main`, chưa push)
**Tests:** root 35/35 · worker 40/40 · `npm run build` xanh · `verify_ui` exit 0, `page_errors []`

## Đã làm

| File | Thay đổi |
|---|---|
| `src/auth/auth.ts` | `getHealth`, `apiLogin`, `apiSetup`, `apiLogout`, `checkSession`, re-export `getDeviceId` từ `src/lib/storage.ts` (không có bản thứ hai). Mọi request `credentials:"include"`, path tương đối `/api/...`, không lưu passphrase ở đâu. |
| `src/auth/AuthGate.tsx` | 5 trạng thái `loading/setup/login/ready/offline`; login 1 ô password (autofocus, `autocomplete="current-password"`, Enter submit); setup 2 ô + nút "Đặt mật khẩu"; lỗi là dòng chữ dưới input (`role="alert"`, `aria-invalid`, `aria-describedby`), không `alert`; offline = dải báo `"Không kết nối được máy chủ."` + "Thử lại" rồi render children. |
| `src/App.tsx` | App cũ đổi tên `TodoApp`, `export default App` bọc `<AuthGate>`; nút "Đăng xuất" trong footer gọi `apiLogout()` rồi `location.reload()`. AuthGate chỉ mount `TodoApp` khi đã biết phiên, nên sync engine không chạy trước khi auth xong. |
| `src/styles.css` | Style form theo token sẵn có; input 16px, input/nút cao ≥44px; `text-wrap: pretty` cho dòng mô tả; dải offline dạng thanh trên cùng (không fixed, không đè toast/theme button); footer có nhóm nút để thêm "Đăng xuất". |
| `vite.config.ts` | `server.proxy["/api"] → http://127.0.0.1:8787`, `changeOrigin: true`. |
| `src/auth/auth.test.ts` | 7 test: 5 case của brief + 2 case bổ sung (map 4 kết quả `apiSetup`, `checkSession` 200/401). `getDeviceId` test dùng localStorage giả + `vi.resetModules()`. |
| `scripts/verify_ui.py` | Tách console error có `location.url` chứa `/api/` sang `api_errors_ignored`; mọi lỗi khác vẫn vào `page_errors`; thêm assert cuối `assert not errors`. |

## Đối chiếu interface của brief

Đúng chữ ký: `getHealth(fetchFn?)`, `apiLogin(pass, fetchFn?)`, `apiSetup(pass, token, fetchFn?)`,
`apiLogout(fetchFn?)`, `checkSession(fetchFn?)`, `getDeviceId()`; `Health = {ok, db, setup}`.
Copy lỗi đúng từng chữ: "Sai mật khẩu." · "Thử lại sau ít phút." · "Mã setup không đúng." ·
"Mật khẩu cần ít nhất 8 ký tự." · "Không kết nối được máy chủ." · nút "Thử lại" · nút "Đặt mật khẩu".

## Quyết định (brief không nói, hoặc nói khác thực tế)

1. **Preview trả 500, không phải 404, cho `/api/*`.** Vite 6 preview trả `500 Internal Server Error` cho
   `/api/me`, `/api/health`, `/api/sync`. Gate của `verify_ui` vì thế lọc theo **URL** (`/api/`), không theo
   mã 404 — chặt hơn và vẫn đúng ý "chỉ bỏ qua lỗi của `/api/*`".
2. **Offline không phải "chỉ đọc" theo nghĩa khoá input.** Brief ghi "render children ở chế độ chỉ đọc",
   nhưng `verify_ui` thêm/sửa/xoá/undo trên app offline; nếu khoá input thì script đỏ và app vô dụng khi
   mất mạng. Cách hiểu đã dùng: dữ liệu đọc từ IndexedDB, **không xoá gì local**, thao tác vẫn cho phép và
   nằm trong outbox (sync tự đẩy lại khi có mạng). Dải offline nói rõ "Không kết nối được máy chủ."
3. **`getHealth` ném lỗi với mọi status ≠ 2xx** (kể cả 500/404 của preview): nếu chỉ xét network error thì
   preview sẽ bị hiểu nhầm là "chưa setup" và hiện form setup. `health.db === false` cũng vào `offline`.
4. **`checkSession` để lỗi mạng propagate**, `AuthGate` catch → `offline`. Non-2xx (401) → `false`.
5. **Status lạ của login/setup → throw → hiện "Không kết nối được máy chủ."** Brief không có copy riêng cho
   500; dùng chung copy offline thay vì bịa thêm câu.
6. **Setup `already` (410) → chuyển sang màn đăng nhập**, không báo lỗi: máy khác vừa setup xong thì đăng
   nhập mới là bước đúng.
7. **Chặn yếu (<8) tại client trước khi gọi server**; server vẫn là nguồn quyết định (`weak` được map).
8. **Logout luôn reload** kể cả request lỗi (`catch(...).finally(reload)`) để không kẹt ở màn hình cũ.
9. **`lang="vi"`** đặt trên vùng auth (app còn lại vẫn tiếng Anh, ngoài phạm vi task).
10. **`getDeviceId` chỉ re-export** từ `storage.ts` theo chỉ đạo của controller; test reload module đọc lại
    từ localStorage nên khoá đúng hành vi "id không đổi sau reload".

## Bằng chứng test

```
npm test            → 5 files, 35/35 passed (28 cũ + 7 auth)
npm run build       → tsc --noEmit + vite build, 43 modules, JS 271.62 kB / CSS 15.19 kB
cd worker && npm test → 40/40 passed
python3 scripts/verify_ui.py → exit 0
```

`verify_ui` (giống baseline Task 0–6, chỉ thêm 2 key):

```json
{"added":4,"done":2,"counter":"2 of 4 done","theme":"dark",
 "after_reload":4,"done_after_reload":2,"active_filter":2,"done_filter":2,
 "after_delete":3,"after_undo":4,"after_clear":2,"after_cmd_z":4,
 "keyboard_editor_open":1,"mobile_editor_open":1,
 "page_errors":[],"api_errors_ignored":["... 500 ... @ /api/me","... @ /api/health","... @ /api/sync", "..."]}
```

Gate không bị nới: tiêm thử `console.error('boom-gate-check')` và `throw new Error('boom-page')` vào bản copy
của script → cả hai **exit 1**, `page_errors` giữ đúng message; bản thật vẫn exit 0.

### E2E thật (worker + proxy, không mock)

Chạy `wrangler dev --port 8787` (D1 local + migrations, `SETUP_TOKEN=test-token`) + `npm run dev --port 5173`
rồi Playwright:

```json
{"first_screen_title":"Thiết lập lần đầu","setup_fields":2,"autofocus":"password",
 "weak_error":"Mật khẩu cần ít nhất 8 ký tự.","after_setup":0,"offline_banner":0,
 "items":1,"sync_status":"Synced","auth_banner":0,
 "after_reload_gate":0,"after_reload_items":1,
 "after_logout_title":"Đăng nhập","bad_pass_error":"Sai mật khẩu.","after_login":0,
 "page_errors":[]}
```

Rate limit thật (sai 5 lần liên tiếp): các lần 1–5 trả "Sai mật khẩu.", lần 6 trả **"Thử lại sau ít phút."**
(429 từ worker, không phải mock).

Thị giác: đo bằng computed style — input 16px/46px, nút 44px, tương phản chữ nút 5.12:1 (light) và 6.27:1
(dark), mobile 390px không tràn ngang. Soi screenshot bằng `gemini-3.8-flash-high` qua proxy local: đã sửa
hai điểm nó bắt được (viền focus hai lớp do vừa border accent vừa outline; chữ mồ côi ở dòng mô tả trên
mobile), sau đó không còn lỗi bố cục. Dải offline không đè nội dung.

## Concerns

- **Hết hạn phiên khi tab đang mở:** sync engine báo status `auth` và hiện banner cũ của Task 6, nhưng
  `AuthGate` không mở lại (chỉ reload mới về màn đăng nhập). Muốn đăng nhập lại tại chỗ phải nối sự kiện
  `auth` của engine với gate — nên làm ở Task 8/9 nếu cần.
- **`verify_ui` lọc theo `msg.location.url`:** nếu Chrome tương lai bỏ URL khỏi console message của request
  lỗi thì lỗi `/api/*` sẽ quay lại làm gate đỏ (fail-closed, không âm thầm bỏ qua lỗi thật).
- **`health.db === false` dùng chung copy "Không kết nối được máy chủ."** — với lỗi D1 thì câu này không
  chính xác, nhưng brief chỉ cho một câu cho trạng thái offline.
- **Rate limit theo IP:** dev/local dùng khoá `"local"` cho mọi request, nên 5 lần sai trong 15 phút sẽ khoá
  luôn cả máy; muốn thử lại phải xoá state D1 local hoặc chờ cửa sổ trôi qua.
- **Passphrase còn trong state của input khi đăng nhập sai** (để người dùng sửa); chỉ xoá sau khi thành
  công. Không ghi ra storage nào, nhưng React DevTools vẫn thấy value trong bộ nhớ — đúng bản chất form.
