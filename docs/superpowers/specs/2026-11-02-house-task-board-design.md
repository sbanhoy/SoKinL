# Thiết kế: Bảng giao việc thật trong HOUSE

Ngày: 2026-11-02 · Trạng thái: chờ duyệt · Người dùng: anh Long + nhân sự (sẽ sắp xếp lại)

## 0. Bối cảnh

`house.kimminso.com` là Node server thuần (không framework) chạy trên Mac mini qua launchd
`com.sokinl.house`, sau Cloudflare Tunnel và Cloudflare Access, giao diện React/Vite build vào `dist/`,
dữ liệu là JSONL trong `data/`, có sẵn chat CEO AI, Telegram bot, health check.

"Bảng điều phối tác vụ" hiện tại **không phải dữ liệu**: `getWorkflowBoard()` suy ra trạng thái từ file
`.agents/tasks`, `.agents/queue`, `.agents/runs`. Không có người nhận, không có hạn, không sửa được từ UI.
`react-todo/` (dựng hôm nay) đã có UI việc, hạn chót, undo, nhưng là app riêng, sync qua Worker + D1.

**Quyết định phạm vi (2026-11-02, anh Long):** không deploy `viec.kimminso.com`. Mọi thứ vào house.
`react-todo/` giữ lại như **nguồn component và lib** (dates, undo, DueChip, TaskDetails, token), không
phải một site. Worker + D1 của nó không dùng nữa. Việc cá nhân vẫn làm được: đó là task không có người
nhận hoặc gán cho chính chủ máy.

## 1. Ý định

Một nơi **giao việc thật** nằm trong house: mỗi việc có người nhận, hạn, trạng thái, người kiểm, và
lịch sử ai đổi gì. Vì nhân sự sẽ sắp xếp lại, "người nhận" là dữ liệu chứ không hard-code tên vào code.

## 2. Mục tiêu

- Tạo việc trong ≤ 3 giây, từ điện thoại, ngay trong house.
- Giao được cho một người, chỉ định một người kiểm, trạng thái: `todo → doing → review → done`, kèm `blocked`.
- Mở app thấy ngay "việc của tôi" và "việc tôi phải kiểm".
- Quá hạn hiện rõ; việc bị chặn hiện rõ lý do.
- Mọi thay đổi có một dòng lịch sử: ai, lúc nào, đổi gì.
- Không thêm mật khẩu thứ hai: dùng Cloudflare Access đang có.

## 3. Không làm (v1)

Chat trong task · chấm công/giờ làm · lương · app native · nhiều công ty · đính kèm file lớn ·
offline ghi (chỉ đọc được khi mất mạng, nếu làm) · thông báo Telegram (phase 2).

## 4. Anti-goals

- Hai người sửa cùng lúc làm mất field.
- Muốn sửa dữ liệu phải mở terminal.
- Việc nằm trong house mà không biết ai đang giữ.
- Thêm một hệ đăng nhập song song với Access.

## 5. Ràng buộc

- Node 26 trên máy, `node:sqlite` chạy được không cần cờ (đã thử).
- House là server thuần: route viết tay trong `server/index.mjs`, thêm module trong `server/`.
- Không thêm dependency mới (không ORM, không Express, không thư viện UI).
- Dữ liệu phải sống qua `launchctl kickstart` (server restart bất cứ lúc nào).
- UI phải dùng được trên điện thoại: chạm ≥ 44px, input ≥ 16px, safe-area.

## 6. Phương án

| # | Cách | Đổi lại |
|---|---|---|
| **A** | Board thật nằm trong house: SQLite trên server house, API `/api/tasks`, UI trong house | Bỏ Worker/D1/outbox; mất offline ghi |
| B | Nhúng app todo hiện tại (Worker + D1) vào house bằng iframe | Hai auth, hai deploy, đọc chéo origin bằng token |
| C | Tách task service dùng chung (Worker + D1), house là client | 2-3 ngày công, overkill cho một người + vài nhân sự |

**Đã chọn A.** Giao việc thật luôn cần server làm nguồn sự thật, nên offline-first chỉ còn giá trị ở mức
đọc. House đã 24/7 sau tunnel, một origin, một auth. Đổi lại: phần lớn Task 1-6 của `react-todo`
(Worker, D1, outbox, transport) thành code không dùng; giữ lại `shared/merge.ts` (luật LWW theo field),
`dates.ts`, `undo.ts` và các component UI để tái dùng.

