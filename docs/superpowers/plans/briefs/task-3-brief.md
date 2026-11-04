# Task 3: Auth một passphrase

**Repo:** `/Users/luongthanhvanlong/VScode/Content Creater/react-todo`

Một người dùng, không tài khoản. Auth = một passphrase đặt lần đầu, đổi lấy cookie 90 ngày.
Sai ở đây là lộ toàn bộ dữ liệu hoặc khoá anh ra ngoài, nên làm đúng từng byte.

**Files:**
- Create: `worker/src/auth.ts`, `worker/test/auth.test.ts`
- Modify: `worker/src/index.ts` (gắn route), `worker/test/health.test.ts` (health có thêm `setup`)

**Interfaces (exact):**

```ts
export interface Env { DB: D1Database; SETUP_TOKEN: string; SESSION_KEY: string }

export function hashPassphrase(pass: string, salt: string): Promise<string>; // PBKDF2-SHA256, 310_000 vòng, hex
export function newSalt(): string;                                          // 16 byte ngẫu nhiên, hex
export async function signSession(exp: number, key: string): Promise<string>; // `${base64url(String(exp))}.${base64url(hmac)}`
export async function verifySession(cookieValue: string, key: string): Promise<boolean>; // chữ ký đúng VÀ exp > now
export function cookieHeader(token: string, maxAgeSec?: number): string;    // mặc định 7_776_000
export function readCookie(req: Request, name: string): string | null;
export async function requireAuth(req: Request, env: Env): Promise<boolean>;
```

Routes:
- `POST /api/setup` body `{ passphrase: string; token: string }`. Nếu `meta.setup_done` đã có → 410 `{error:"already_setup"}`.
  Nếu `token !== env.SETUP_TOKEN` → 403 `{error:"bad_token"}` và **không ghi gì**. Passphrase < 8 ký tự → 400 `{error:"weak"}`.
  Thành công → ghi `meta` (`salt`, `pass_hash`, `setup_done=1`) và trả 200 `{ok:true}` **kèm cookie đăng nhập luôn**.
- `POST /api/login` body `{ passphrase }`. Đúng → 200 `{ok:true}` + `Set-Cookie`. Sai → 401 `{error:"bad_pass"}`.
  Đếm `login_fails` theo IP (`cf-connecting-ip`, fallback `"local"`); khi đã có ≥5 bản ghi trong 15 phút →
  trả 429 `{error:"rate_limited"}` **trước khi** kiểm tra passphrase. Đăng nhập đúng thì xoá các bản ghi của IP đó.
- `POST /api/logout` → 200 `{ok:true}`, cookie `sid=` với `Max-Age=0`.
- `GET /api/me` → 200 `{ok:true}` nếu cookie hợp lệ, ngược lại 401 `{error:"unauthorized"}` (Task 7 dùng
  để biết phiên còn sống).
- `GET /api/health` → thêm field `setup: boolean` (đọc `meta.setup_done`). Sửa `health.test.ts` cho khớp
  (`{ok:true, db:true, setup:false}` trên DB trống).

Cookie: `sid=<token>; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=7776000`.

**Tests (`worker/test/auth.test.ts`) phải có đúng các case sau:**
1. setup lần đầu 200 và trả `Set-Cookie` có `HttpOnly`, `Secure`, `SameSite=Lax`, `Max-Age=7776000`.
2. setup lần hai → 410 `already_setup`.
3. setup sai token → 403 và `SELECT COUNT(*) FROM meta` không đổi.
4. setup passphrase `"123"` → 400 `weak`.
5. login đúng passphrase → 200 + cookie; dùng cookie đó gọi `GET /api/me` được 200 `{ok:true}`,
   gọi không cookie hoặc cookie rác → 401 `{error:"unauthorized"}`.
6. login sai 5 lần → lần 6 trả 429 kể cả khi passphrase đúng.
7. cookie bị sửa 1 ký tự → `verifySession` false; cookie hết hạn (`exp` quá khứ) → false.

**Lưu ý kỹ thuật:**
- Dùng `crypto.subtle` của Web Crypto (Workers không có `crypto.pbkdf2`).
- So sánh hash constant-time: so từng byte và XOR dồn, không dùng `===` trên chuỗi hex.
- `signSession` phải dùng `crypto.subtle.sign("HMAC", ...)` với key import từ `SESSION_KEY`.
- Không log passphrase, không trả hash ra ngoài.

**Steps:** viết test trước (fail), implement, `npm test` trong `worker/` tới khi toàn bộ pass,
commit `feat(worker): single-passphrase auth`.

**Báo cáo:** ghi vào `docs/superpowers/plans/briefs/task-3-report.md`. Trả lời cuối: status, commit hash,
1 dòng test summary, lo ngại.
