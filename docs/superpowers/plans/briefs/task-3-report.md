# Task 3 report — single-passphrase auth

**Status:** done. **Commit:** `b0d6470` on `main` (no push, no new branch).
**Repo:** `react-todo/worker`.

## What changed

| File | Change |
|---|---|
| `worker/src/auth.ts` | New. PBKDF2 hashing, salt, session sign/verify, cookie helpers, `requireAuth`, meta/rate-limit helpers. |
| `worker/src/index.ts` | Routes `POST /api/setup`, `POST /api/login`, `POST /api/logout`, `GET /api/me`; `GET /api/health` now returns `setup`; `json()` accepts extra headers. |
| `worker/test/auth.test.ts` | New. 18 tests, covers all 7 cases in the brief plus extras. |
| `worker/test/health.test.ts` | Health expectation now `{ok:true, db:true, setup:false}`. |
| `worker/wrangler.toml` | `compatibility_date` `2026-10-01` → `2025-12-01` (runtime supports up to 2026-01-03; removes the warning). |

## Interface (as specified)

```ts
hashPassphrase(pass, salt): Promise<string>   // PBKDF2-SHA256, 310_000 vòng, 32 byte, hex
newSalt(): string                             // 16 byte từ crypto.getRandomValues, hex 32 ký tự
signSession(exp, key): Promise<string>        // `${b64url(String(exp))}.${b64url(HMAC-SHA256)}`
verifySession(cookie, key): Promise<boolean>  // chữ ký constant-time + exp > now
cookieHeader(token, maxAgeSec = 7_776_000): string
readCookie(req, name): string | null
requireAuth(req, env): Promise<boolean>
```

`Env` không đổi (`DB`, `SETUP_TOKEN`, `SESSION_KEY`).

## Decisions worth knowing

- **`exp` là Unix seconds**, không phải ms. Cookie `Max-Age` cũng giây, cùng đơn vị nên không lệch.
- **Salt hex được decode thành 16 byte** trước khi đưa vào PBKDF2 (fallback UTF-8 nếu chuỗi không phải hex). Nhờ vậy salt đúng 128 bit entropy như `newSalt` sinh ra, không phải 32 byte ASCII.
- **So sánh bí mật constant-time**: `constantTimeEqual` XOR dồn từng `charCode`, dùng cho `pass_hash` và `SETUP_TOKEN`. Không dùng `===` trên chuỗi hex.
- **Setup ghi 3 khoá trong một `DB.batch`** (một transaction): `salt`, `pass_hash`, `setup_done=1`. `setup_done` không thể thành `1` khi thiếu hash, nên không có trạng thái "đã setup nhưng không login được".
- **Thứ tự kiểm tra setup**: `already_setup` (410) → `token` (403, không chạm DB) → độ dài passphrase (400 `weak`) → ghi. Khớp brief.
- **Rate limit chạy trước khi đọc/kiểm passphrase**: đếm `login_fails` của IP trong 15 phút; `>= 5` → 429. Chỉ ghi bản ghi khi sai passphrase; login đúng xoá hết bản ghi của IP đó.
- **IP**: `cf-connecting-ip`, fallback `"local"` (dùng chung một khoá khi test/local).
- **Session stateless**: logout chỉ xoá cookie client bằng `Max-Age=0`, token cũ vẫn hợp lệ tới `exp` (xem Concerns).
- Không log passphrase, không trả `salt`/`pass_hash` ra response; body JSON hỏng → 400 `{error:"bad_request"}`.

## Route behaviour (implemented)

| Route | Kết quả |
|---|---|
| `POST /api/setup` | 200 `{ok:true}` + `Set-Cookie` (đăng nhập luôn) · 410 `already_setup` · 403 `bad_token` (không ghi gì) · 400 `weak` (<8 ký tự) · 400 `bad_request` |
| `POST /api/login` | 200 `{ok:true}` + cookie · 401 `bad_pass` · 429 `rate_limited` (trước khi kiểm passphrase) |
| `POST /api/logout` | 200 `{ok:true}` + `sid=; … Max-Age=0` |
| `GET /api/me` | 200 `{ok:true}` hoặc 401 `{error:"unauthorized"}` |
| `GET /api/health` | `{ok:true, db:true, setup:boolean}` |

Cookie: `sid=<token>; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=7776000`.

## Tests

`cd react-todo/worker && npm test` → **2 files, 21 tests passed** (3 health + 18 auth), chạy 2 lần liên tiếp đều xanh, ~0.9s.

Phủ đúng 7 case của brief:
1. setup lần đầu 200 + đủ 4 thuộc tính cookie + meta `salt`/`pass_hash`/`setup_done` đúng định dạng.
2. setup lần hai → 410 `already_setup`.
3. setup sai token → 403 `bad_token`, `COUNT(*) FROM meta` vẫn 0.
4. passphrase `"123"` → 400 `weak`, meta vẫn rỗng.
5. login đúng → cookie dùng được cho `/api/me` 200; không cookie / cookie rác → 401 `unauthorized`.
6. sai 5 lần → lần 6 trả 429 kể cả passphrase đúng, không cấp cookie.
7. sửa 1 ký tự signature hoặc payload → false; `exp` quá khứ → false; sai key / rác / `a.b.c` → false.

Thêm: sai passphrase 401 `bad_pass`; login đúng xoá `login_fails` của IP; rate limit tách theo IP; logout `Max-Age=0`; `cookieHeader`/`readCookie`/`requireAuth`/`newSalt`.

`npx tsc --noEmit` sạch (0 lỗi). Test chạy qua `SELF.fetch` + `env.DB` đúng như yêu cầu.

## Concerns

1. **Logout không thu hồi token** (session stateless). Ai bắt được cookie vẫn dùng được tới 90 ngày. Nếu Task 7 cần "đăng xuất mọi thiết bị" thì phải thêm bảng session/`token_version` trong `meta`.
2. **`Secure` cookie không được browser lưu trên `http://localhost`** khi dev Task 4. Dev local sẽ phải dùng `https`/`wrangler dev --local-protocol https` hoặc nới `Secure` ở dev (chưa làm, vì brief yêu cầu đúng chuỗi cookie).
3. **Rate limit tin `cf-connecting-ip`**. Trên Cloudflare header này do edge đặt, nhưng nếu worker lộ endpoint không qua CF thì IP giả được. Nên coi đây là chống brute-force mềm, không phải ranh giới bảo mật.
4. **`login_fails` không được dọn định kỳ**; bản ghi cũ chỉ bị bỏ qua khi đếm. Với một người dùng thì không đáng kể, nhưng lâu dài nên thêm cleanup.
5. **Setup có khe race** giữa `isSetupDone` và batch ghi: hai request setup đồng thời có thể ghi đè salt/hash của nhau. Một người dùng + `SETUP_TOKEN` bí mật nên rủi ro thực tế gần 0; muốn tuyệt đối thì chuyển sang insert có điều kiện.
6. **PBKDF2 310k vòng** tốn ~50–100ms mỗi lần login trong workerd; chấp nhận được, nhưng nếu sau này thêm route auth-heavy thì nên cache session chứ không hash lại.

## Files

- `react-todo/worker/src/auth.ts`
- `react-todo/worker/src/index.ts`
- `react-todo/worker/test/auth.test.ts`
- `react-todo/worker/test/health.test.ts`
- `react-todo/worker/wrangler.toml`
