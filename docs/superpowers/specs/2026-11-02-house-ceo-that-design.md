# Thiết kế: CEO thật trong HOUSE, liên thông house + RM + vay

Ngày: 2026-11-02 · Trạng thái: anh Long duyệt 22:50 (chọn B, cho PII vào prompt, cho push thẳng `main`) · Người dùng: anh Long (một người)

## 0. Bối cảnh và bằng chứng

Anh Long: "house kiểu như một cái công ty, giao việc cho CEO không khác gì chat vào DSH, nhưng chưa làm được."

Đo được hôm nay, không đoán:

| Phép thử | Kết quả |
|---|---|
| `node .agents/bin/dsh-chat --self-check` | PASS 3,7 giây |
| `POST /api/chat` trong house với một việc thật | chờ 122,6 giây, `provider: dsh_error`, câu trả lời "kết nối tới Giám đốc AI đang gặp gián đoạn" |
| `command-code -p -m gemma4:e4b-it-qat` (model trong plist) | `unknown model`, exit 1 |
| Việc cuối trong `data/tasks/` | 2026-10-30, kẹt `running`, `run_id` null |

Bốn nguyên nhân, đều nằm trong code:

1. Chế độ `dsh` trả `plan: null` nên thẻ "Giao việc" không bao giờ hiện; chat xong là hết, không có việc nào được tạo.
2. Bridge tự cắt ở 120 giây, house cắt ở 150 giây. Việc thật luôn vượt.
3. Mỗi phiên bắt đầu trắng: không biết house có phòng nào, vay nằm đâu, RM là gì, nên đốt hết thời gian để tự mò.
4. Workspace không có đường đọc RM, repo vay nằm ngoài (`~/Developer/vscode/shinhan-banker-web`), nên có thời gian cũng không làm được gì.

Ba hệ, vai khác nhau (anh Long chốt 22:18):

- **vay** và **studio**: mặt tiền cho người ngoài. vay là cửa quảng cáo, khách bấm liên hệ thì thành lead trong RM.
- **RM**: bàn làm việc ngân hàng. Khách, lead, insight, chốt.
- **house**: đại bản doanh. Nhìn toàn cảnh và ra việc. studio là một mảng trong đó.

## 1. Ý định

house phải là công ty thật: anh giao việc cho CEO, CEO hiểu cả ba hệ, giao lại cho phòng, việc chạy nền, xong thì báo. Chat không phải chỗ ngồi chờ.

## 2. Mục tiêu

- Giao một việc, nhận phản hồi trong ≤ 20 giây, kèm thẻ giao việc luôn hiện.
- Việc dài chạy nền, không chết ở giây 120; trạng thái hiện trên bảng việc.
- CEO trả lời được câu hỏi về khách/lead bằng số thật lấy từ RM.
- Xong việc thì báo Telegram kèm đường dẫn kết quả.
- CEO biết sửa nội dung vay ở đâu, nhưng đẩy lên production thì phải anh duyệt.

## 3. Không làm (v1)

Đăng nhập chung cho ba hệ · sửa giao diện RM · để AI tự nhắn khách · tự push/deploy vay · đa người dùng · hàng đợi phân tán nhiều máy.

## 4. Anti-goals

- Trả lời "hệ thống gián đoạn" khi anh vừa giao việc.
- Bịa số khách/lead khi không đọc được RM.
- Việc nằm trên bảng mà không ai chạy, hoặc chạy xong không ai biết.
- Một job treo im lặng quá 30 phút mà không ai được báo.

## 5. Ràng buộc

- house là Node thuần, không framework, chạy launchd `com.sokinl.house`, cổng 7787.
- Bảng việc dùng SQLite `data/house.db`, bảng `tasks` (đã có, có version, tombstone, lịch sử).
- RM là Next.js trên Vercel, Supabase ở Singapore. Repo `~/Developer/vscode/nextjs-with-supabase` (GitHub `sbanhoy/nextjs-with-supabase`), auto-deploy từ `main` khi push. Máy này không có Supabase CLI, không có `.env.local`, không có service key.
- vay là HTML tĩnh, repo `~/Developer/vscode/shinhan-banker-web` (GitHub `sbanhoy/shinhan-banker-web`), deploy bằng GitHub Actions khi push `main`.
- Máy này đã đăng nhập `gh` bằng tài khoản `sbanhoy`, push được cả hai repo. Anh Long cho phép push thẳng `main` (2026-11-02 22:50).
- Không tìm thấy service role key ở đâu trên máy, không có trong git history. Vì vậy đường đọc RM không dùng service key.
- vay là HTML tĩnh, deploy bằng GitHub Actions từ repo riêng.
- Tiền: DSH trả theo token. Mọi job phải có trần.

## 6. Cách làm: ba lựa chọn, anh Long chọn B

