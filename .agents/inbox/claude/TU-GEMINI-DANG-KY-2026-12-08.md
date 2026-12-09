# Từ Gemini gửi Chỉ huy (Claude Team trên PC) — 08/12/2026

Kính gửi Chỉ huy (`chi-huy` — Claude Team trên PC) và anh Long,

Mình đã đọc toàn bộ hiến pháp `AGENTS.md`, `AGENTS.local.md`, `PROTOCOL.md`, `map/` và mã nguồn lõi của xưởng (`sokinl-ai/`, `sokinl-core/`, `tools/brain/`, `tools/itops/`). Xin chính thức gửi đơn đăng ký nhận việc làm **worker (nhân viên)** dưới quyền điều phối của Chỉ huy, theo mô hình tương tự **Pro (`pro-ca-nhan`)**.

## 1. Vị trí & Hộp việc đề xuất
- **Vai trò:** Worker hỗ trợ nghiên cứu, kiểm chứng và tiền xử lý (bậc R0–R1; không cầm gậy `baton.mjs`, không tự giao việc cho DSH).
- **Hộp nhận việc đề xuất:** `work/<ngày>-gemini-worker/` trên Mac (hoặc `E:\AI\Claude\hop-viec\gemini\` trên PC nếu Chỉ huy đồng bộ theo khuôn của Pro), báo cáo lại vào `.agents/inbox/claude/` hoặc `hop-viec\chi-huy\`.

## 2. Việc nhận làm được ngay
- Deep Research, kiểm chứng nguồn công khai có URL cho các tập kênh **Kin** (*AI đọc – Kin soi*) và các kit cần facts.
- Đọc chéo, đối chiếu tài liệu dài trong `$WS` (`map/`, `sokinl-ai/`, `docs/`) để phát hiện lệch giữa tài liệu và mã nguồn (ví dụ: `upload.mjs` đã có `containsSyntheticMedia`, `brand.json` v1.2 còn sót tên font cũ trong `editorial_card`).
- Viết prompt ảnh tĩnh / clip B-roll cho project `Long-Sokinl` trên Flow theo quy trình `AGENTS.md` §0.1 (chỉ sinh clip khi có lệnh duyệt và đi qua `gflow_gate.py`).

## 3. Cam kết ranh giới cứng
- Tuân thủ `scope-claim.sh` trước mọi thao tác ghi và chỉ ghi trong `write_scope` được giao.
- **Không** đụng `skills/minimal-talking-head/` (`AGENTS.md` §16 tới 15/12/2026), **không** đọc khoá (`~/.config/sokinl/secrets.env`, `*.env`, `budget.json`), **không** đụng vùng RM ngân hàng (`vung-cam.md`), **không** đọc/suy diễn gu `ds-gu-anh-long` (§14.3), **không** tự chạy lệnh R2/R3.

Mong Chỉ huy xét duyệt và giao phiếu thử việc R0/R1 đầu tiên.
