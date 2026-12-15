# Task: House CEO — cổng đọc RM (Task 6)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-02T23:20+07:00
write_scope=sokinl-house/sql/fn_house_brief.sql
write_scope=sokinl-house/server/rm-bridge.mjs
write_scope=sokinl-house/test/rm-bridge.test.mjs
qc=cd sokinl-house && node --test test/rm-bridge.test.mjs
-->

## Mục tiêu

Cho house đọc được số liệu tổng hợp từ RM mà không cần service role key: một file SQL dán một lần vào Supabase, và một module Node gọi hàm đó, cache 5 phút.

Đọc `docs/superpowers/specs/2026-11-02-house-ceo-that-design.md` mục 7.4.

## Input

- Schema thật: `~/Developer/vscode/nextjs-with-supabase/supabase/migrations/000_baseline.sql`, `001_web_lead.sql`, `002_catalog_products.sql`. Đọc để lấy đúng tên cột, không đoán.
- Supabase URL `https://pbjqrjbultohplkucgec.supabase.co`, publishable key đã công khai trong `vay-kimminso/index.html` (hằng `KEY`). Không chép key vào file mới; đọc từ env `HOUSE_RM_KEY`, mặc định dùng chuỗi rỗng và trả `null` nếu thiếu.

## Việc phải làm

1. **`sokinl-house/sql/fn_house_brief.sql`** (idempotent, chạy lại không lỗi):
   - `create table if not exists public.house_config (k text primary key, v text not null);`
   - `create or replace function public.fn_house_brief(p_token text) returns jsonb`, `security definer`, `set search_path = public, extensions`.
   - So `encode(extensions.digest(coalesce(p_token,''),'sha256'),'hex')` với `house_config` khoá `brief_token_sha256`; không khớp hoặc chưa có hash thì `return null`.
   - Trả jsonb đúng shape: `as_of`, `leads_new_7d`, `leads` (10 lead mới nhất từ `source='vay.kimminso.com'`, gồm `name`, `phone`, `note` cắt 200 ký tự, `created_at`), `customers_total`, `due_followup` (khách `stage='customer'`, không có `interactions` trong 21 ngày, tối đa 10, gồm `name`, `phone`, `days_since`), `insights_open` (`{"high":n,"medium":n}` theo `priority_score` ≥0.7 và 0.4–0.7, chỉ `status='open'`), `products_interest` (10 mã nhiều người quan tâm nhất từ `product_holdings` trạng thái `interested`).
   - Cuối file: `revoke all on function public.fn_house_brief(text) from public; grant execute on function public.fn_house_brief(text) to anon;`
   - Cuối file có một dòng comment hướng dẫn: sinh hash bằng `select encode(extensions.digest('<token>','sha256'),'hex');` rồi `insert into public.house_config(k,v) values('brief_token_sha256','<hash>') on conflict (k) do update set v=excluded.v;`

2. **`sokinl-house/server/rm-bridge.mjs`**:
   - `fetchRmBrief({url, key, token, fetchFn = fetch, timeoutMs = 15000}) -> Promise<object|null>`: POST `<url>/rest/v1/rpc/fn_house_brief`, header `apikey`, `Authorization: Bearer <key>`, `Content-Type: application/json`, body `{"p_token": token}`. Kết quả `null`, mảng rỗng, hoặc JSON không phải object → trả `null`. Timeout hoặc lỗi mạng → trả `null`, không throw.
   - `readRmSnapshot(dataDir) -> object|null`: đọc `data/company/rm-snapshot.json`, file hỏng hoặc không có → `null`.
   - `refreshCache({dataDir, url, key, token, fetchFn, now = Date.now()}) -> Promise<object|null>`: gọi `fetchRmBrief`; có dữ liệu thì ghi `{...brief, fetched_at: now}` và trả; `null` thì giữ nguyên file cũ và trả `null`.

3. **`sokinl-house/test/rm-bridge.test.mjs`**: ≥5 test, dùng `fetchFn` giả: trả object thì pass qua; trả `null` thì `null`; trả `[]` thì `null`; `fetchFn` throw thì `null`; `refreshCache` ghi file và `readRmSnapshot` đọc lại đúng; `refreshCache` với kết quả `null` không ghi đè file cũ.

## Acceptance (đo được)

- [ ] `cd sokinl-house && node --test test/rm-bridge.test.mjs` pass, ≥5 test
- [ ] `grep -c "security definer" sokinl-house/sql/fn_house_brief.sql` ≥ 1
- [ ] File SQL không chứa token thật, chỉ chứa hướng dẫn sinh hash
- [ ] Không gọi mạng thật trong test
- [ ] Không sửa file ngoài `write_scope`

## Ràng buộc

- ESM, Node 22, không thêm dependency.
- Không để lộ key trong log hay thông báo lỗi.
- Tiếng Việt đúng dấu.