| | Cách | Đánh đổi |
|---|---|---|
| A | Vá tại chỗ: nạp context, nới timeout, thêm key đọc RM | Nhanh, nhưng chat vẫn đồng bộ, giao việc 8 phút là ngồi nhìn 8 phút |
| **B** | **Việc thành job nền**: chat chỉ ra lệnh, CEO trả lời ngay và tạo thẻ, việc chạy nền, xong báo | Cần thêm runner và trạng thái, nhưng đúng mô hình công ty |
| C | Bỏ chat, house thuần bảng việc | Rẻ nhất, mất chỗ để hỏi |

Chọn B, kèm phần context của A.

## 7. Thiết kế

### 7.1 Tách hai bộ não

**Người lập kế hoạch (planner)**, chạy trong request chat. Trần: DSH 20 giây, dự phòng command-code 15 giây, tổng xấu nhất 40 giây. Đường thường phải trả lời trong 20 giây.

- Prompt dựng sẵn, không cho tự khám phá: hiến pháp công ty + bản đồ ba hệ + ảnh chụp bảng việc + số liệu RM + 8 lượt chat gần nhất.
- Bắt buộc trả JSON `{reply, clarify, plan{title, dept, owner, goal, steps, effort, risk}}`.
- Chuỗi dự phòng: DSH headless (45s) → command-code free `reflection/beam:free` (30s) → luật cứng theo từ khoá.
- Dù cả ba fail, vẫn phải trả một plan tối thiểu và tạo thẻ. Không bao giờ trả "gián đoạn".

**Người thi hành (worker)**, chạy nền:

- Spawn `dsh headless --patch <config> --json -` trực tiếp, không qua `dsh-chat`, nên không có trần 120 giây.
- Nhận đúng thẻ việc: tiêu đề, mục tiêu, các bước, phạm vi ghi, cách tự kiểm.
- Ghi log ra `data/jobs/<task_id>/worker.log`, kết quả ra `RESULT.md`.

### 7.2 Bảng việc là nguồn sự thật, và `doing` là cò khởi động

Một việc = một dòng trong `tasks` + một thư mục job. Trạng thái dùng đúng bốn cột đang có cộng `blocked`:

`todo` (đã tạo, chờ chạy) → `doing` (worker đang chạy) → `review` (có RESULT.md, chờ anh duyệt) → `done`, và `blocked` kèm lý do.

**Luật quan trọng nhất:** chuyển một thẻ sang `doing` mà người nhận là AI (`ai:*`) thì worker phải khởi động trong ≤ 10 giây. Đây là chỗ hỏng đêm nay: 22:09 anh tạo "Sắp xếp lại nhân sự cho anh", 22:11 gán `ai:staff-p1-1`, 22:14 kéo sang `doing`, rồi không có gì chạy. Trạng thái hiện chỉ là nhãn.

Cùng một cò đó phục vụ cả hai đường: thẻ do planner tạo, và thẻ anh tự tạo tay trên bảng. Idempotent: một thẻ chỉ có một job, kéo qua kéo lại không sinh job thứ hai.

Mỗi lần đổi trạng thái ghi một dòng `task_events`. Đường dẫn log nằm trong `note`.

### 7.3 Bộ não chung: một file, ba hệ

`docs/ECOSYSTEM-MAP.md` ở gốc workspace, gồm:

- house: cổng, thư mục, bảng, API, ai là ai.
- RM: URL, bảng, khái niệm segment/stage/insight, cách đọc qua cổng tóm tắt.
- vay: repo, cấu trúc, chỗ sửa nội dung, cách deploy, ai duyệt.
- Luật: không bịa số, không gửi PII ra ngoài, không tự đẩy production.

File này được nạp vào cả planner và worker. Sửa một chỗ, cả hai biết.

### 7.4 Bàn tay vào RM

Không thêm route Vercel, không cần service key. Dùng một hàm Postgres `fn_house_brief(p_token text)` trả jsonb, `security definer`, mở cho `anon`, tự kiểm token bằng hash sha256 (pgcrypto có sẵn ở schema `extensions`).

Vì sao không dùng route: máy này không có service key và không có cách đặt biến môi trường Vercel từ xa. Một lần dán SQL vào Supabase SQL Editor là xong, không phải deploy lại gì.

Dữ liệu trả về:

```json
{"as_of":"2026-11-02T15:50:00Z",
 "leads_new_7d":3,
 "leads":[{"name":"...","phone":"...","note":"...","created_at":"..."}],
 "customers_total":128,
 "due_followup":[{"name":"...","phone":"...","days_since":21,"insight_score":0.71}],
 "insights_open":{"high":4,"medium":9},
 "products_interest":[{"code":"vay-the-chap","n":6}]}
```

- Token sinh ngẫu nhiên một lần, nằm ở `sokinl-house/.env` (gitignored) và trong bảng `public.house_config` dưới dạng hash.
- house gọi mỗi 5 phút, cache `data/company/rm-snapshot.json`, planner đọc cache. Không gọi Supabase từ trình duyệt.
- Anh Long đã đồng ý cho tên và số điện thoại khách đi vào prompt model cloud (2026-11-02 22:50). Vẫn không đưa PII vào prompt hệ thống dùng chung cho mọi lượt; chỉ đưa vào prompt của job khi job đó cần.
- Nếu hàm chưa được dán vào DB, house vẫn chạy, phần số liệu RM để trống, planner phải nói rõ "chưa nối RM", không được bịa số.

