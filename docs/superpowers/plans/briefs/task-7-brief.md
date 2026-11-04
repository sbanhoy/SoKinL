# Task 7: Màn đăng nhập (auth gate)

**Repo:** `/Users/luongthanhvanlong/VScode/Content Creater/react-todo`

Một người dùng, một passphrase. App phải mở ra là biết đang ở tình trạng nào: chưa setup, cần đăng nhập,
hay đã có phiên. Không dùng `alert`, không chặn thao tác bằng modal không đóng được.

**Files:**
- Create: `src/auth/auth.ts`, `src/auth/auth.test.ts`, `src/auth/AuthGate.tsx`
- Modify: `src/App.tsx` (bọc `<AuthGate>`), `src/styles.css` (style form, dùng token màu đang có)

**Interfaces (exact):**

```ts
export type Health = { ok: boolean; db: boolean; setup: boolean };

export async function getHealth(fetchFn?: typeof fetch): Promise<Health>;
export async function apiLogin(pass: string, fetchFn?: typeof fetch): Promise<"ok" | "bad_pass" | "rate_limited">;
export async function apiSetup(pass: string, token: string, fetchFn?: typeof fetch): Promise<"ok" | "already" | "bad_token" | "weak">;
export async function apiLogout(fetchFn?: typeof fetch): Promise<void>;
export async function checkSession(fetchFn?: typeof fetch): Promise<boolean>; // GET /api/me
export function getDeviceId(): string; // localStorage["react-todo.device"], tạo bằng createId() nếu chưa có
```

`<AuthGate>`:
- State `"loading" | "setup" | "login" | "ready" | "offline"`.
- Mount: `checkSession()` trước; nếu false thì `getHealth()` → `setup === false` ? `"setup"` : `"login"`.
  `getHealth` ném lỗi mạng → `"offline"` (hiện "Không kết nối được máy chủ." + nút "Thử lại", app vẫn
  render children ở chế độ chỉ đọc từ IndexedDB, không xoá dữ liệu local).
- Form login: `input type="password"`, `autoFocus`, `autocomplete="current-password"`, Enter submit.
  Lỗi hiện dòng chữ dưới input: sai → "Sai mật khẩu."; 429 → "Thử lại sau ít phút."; không `alert`.
- Form setup: 2 ô (passphrase, setup token), nút "Đặt mật khẩu". Lỗi: token sai → "Mã setup không đúng.";
  yếu (<8 ký tự) → "Mật khẩu cần ít nhất 8 ký tự."
- `"ready"` → render `children`.
- Nút "Đăng xuất" đặt trong footer của App (không phải trong gate), gọi `apiLogout()` rồi `location.reload()`.

**Tests (`src/auth/auth.test.ts`):**
1. `apiLogin` trả `"bad_pass"` khi 401.
2. `apiLogin` trả `"rate_limited"` khi 429.
3. `apiLogin` trả `"ok"` khi 200.
4. `getDeviceId()` trả cùng một giá trị sau khi gọi hai lần và sau khi reload module (đọc lại từ localStorage).
5. `getHealth` ném lỗi khi fetch reject (để AuthGate biết là `"offline"`).

**Lưu ý:**
- Mọi request dùng `credentials: "include"` và đường dẫn tương đối `/api/...` (cùng origin khi deploy;
  khi dev dùng Vite proxy `/api` → `http://127.0.0.1:8787` thêm vào `vite.config.ts`).
- Không lưu passphrase ở đâu cả, kể cả sessionStorage.
- Form phải dùng được trên điện thoại: input `font-size: 16px`, nút cao ≥ 44px.
- Toàn bộ chữ tiếng Việt có dấu.

**Steps:** test trước (fail), implement `auth.ts`, implement `AuthGate`, `npm test` xanh, `npm run build` xanh,
chạy `python3 scripts/verify_ui.py` (phải vẫn xanh — script chưa biết login, nên khi server không có
mà gọi `/api/me` fail, gate phải cho vào chế độ `"offline"` và vẫn render danh sách, nếu không script sẽ đỏ;
đây là hành vi đúng, không phải hack cho test), commit `feat(web): auth gate`.

**Báo cáo:** ghi vào `docs/superpowers/plans/briefs/task-7-report.md`. Trả lời cuối: status, commit hash,
1 dòng test summary, lo ngại.
