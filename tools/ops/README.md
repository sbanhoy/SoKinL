# tools/ops — trang Vận hành (chỉ đọc)

Nhìn nhanh studio đang làm gì mà không mở log: job, câu người dùng gõ, kit, duyệt AI,
chọn kit bằng LLM hay bộ từ khoá, lỗi, hàng đợi, ổ trống.

## Chạy tay

```bash
node tools/ops/ops-server.mjs        # http://127.0.0.1:4320 và http://100.108.187.23:4320
node tools/ops/brief.mjs --days 1    # bản tin ≤ 12 dòng, chỉ in ra
```

Chỉ nghe `127.0.0.1` + `100.108.187.23` (không bao giờ `0.0.0.0`/`::`), không thêm vào
Cloudflare tunnel. Không tạo LaunchAgent ở đây; muốn chạy nền là việc của anh Long/Claude.

## Biến môi trường

`OPS_PORT` (4320) · `OPS_BIND` (`127.0.0.1,100.108.187.23`) · `OPS_DATA_ROOT` (gốc workspace)
· `STUDIO_BASE` (`http://127.0.0.1:4317`, chỉ gọi `/api/queue`).

## Dữ liệu

Đọc `.studio/jobs/*.json|log`, `.studio/route-log.jsonl`, `.agents/state/llm-usage.jsonl`.
Trang tự làm mới 30 giây, chọn cửa sổ 1/7 ngày, đọc được ở 390 px.
Mã trong thư mục này không ghi file, không gọi LLM. Chạy kiểm:

```bash
node --test tools/ops/ && node tools/studio-ci/checks/check-ops.mjs
```
