# BÁO CÁO PRO-02: gỡ footage.ps1 trên PC (08/12/2026), DỪNG theo điều kiện phiếu

- Pro (`get_usage` → `plan: Pro`) chạy lệnh trên Mac, **không thấy `E:\AI\Claude\`**.
- Đã thử: `ssh Long@100.80.219.58` (admin-pc, Tailscale) → `port 22: Operation timed out`; `nc -z` cổng 22 → đóng; `ping` → thông (10.7 ms). PC bật nhưng không nhận SSH.
- Mục 1 (xoá `tools\footage.ps1`, `tools\footage-intake.ps1`): **chưa làm**, không xoá gì.
- Mục 2 (tìm `work\*footage*`, `jobs\*f1*`): **chưa làm**.
- Mục 3 (`Test-Path`): **chưa chạy**.
- Không động vào `ANH LONG\`, `hop-viec\` hay file nào khác.

## Để làm được phiếu này, cần một trong hai
1. Mở phiên Pro chạy lệnh trên PC (PowerShell thấy ổ E:), rồi giao lại phiếu.
2. Bật OpenSSH Server trên PC, cho Mac gọi sang (việc R3b vì đổi dịch vụ mạng, anh duyệt).
