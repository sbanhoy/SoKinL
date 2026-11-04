# Thiết kế: App todo cá nhân, sync đa thiết bị

Ngày: 2026-11-02 · Trạng thái: chờ duyệt · Người dùng: một người (anh Long)

## 0. Điểm xuất phát: đã có app, không làm lại từ đầu

`react-todo/` (dựng 12:11–12:28 hôm nay) đã là một todo list chạy được: React 18 + TS + Vite,
không thư viện UI, `localStorage`, có thêm/xong/sửa/xoá/undo `⌘Z`, 3 filter, kéo-thả sắp xếp,
light/dark, và `scripts/verify_ui.py` (Playwright) chạy xanh + screenshot trong `screenshots/`.

Thiếu đúng ba thứ anh cần: **dữ liệu máy này không sang máy khác** (`localStorage`), **không có
hạn chót**, **không cài được lên điện thoại / không chạy offline chủ động**. Thiết kế này giữ
nguyên phần UI đó và thay tầng dữ liệu.

## 1. Ý định và lý do

Một todo list mở được trên Mac và trên điện thoại, dùng hằng ngày. Thêm task phải nhanh hơn mở
Notes, và task đã thêm phải không bao giờ biến mất — kể cả khi thêm lúc mất mạng, kể cả khi mở
hai máy cùng lúc. Không phải app demo: nó thay thói quen ghi việc hiện tại, nên độ tin cậy
quan trọng hơn tính năng.

## 2. Mục tiêu

- Thêm task trong ≤ 2 giây từ lúc mở app (input có sẵn, Enter là xong).
- Dùng offline hoàn toàn: máy bay, 2G vẫn thêm/sửa/xong được; có mạng thì tự đồng bộ.
- Mac + iPhone thấy cùng danh sách trong vài giây sau khi có mạng.
- Cài lên màn hình chính, mở full-screen như app (PWA).
- Không mất dữ liệu: thao tác là bản ghi append-only, xuất JSON được, D1 có Time Travel 30 ngày.

## 3. Không nằm trong phạm vi (v1)

Chia sẻ nhiều người · task lặp lại · subtask · tag · nhắc giờ/push notification · file đính kèm ·
app native · đa ngôn ngữ (chỉ tiếng Việt) · realtime websocket (polling khi tab mở) ·
kéo-thả sắp xếp trên điện thoại.

## 4. Anti-goals

- Mất hoặc nhân đôi task do sync.
- Phải có mạng mới dùng được.
- Thêm một task quá 2 tap.
- Muốn sửa dữ liệu phải mở terminal.
- Làm lại UI đang tốt thành bản kém hơn.

## 5. Ràng buộc

- Một người dùng, không tài khoản, không email.
- Hạ tầng có sẵn: domain `kimminso.com` đã trên Cloudflare, `wrangler` đã cài, Node 26, pnpm 11.
- 0đ/tháng: free tier Workers (100k req/ngày) + D1 (5GB, 5M row-read, 100k row-write/ngày).
- Thi công giao worker free (Gemini qua `.agents/bin/gem-task`); DSH viết spec, duyệt, verify bằng script.
- Giữ React 18 + Vite 6 + CSS thuần đang có; không thêm Tailwind, không nâng React.

## 6. Phương án đã cân nhắc

| # | Phương án | Đổi lại |
|---|-----------|---------|
| 1 | **Cloudflare Workers + D1**, SPA tĩnh cùng Worker | Tự viết auth 1 passphrase + sync engine (~nửa ngày công thêm) |
| 2 | Supabase (Postgres + Auth + REST) | Vẫn phải tự viết offline queue; thêm vendor, thêm bộ key, phụ thuộc chính sách free tier |
| 3 | Firebase Firestore | Offline tốt nhất bẩm sinh, nhưng lock-in và security rules dễ sai thành lộ dữ liệu |