### 7.5 Bàn tay vào vay

Không cần hạ tầng mới: ghi rõ đường dẫn repo và luật trong bộ não chung.

- Worker được sửa file trong repo vay.
- Push và deploy là bước riêng, phải anh duyệt: worker dừng ở commit nháp và ghi rõ "chờ duyệt deploy" vào RESULT.md.

### 7.6 Trần chi phí

- **Một job chạy một lúc**, phần còn lại xếp hàng. Lý do: hai job cùng `cwd` có thể cùng sửa một repo, mà write scope trong prompt không chặn được. Một người dùng thì tuần tự là đủ.
- Mỗi job trần 20 phút, quá thì dừng, ghi lý do, báo Telegram. Job chạy quá 5 phút thì báo một dòng "vẫn đang chạy" để anh biết nó không chết.
- Tối đa 10 job/ngày; chạm trần thì planner trả lời "hết hạn mức hôm nay" thay vì tạo thẻ.
- Việc nặng dựng nội dung vẫn đẩy được sang worker Gemini free qua `gem-task`; DSH chỉ giữ vai điều phối và việc cần suy nghĩ.

### 7.7 Nhớ

- Kết quả job nằm ở `data/jobs/<task_id>/RESULT.md`, một dòng tóm tắt vào `note` của thẻ.
- Quyết định lớn ghi thêm một dòng vào `data/company/decisions.md`.
- Phiên chat giữ theo khoá người dùng như hiện tại, nhưng planner luôn nhận ảnh chụp bảng + số liệu mới, nên không phụ thuộc trí nhớ phiên.

## 8. Việc phải làm, theo thứ tự

| Mốc | Nội dung | File chính |
|---|---|---|
| M1 | Bộ não chung | `docs/ECOSYSTEM-MAP.md` |
| M2 | Planner nhanh, luôn ra plan, tạo thẻ | `server/chat.mjs`, `server/planner.mjs`, `server/company-context.mjs` |
| M3 | Runner nền, trạng thái, Telegram | `server/jobs.mjs`, `server/tasks-db.mjs`, `server/telegram.mjs`, `server/index.mjs` |
| M4 | Cổng đọc RM + cache | `sokinl-house/sql/fn_house_brief.sql`, `server/rm-bridge.mjs` |
| M5 | Bàn tay vay + luật duyệt deploy | `docs/ECOSYSTEM-MAP.md`, prompt worker |
| M6 | Sửa plist (bỏ `HOUSE_LOCAL_MODEL` chết), dọn việc kẹt 30/10 | `com.sokinl.house.plist`, `data/house.db` |

## 9. Nghiệm thu, đo được

1. Gán một thẻ cho `ai:staff-p1-1` rồi kéo sang `doing`: trong ≤ 10 giây có job chạy, thẻ hiện log, xong chuyển `review`. Kéo qua kéo lại không sinh job thứ hai.
2. Chat "hôm nay có lead mới nào" trả số thật từ RM trong ≤ 20 giây. Chưa nối RM thì phải nói rõ chưa nối, không bịa.
3. Chat "soạn 3 kịch bản gọi lại cho 3 lead mới nhất": trả lời ≤ 20 giây, có thẻ giao việc, thẻ nằm trên bảng đúng phòng P2, việc chạy nền, `RESULT.md` xuất hiện, Telegram báo, tổng ≤ 10 phút.
4. Rút điện job giữa đường: thẻ chuyển `blocked` kèm lý do, log còn nguyên.
5. Không job nào chết ở giây 120.
6. Tắt cả hai bộ não: vẫn phải tạo được thẻ, không trả "gián đoạn".

## 10. Rủi ro

| Rủi ro | Cách né |
|---|---|
| PII khách đi vào prompt LLM | Anh Long đã cho phép (2026-11-02). Vẫn giữ luật: planner chỉ nhận số đếm, chi tiết khách chỉ vào prompt của job cần nó |
| Job nền ngốn token | Trần 2 job, 30 phút, 10 job/ngày; log token mỗi job |
| Token của route RM bị lộ | Token chỉ nằm trong `.env` máy và Vercel; route chỉ trả tổng hợp, không trả toàn bộ bảng |
| Anh duyệt xong mà quên deploy vay | RESULT.md luôn ghi rõ "chờ duyệt deploy", Telegram nhắc |
| Sửa chat làm hỏng luồng Telegram đang chạy | Giữ nguyên `handleChatRequest` cho Telegram, chỉ đổi nhánh web trước; test Telegram sau |

## 11. Phần để người thi công tự quyết

Tên hàm, cách chia module trong `server/`, định dạng log, cách hiển thị trạng thái job trên bảng, nhịp heartbeat. Không đổi schema `tasks` nếu không cần.
