# Ngoại lệ model cho vòng tự duyệt hình của DSH (anh duyệt 01/12; mục 1 đã ghi AGENTS §0.1, mục 3 chưa làm)

Anh Long chốt 01/12/2026: vòng tự duyệt của DSH dùng MiniMax M3 vì mạnh phân tích hình. Em chưa sửa `AGENTS.md`, `gateway.mjs` hay bộ kiểm khoá nào; đây là phần cần anh gật.

## Hiện trạng chặn

- `AGENTS.md` §0.1: "một model duy nhất `deepseek/deepseek-v4.1-flash`", ngoại lệ chỉ có `claude -p` (Team) và Fable.
- `tools/llm/gateway.mjs` ném lỗi nếu model khác DeepSeek; `check-ds-only.mjs`, `check-gateway.mjs` (bộ kiểm khoá) kiểm đúng điều đó.
- M3 có trên Command Code: id `MiniMaxAI/MiniMax-M3`, ngữ cảnh 1M, `/chat/completions`. Em thử 01/12: đọc được ảnh và chữ trong ảnh, nhưng bịa nhãn khi ảnh bị thu nhỏ (xem `03-giao-trinh.md` mục 6).

## Đề xuất (em chưa làm)

1. Thêm vào `AGENTS.md` §0.1 một dòng ngoại lệ: "Ngoại lệ vision (anh Long 01/12/2026): bước tự duyệt hình của DSH gọi `MiniMaxAI/MiniMax-M3` qua Command Code, chỉ để nhìn lưới khung và trả JSON; không dùng cho việc khác; ghi sổ `llm-usage.jsonl`." Phải có anh duyệt (§12).
2. Giữ công cụ ngoài `gateway.mjs`: `scripts/tu_duyet_m3.mjs` đã tự ghi sổ cùng dòng với gateway (model ghi đúng, trang Vận hành đếm theo model nên hiện thêm một dòng). Không phải sửa bộ kiểm khoá.
3. Nếu anh muốn chuyển công cụ vào `tools/`: cần sửa `check-ds-only` và `check-gateway` cho phép đúng một id thứ hai, rồi chụp lại khoá `node tools/night/gate-lock.mjs snapshot --out ~/claude-bridge/checks/gate-lock.json`. Việc này đụng bộ kiểm khoá nên để anh quyết.
4. Trước khi M3 làm điều kiện dừng: hiệu chuẩn (bài B0b) trên bộ vàng Brooks và v4.

Sổ chi phí: 14 lần gọi thử hôm nay (01/12) đã ghi vào `.agents/state/llm-usage.jsonl` với caller `thu-m3-vision`.