**Đã chọn (1)**. Solo thì auth chỉ là một passphrase chứ không phải hệ thống tài khoản; hạ tầng
và domain đã có nên không thêm nhà cung cấp nào. Offline làm giống nhau ở cả ba, nên tiêu chí
chọn là "ít bên thứ ba phải tin", không phải "ít code nhất".

## 7. Kiến trúc

```
┌─────────────── Điện thoại / Mac (PWA) ───────────────┐
│ react-todo: React 18 + TS + Vite (UI giữ nguyên)      │
│   UI ── đọc/ghi ──► Dexie (IndexedDB) = nguồn sự thật │
│                      └─► outbox: op[] (chưa đẩy)      │
│   SyncEngine: flush outbox ⇄ pull events (cursor)     │
│   Service worker: cache app shell, offline boot       │
└──────────────────────┬───────────────────────────────┘
                       │ HTTPS, cookie sid
┌──────────────────────▼───────────────────────────────┐
│ Cloudflare Worker (một Worker, có static assets)      │
│   /api/login /api/logout /api/sync /api/health        │
│   auth: PBKDF2 + cookie HMAC 90 ngày                  │
│   sync: op dedupe theo op_id → áp dụng → events       │
├──────────────────────────────────────────────────────┤
│ D1 (SQLite): tasks · events · ops_seen · login_fails  │
└──────────────────────────────────────────────────────┘
```

### 7.1 Mô hình dữ liệu (D1)

```sql
tasks(
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  note TEXT DEFAULT '',
  due_date TEXT,                -- 'YYYY-MM-DD', null = không hạn
  priority INTEGER DEFAULT 0,   -- 0 thường, 1 cao
  done INTEGER DEFAULT 0,
  done_at INTEGER,
  deleted INTEGER DEFAULT 0,    -- tombstone
  created_at INTEGER NOT NULL,  -- ms
  updated_at INTEGER NOT NULL,  -- ms, GIỜ SERVER lúc áp op (không tin đồng hồ client)
  updated_by TEXT NOT NULL,     -- device_id, tiebreak khi trùng ms
  seq INTEGER NOT NULL          -- thứ tự áp dụng trên server
)
events(id INTEGER PRIMARY KEY AUTOINCREMENT, task_id TEXT, patch TEXT, at INTEGER, op_id TEXT)  -- feed cho pull
ops_seen(op_id TEXT PRIMARY KEY, at INTEGER)    -- chống áp dụng trùng
login_fails(ip TEXT, at INTEGER)                -- chặn dò passphrase
meta(k TEXT PRIMARY KEY, v TEXT)                -- pass hash, salt, setup_done
```

`events.id` là cursor monotonic miễn phí, không phụ thuộc đồng hồ client.

### 7.2 Giao thức sync

- **Server là nguồn sự thật, Dexie chỉ là cache.** Mất IndexedDB (iOS hay dọn site chưa cài lên
  màn hình chính) chỉ mất cache, không mất task: mở lại app là pull toàn bộ. Thứ duy nhất không
  tái tạo được là outbox chưa đẩy — nên outbox đẩy ngay (debounce 300ms), không chờ 30s, và được
  giữ trong một store riêng nhỏ gọn.
- **Push + pull chung một request**: `POST /api/sync {cursor, ops:[{op_id, task_id, patch, ts, device_id}]}`
  → `{cursor, events:[{id, task_id, patch, at}], reset?: true}`.
- Server bỏ op đã có trong `ops_seen`, áp theo luật LWW trên **giờ server**: mọi op nhận `at = số thứ tự
  tăng dần do server cấp`, nên thiết bị có đồng hồ chậm vẫn thắng/thua đúng thứ tự thực tế đến, và hai
  op không bao giờ trùng `at` (không cần tiebreak theo `device_id`; `device_id` chỉ để debug). `ts` của
  client chỉ dùng cho hiển thị cục bộ trước khi có ack.