## 7. Kiến trúc

```
house.kimminso.com  ── Cloudflare Access ──┐
                                          ▼
                        Node server (launchd, :7787)
                        ├── static dist/ (React Vite)
                        ├── /api/tasks   GET/POST/PATCH   (server/tasks.mjs)
                        ├── /api/people  GET
                        └── SQLite  data/house.db  (node:sqlite)
                                          ▲
                        Telegram bot (phase 2: báo khi được giao)
```

### 7.1 Dữ liệu

```sql
CREATE TABLE people (
  id TEXT PRIMARY KEY,          -- 'ai:head-p1' cho persona, email cho người thật
  name TEXT NOT NULL,
  kind TEXT NOT NULL,           -- 'ai' | 'human'
  dept TEXT,                    -- P1..P4, lấy từ roster.v3.json
  active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  assignee TEXT,                -- people.id, null = chưa giao
  reviewer TEXT,                -- people.id, null = chưa có người kiểm
  status TEXT NOT NULL DEFAULT 'todo',   -- todo|doing|review|done|blocked
  priority INTEGER NOT NULL DEFAULT 0,
  due_date TEXT,                -- 'YYYY-MM-DD'
  blocked_reason TEXT,
  created_by TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  updated_by TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,     -- chống ghi đè khi hai người sửa
  deleted INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE task_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id TEXT NOT NULL,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,         -- created|updated|status|assigned|deleted|restored
  field TEXT,                   -- field bị đổi (null với created)
  from_value TEXT,
  to_value TEXT,
  at INTEGER NOT NULL
);
```

### 7.2 Quy ước cập nhật

- `PATCH /api/tasks/:id` body `{ version, patch }`. Nếu `version` khác bản trong DB → 409 kèm dữ liệu hiện tại;
  UI hiện "Việc này vừa bị người khác sửa" và cho xem diff, không tự ghi đè.
- Mỗi field đổi ghi một dòng `task_events`; update và ghi event trong **một** transaction
  (`db.exec("BEGIN")` … `COMMIT`, node:sqlite đồng bộ).
- Xoá là tombstone `deleted = 1`, có khôi phục.
- Danh sách mặc định: chưa xong, sắp theo hạn tăng dần rồi ưu tiên.

### 7.3 Danh tính và hai loại người nhận

`roster.v3.json` chỉ chứa **persona AI** (Mai Anh, Thu Hà, `head-p1`…), không có email. Người thật chỉ có
một: chủ máy. Nên `people` có cột `kind`:

- `kind = 'ai'`: seed từ `roster.v3.json` (`id = 'ai:<persona-id>'`). Không đăng nhập được, nhưng là
  người nhận hợp lệ, vì phần lớn việc trong house là việc giao cho phòng AI.
- `kind = 'human'`: tạo từ email Cloudflare Access (`id = email`) hoặc thêm tay trong UI.

Quyết định: **nhận cả hai loại**, vì "nhân sự sẽ sắp xếp lại" nghĩa là danh sách này sẽ đổi, không được
khoá cứng vào một loại.

- Qua Access: server đọc header `Cf-Access-Authenticated-User-Email`, upsert `people` với `kind='human'`.
- Không qua Access (gọi `127.0.0.1:7787` hoặc LAN): dùng session house + chọn tên trong `people`,
  actor ghi `local:<tên>`.
- Nếu header không xuất hiện, fallback như trên và ghi trong README. `actor` luôn được lưu, không để trống.
- `actor` (người thao tác) và `assignee` (người nhận việc) là hai thứ khác nhau: giao việc cho persona AI
  không có nghĩa persona đó đã bấm gì.

### 7.6 Phân quyền tối thiểu (v1)

- Ai đã đăng nhập cũng tạo việc, giao việc, gán người kiểm.
- Đổi trạng thái: người nhận, người kiểm, người tạo, hoặc chủ máy.
- Sửa nội dung (tiêu đề, note, hạn): người tạo, người nhận, hoặc chủ máy.
- Xoá/khôi phục: người tạo hoặc chủ máy. Người nhận không tự xoá việc được giao cho mình.
- Không cho người nhận tự làm người kiểm của chính việc đó; UI chặn và API trả 400.
- Mọi từ chối trả 403 kèm lý do tiếng Việt hiển thị được.

