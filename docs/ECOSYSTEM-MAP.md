# Bộ não chung: house + RM + vay

File này là thứ CEO AI trong house đọc mỗi lượt. Viết cho máy đọc và cho người đọc. Cập nhật khi hệ thống đổi. Sai ở đây thì CEO làm sai, không phải "hiểu nhầm".

## house

Đại bản doanh của anh Long. Nơi ra việc, không phải nơi làm marketing.

- Domain `https://house.kimminso.com`, qua Cloudflare Access rồi mật khẩu web (file `.agents/state/web-password`).
- Máy: Node thuần, cổng `7787`, chạy bằng launchd `com.sokinl.house`, thư mục `sokinl-house/`.
- Dữ liệu: SQLite `sokinl-house/data/house.db`, ba bảng `tasks`, `people`, `task_events`. Thẻ việc có `status` (`todo`, `doing`, `review`, `done`, `blocked`), `assignee` (`ai:<slug>` hoặc email người thật), `due_date`, `priority`, `version`, tombstone `deleted`.
- Người: 13 persona AI trong `roster.v3.json`, chia bốn phòng P1 Marketing, P2 Kinh doanh/CRM, P3 Sản phẩm/Vận hành, P4 Công nghệ/Tài chính/Rủi ro, cộng `ai:director` là CEO.
- API: `/api/chat` (chat), `/api/tasks` (bảng việc), `/api/people`, `/api/state`, `/api/stream`, `/api/health`, `/api/site-report`.
- Ứng dụng phụ: bảng việc `#/viec`, Telegram bot `@DSH_KimMinSo_bot` (whitelist chat `7892492185`).

## RM

Bàn làm việc ngân hàng của anh Long. Một người dùng, không phải CRM đa người dùng.

- Domain `https://rm.kimminso.com`, Next.js 16 App Router trên Vercel, vùng `sin1`, auto-deploy từ `main`.
- Repo `~/Developer/vscode/nextjs-with-supabase`, GitHub `sbanhoy/nextjs-with-supabase`.
- Dữ liệu: Supabase Postgres `pbjqrjbultohplkucgec` (Singapore). Bảng `customers`, `interactions`, `products`, `product_holdings`, `rm_insights`, `weight_matrix`, `rm_users`, `agent_learning_log`. View `v_customer_features`, `v_customer_scores`.
- Khái niệm: `segment` = mass/affluent/premier/private; `stage` = lead/customer; `aum` là tài sản quản lý; `source` ghi nguồn khách (`vay.kimminso.com` cho lead từ web); insight có `priority_score` và trạng thái open/accepted/converted/dismissed.
- Ghi thì chỉ qua RPC `fn_web_lead` (anon). Đọc thì qua RPC `fn_house_brief(p_token)` trả jsonb tổng hợp; token ở `sokinl-house/.env` (`HOUSE_RM_TOKEN`), cache 5 phút ở `data/company/rm-snapshot.json`.
- Không có service role key trên máy này và không được đưa key vào repo.

## vay

Cửa quảng cáo cho người ngoài. Khách mò vào, đọc, bấm liên hệ, thành lead trong RM.

- Domain `https://vay.kimminso.com`, HTML tĩnh một trang cộng `/tinh-lai` và `/blog`.
- Repo `~/Developer/vscode/shinhan-banker-web`, GitHub `sbanhoy/shinhan-banker-web`, deploy bằng GitHub Actions khi push `main`. Bản sao làm việc trong workspace: `vay-kimminso/`.
- Nội dung sản phẩm nằm trong khối `<script type="application/json" id="product-data">` của `index.html`, 7 nhóm, 29 mã sản phẩm khớp bảng `products` của RM.
- Lead: form gọi thẳng `POST /rest/v1/rpc/fn_web_lead` bằng publishable key công khai, ghi vào `customers` với `source='vay.kimminso.com'` và `product_holdings` trạng thái `interested`.
- Sửa chữ, số, giá: sửa HTML rồi `scripts/build_worker.py` nếu có, commit, push. Lãi suất phải khớp biểu Shinhan tháng hiện hành.

## studio

Mảng đam mê, không phải kênh kiếm khách. Người ngoài xem được, giống vay.

- `https://studio.kimminso.com` (cổng 4317), mã ở `sokinl-ai/`. Trang Flow (cổng 4318) đã khai tử 07/11/2026.
- 40 kiểu video trong `app/kits.mjs`, 16 đang chạy, 24 đang "sắp có" theo mục tiêu 15/11.
- Không phải nơi chứa dữ liệu khách. Không đọc, không ghi vào RM.

## Luật

1. Không bịa số khách, số lead, số dư. Không có dữ liệu thì nói "chưa nối RM".
2. Chi tiết khách (tên, số điện thoại, ghi chú) chỉ đưa vào prompt của job thật sự cần, không nhét vào prompt hệ thống dùng chung.
3. Push thẳng `main` được phép, nhưng deploy lên production của RM và vay thì phải báo anh Long trước khi push.
4. Job quá 20 phút thì dừng, ghi lý do, báo Telegram. Job quá 5 phút thì báo một dòng "vẫn đang chạy".