- Ghi `tasks` + `events` trong cùng một `batch` (nguyên tử), trả cursor mới.
- Client áp `events` vào Dexie **rồi mới** ghi cursor — ghi cursor trước là mất event.
- **Rebase sau ack**: client sửa optimistic nên tạm đóng dấu `fieldTs` bằng `Date.now()` (miền mili giây),
  trong khi server cấp `at` là số đếm nhỏ. Event mang `op_id`, nên khi client nhận lại event của chính mình,
  nó xoá dấu của đúng các field đó rồi áp lại với `at` của server. Không có bước này, sau lần sửa local
  đầu tiên mọi event từ thiết bị khác sẽ bị coi là "cũ" và không bao giờ ghi đè được.
- **Idempotent**: mọi op có `op_id` (uuid). Retry sau timeout không tạo bản ghi thứ hai.
- **Xoá** luôn là tombstone, giữ 180 ngày (có view "Đã xoá" để khôi phục trong app).
- **Cursor quá cũ**: `events` chỉ giữ 20.000 dòng gần nhất. Nếu `cursor` của client < `min(events.id)`,
  server trả `reset: true` → client xoá cache và pull lại toàn bộ. Không im lặng bỏ sót.
- **Khi nào đẩy**: ngay sau mỗi thay đổi (debounce 300ms), `online`, `visibilitychange → visible`,
  và mỗi 15s khi tab đang hiện. Không poll khi ẩn.
- **Xung đột**: patch theo field, nên tick "xong" trên điện và đổi tiêu đề trên Mac không đè nhau.

### 7.3 Auth (một người)

- Setup: `POST /api/setup` chỉ chạy khi `meta.setup_done` chưa có, đòi `SETUP_TOKEN` (secret riêng).
  Sau đó trả 410.
- Lưu `pbkdf2(passphrase, salt, 310k vòng, sha256)` trong `meta`; so sánh constant-time.
- Đăng nhập đúng → cookie `sid` = `base64url(json{exp}).hmac_sha256(secret)`,
  `HttpOnly; Secure; SameSite=Lax; Max-Age=90d`. Sai 5 lần/15 phút/IP → 429.
- Mọi route `/api/*` trừ `login`/`setup`/`health` đòi cookie hợp lệ.

### 7.4 Giao diện (trên nền UI hiện có)

- Giữ nguyên: bảng màu, typography, checkbox vẽ tay, filter, toast undo, `⌘Z`, dark mode.
- Thêm vào task: **hạn chót** (chip ngày ngay dưới ô nhập, mặc định "không hạn"), **note** (mở rộng row),
  **priority** (một nút gắn cờ).
- Filter đổi thành: **Hôm nay** (hạn ≤ hôm nay hoặc không hạn, chưa xong) · **Sắp tới** · **Tất cả** · **Đã xong**.
- **Đã xoá** (trash): view phụ liệt kê tombstone 180 ngày, mỗi dòng có "Khôi phục". Vì anti-goal là
  "muốn sửa dữ liệu không phải mở terminal", xoá nhầm phải cứu được ngay trong app.
- Row hiện hạn `dd/MM`; quá hạn tô đỏ nhạt (không dùng đỏ tươi, tránh báo động giả).
- Offline: một chip nhỏ "offline · N thay đổi chờ" ở header, không chặn thao tác.
- Điện thoại: chạm ≥ 44px, safe-area inset, không phụ thuộc hover, input ≥ 16px để không zoom.
- **Undo phải đổi cách làm**: hiện tại undo = khôi phục cả mảng snapshot, không replay được qua sync.
  Chuyển sang **inverse op** (xoá → op "restore" cùng id; clear completed → nhiều op restore);
  `⌘Z` chỉ hoàn tác được một bước gần nhất, giữ đúng hành vi đang có.
- UI tiếng Việt, giờ Asia/Saigon, ngày `dd/MM`. Chuỗi tiếng Anh hiện có trong app sẽ dịch.

## 8. Thành phần kỹ thuật