### 7.4 Giao diện

- Trang mới `/viec` trong house, thêm tab vào thanh điều hướng hiện có.
- Hai chế độ xem: **Bảng** (4 cột theo trạng thái, kéo để đổi trạng thái) và **Danh sách** (mặc định trên điện thoại).
- Bộ lọc một hàng: `Của tôi` (việc gán cho tôi), `Tôi kiểm`, `Tôi giao`, `Theo phòng`, `Tất cả`, `Quá hạn`.
- Tab cũ "Bảng điều phối" giữ nguyên, đổi nhãn thành `Job AI` và chỉ đọc. Hai bảng không trộn dữ liệu;
  `.agents/tasks` không migrate sang SQLite (chúng là job của worker, không phải việc của người).
- Tạo nhanh: một ô ở đầu, `Enter` tạo, chip gán người + hạn ngay dưới.
- Chi tiết việc mở dạng sheet: note, người nhận, người kiểm, hạn, lý do chặn, lịch sử.
- Tái dùng: `react-todo/src/lib/dates.ts`, `DueChip`, `TaskDetails`, token màu của house.

### 7.5 Cập nhật cho người khác

- v1: poll `GET /api/tasks` mỗi 15s khi tab hiện, và ngay khi `focus`.
- Không dựng websocket. Nếu house đã có `/api/stream` SSE thì gắn thêm sự kiện `tasks` ở phase 2.

## 8. Nghiệm thu

1. Tạo việc trên điện thoại, Mac mở `/viec` thấy trong < 15s, không cần reload.
2. Hai tab sửa cùng việc: tab sau nhận 409, hiện "vừa bị người khác sửa", không mất field của tab trước.
3. Đổi trạng thái `doing → review → done` ghi đúng 3 dòng lịch sử với actor đúng.
4. `launchctl kickstart -k gui/$(id -u)/com.sokinl.house` xong việc vẫn còn, không mất.
5. Xoá việc → thùng rác → khôi phục được.
6. Không có header Access vẫn dùng được, actor = `local:<tên>`, không lỗi.
7. Điện thoại: chạm 44px, không zoom khi focus ô nhập, không tràn ngang.
8. `verify_ui.py` cũ của house (nếu có) vẫn xanh.

## 9. Rủi ro

| Rủi ro | Giảm thiểu |
|---|---|
| Access không gửi header email → mọi người thành "local" | Kiểm bằng `curl` qua tunnel trước khi build UI; fallback chọn tên; ghi cách bật trong README |
| Ghi đè giữa hai người | `version` + 409 + hiện diff, không tự merge im lặng |
| node:sqlite đổi API giữa các bản Node | Bọc trong `server/tasks-db.mjs`, một chỗ duy nhất, có test gọi thẳng module |
| Server chết giữa lúc ghi | transaction + WAL; dữ liệu nằm trong `data/` đã có backup theo lịch house |
| Mất việc khi restart | ghi ngay khi bấm, không giữ trong RAM |

## 10. Để builder tự quyết

- Tên route (`/viec` hay `/tasks`), icon, vị trí tab.
- Có kéo-thả trên bảng không, hay chỉ đổi trạng thái bằng menu (v1: menu trên điện thoại, kéo trên Mac).
- Cách hiển thị lịch sử (drawer hay trang riêng).
- Có đồng bộ `people` từ `roster.v3.json` lúc khởi động hay không (đề xuất: upsert, không xoá người đã có).

## 11. Cách thi công

1. `server/tasks-db.mjs` + migration tạo bảng + test bằng node:test (không cần dependency).
2. `server/tasks-api.mjs` + route trong `server/index.mjs` + test API (create/update/409/delete/restore/403).
3. `people`: seed persona từ roster, upsert human từ Access header, CRUD tối thiểu trong UI
   (thêm người, đổi tên, cho nghỉ), test fallback local.
4. UI `/viec`: danh sách, tạo nhanh, sheet chi tiết, filter, kéo đổi trạng thái trên Mac; tái dùng component của `react-todo`.
5. Polish mobile + build + restart launchd + kiểm trên điện thoại thật.

`react-todo/` giữ nguyên như một app độc lập (đã chạy, đã có test); không xoá, không deploy.
