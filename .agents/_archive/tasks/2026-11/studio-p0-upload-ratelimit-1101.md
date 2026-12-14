# Task: P0 — upload streaming + rate limit IP trong server.mjs

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=40
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-01T12:20+07:00
write_scope=sokinl-ai/app/server.mjs
qc=node --check sokinl-ai/app/server.mjs
qc=grep -c "createRateLimiter" sokinl-ai/app/server.mjs
qc=grep -c "rate_limited" sokinl-ai/app/server.mjs
qc=grep -c "\\.part" sokinl-ai/app/server.mjs
-->

## Mục tiêu
Chặn 3 rủi ro đã đo (`.agents/state/CAPACITY-2026-11-01.md`):
(a) nhận file đệm hết vào RAM (+31 MB cho 20 MB), (b) passcode chung + cookie reset được ⇒ 1 bot chiếm hàng đợi,
(c) request nặng không có hạn mức. **Chỉ sửa `server.mjs`**, không đụng `jobs.mjs`/`projects.mjs`.

## Đã có sẵn (dùng, không viết lại)
`app/rate-limit.mjs` export `createRateLimiter({windowMs,max,maxKeys,now})` → `{check(key,cost,limit)→{ok,retryAfterSec,remaining}, reset, size}`
và `clientIp(req)` (ưu tiên `cf-connecting-ip`, rồi `x-forwarded-for`, rồi socket).

## Việc phải làm
1. **Rate limit** (trong handler trước khi match route):
   - Bỏ qua: `GET` file tĩnh, `/health`, mọi `.../stream` (SSE), `/login`.
   - Hạn mức theo IP: chung `/api/*` **180/phút**; đường đắt `POST /api/quickstart`, `POST /api/projects`,
     `POST /api/projects/:id/run|auto-build` **20/phút** mỗi loại; `POST /api/projects/:id/raw/*` **60/phút**.
   - Env: `SOKINL_RL_MAX` (180), `SOKINL_RL_WINDOW_MS` (60000), `SOKINL_RL_HEAVY_MAX` (20).
   - Khi chặn: HTTP **429**, header `Retry-After: <giây>`, body `{"error":{"code":"rate_limited","message":"…","retryAfterSec":N}}`.
     Message tiếng Việt: "Bạn thao tác quá nhanh, chờ N giây rồi thử lại."
2. **Upload streaming** cho `POST /api/projects/([a-z0-9-]+)/raw/(.+)`:
   - Ghi thẳng xuống `assets/raw/.<tên>.part` bằng `createWriteStream`, đếm byte; quá trần → xoá file tạm, **413**
     `{"error":"File quá lớn: tối đa 50 MB (ảnh nên ≤ 5 MB)"}`; xong → `rename` sang tên thật (atomic).
   - Trần: `SOKINL_UPLOAD_MAX_MB` (mặc định **50**), đọc cả `content-length` để từ chối sớm.
   - Vẫn kiểm tên file như cũ (`writeRawFile` không dùng nữa cho route này nhưng giữ nguyên hàm).
   - Giữ nguyên response cũ `{ok:true, file:"assets/raw/<tên>", rawCount}`.
3. **Quickstart nhẹ lại**: `readJsonBody(req, 160MB)` → `SOKINL_QUICKSTART_MAX_MB` (mặc định **40**).
   413 kèm hướng dẫn: "Ảnh/video quá lớn cho một lần: gửi từng file qua mục ảnh, hoặc bớt file.".
   Sau khi parse, nếu tổng base64 đã giải mã > **120 MB** → 413 cùng thông báo.
4. **Không đổi** hành vi nào khác: route, shape JSON cũ, `Require-Auth`, SSE, `readBody` cho các route nhỏ.
5. Đăng ký limiter **một lần** ở module scope (không tạo mới mỗi request) để đếm đúng.

## Acceptance (đo được)
- [ ] 4 lệnh `qc=` pass (grep ≥ 1 mỗi mẫu).
- [ ] `node --check sokinl-ai/app/server.mjs` sạch.
- [ ] Tự chạy thử trên **port riêng** (KHÔNG đụng 4317, KHÔNG restart studio thật):
      `PORT=4396 SOKINL_WORKSPACE=/tmp/rl-ws node sokinl-ai/app/server.mjs` rồi
      `for i in $(seq 200); do curl -s -o /dev/null -w "%{http_code}\n" localhost:4396/api/projects; done | sort | uniq -c`
      → phải thấy một ít `429` và phần lớn `200`.
      Upload `dd if=/dev/zero of=/tmp/big bs=1m count=60` → POST vào `/raw/` phải trả **413**.
      Upload 5 MB → **201**, và không còn file `.part` trong `assets/raw/`.
- [ ] Báo cáo dán output 2 lệnh thử trên.

## Ràng buộc
- Không thêm dependency; không sửa file ngoài `write_scope`.
- Không chạy `launchctl`, không kill process 4317.
- Tiếng Việt trong message lỗi, code tiếng Anh.

## Báo cáo cần có
Tóm tắt; route/hàm đã sửa; output thử 429 + 413; rủi ro.