- `react-todo/src` — giữ; thay `lib/storage.ts` bằng `lib/db.ts` (Dexie) + `lib/sync.ts` (engine thuần).
- `react-todo/worker/` — Worker TS, `wrangler.toml` với `assets` (SPA fallback) + binding `DB`.
- `react-todo/shared/` — kiểu task + hàm merge LWW dùng chung web/worker (một nguồn sự thật).
- Thêm: `dexie`, `vite-plugin-pwa`. Không thêm state library (React state hiện tại đủ), không TanStack Query.
- Test: Vitest cho merge/queue/undo-inverse; `@cloudflare/vitest-pool-workers` cho Worker + D1 thật;
  mở rộng `scripts/verify_ui.py` thêm kịch bản offline → online.

## 9. Nghiệm thu

1. `pnpm test` xanh: LWW đúng thứ tự, op trùng không áp hai lần, tombstone lan truyền, clamp lệch giờ, undo-inverse.
2. `scripts/verify_ui.py`: toàn bộ luồng cũ vẫn xanh (không regression) + thêm: tạo 3 task khi offline → reload vẫn còn → bật mạng → D1 có đủ 3.
3. Máy thật: iPhone cài PWA, bật airplane mode thêm task, tắt airplane → Mac thấy task trong < 15s
   (đẩy ngay khi có mạng + poll 15s khi tab hiện; không hứa 10s).
4. Sai passphrase 5 lần → 429; cookie hết hạn → 401 → về màn đăng nhập.
5. Lighthouse: installable, first paint offline < 1s trên Mac.
6. `wrangler d1 export` ra SQL chạy được; nút "Xuất JSON" tải toàn bộ task.
7. Xoá task → vào "Đã xoá" → Khôi phục → task về đúng chỗ, và máy kia cũng thấy khôi phục.
8. Xoá cache IndexedDB (DevTools) → mở lại app → toàn bộ task vẫn có (server là nguồn sự thật).
9. Giả lập cursor cũ (xoá `events` cũ trong D1) → server trả `reset`, app tự pull lại đủ, không lỗi.

## 10. Rủi ro

| Rủi ro | Giảm thiểu |
|---|---|
| Mất task do merge sai | Merge là module thuần, test trước khi nối UI; op append-only; Time Travel 30 ngày |
| Vượt free tier | Polling chỉ khi tab hiện; 2 thiết bị ≈ 6k req/ngày |
| Quên passphrase | Cookie 90 ngày + quy trình reset bằng `wrangler d1 execute` ghi trong README |
| Worker chết | App shell trong service worker; dữ liệu vẫn đọc offline |
| Deploy cần đăng nhập Cloudflare | `wrangler login` anh chạy một lần, em không giữ credential |
| Regression UI | `verify_ui.py` chạy trước/sau mỗi task |

## 11. Để builder tự quyết

- Tên app + icon (mặc định: "Việc", icon chữ V trên nền tối).
- Hostname (mặc định: `viec.kimminso.com`, subdomain mới, không đụng `dsh.` hay `studio.`).
- Chi tiết màu/typography khi thêm hàng hạn chót/note (giữ token hiện có).
- Có `sort_key` cho kéo-thả (v1: không, sắp theo hạn → ưu tiên → tạo).
- Tách file, tên hook, cấu trúc `worker/` chi tiết.
- Toast hay banner cho lỗi sync — miễn không chặn thao tác.

## 12. Cách thi công

1. Task worker Gemini (mỗi task ≤ 1 file scope rõ, acceptance đo được):
   (a) `shared/` merge LWW + test · (b) `worker/` API + D1 + test · (c) Dexie + sync engine + test ·
   (d) UI: hạn chót, note, filter mới, undo-inverse · (e) PWA + polish di động · (f) deploy.
2. Sau mỗi task: DSH chạy `pnpm test` (hoặc `python3 scripts/verify_ui.py`) + 1 lệnh curl/D1, không đọc log dài.
3. Deploy: anh chạy `wrangler login` nếu chưa, rồi `pnpm deploy`.
