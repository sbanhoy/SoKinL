# FACTS — VPN & ẩn danh

Nguồn đọc ngày **2026-10-23**. Video chỉ dùng các claim dưới đây.

## Nguồn chính
1. **EFF — Surveillance Self-Defense, “Choosing the VPN That’s Right for You”** (last reviewed 28/07/2026): https://ssd.eff.org/module/choosing-vpn-thats-right-you
2. **Mozilla — “Do you need a VPN?”**: https://blog.mozilla.org/en/firefox/do-you-need-a-vpn/ (nguồn phụ, 2017)
3. **EFF — “Why Public Wi-Fi is a Lot Safer Than You Think”**: https://www.eff.org/deeplinks/2020/01/why-public-wi-fi-lot-safer-you-think
4. **EFF — “HTTPS Is Actually Everywhere”**: https://www.eff.org/deeplinks/2021/09/https-actually-everywhere

## Claims được dùng

| # | Claim | Nguồn | Ghi chú |
|---|---|---|---|
| 1 | VPN định tuyến traffic qua server VPN; che IP gốc khỏi website và mạng local | EFF SSD | mô tả cơ chế |
| 2 | **Nhà cung cấp VPN thấy toàn bộ traffic** đi qua nó; không có nghĩa “không ai thấy” | EFF SSD: “while a VPN hides your browsing data from the ISP, it's all visible to the VPN provider” | claim trung tâm |
| 3 | VPN **không làm bạn ẩn danh hoàn toàn**; cookie, GPS, tracking pixel, fingerprint vẫn theo dõi | EFF SSD: “VPNs Don't Completely Anonymize You” | myth #1 |
| 4 | Đa số traffic web nay đã dùng HTTPS; HTTPS mã hoá **nội dung**, không mã hoá **metadata** (domain, thời điểm, kích thước) | EFF SSD: “VPNs Aren't Necessary to Protect Against Most Security Threats on Public Wi-Fi” | myth #2 |
| 5 | VPN có thể che metadata khỏi người nghe lén trên Wi-Fi công cộng, **nhưng provider VPN lại thấy metadata đó** | EFF SSD | nuance low/high |
| 6 | VPN **không phải công cụ bảo mật tổng hợp**; không thay thế mật khẩu mạnh, 2FA, HTTPS, cập nhật phần mềm (EFF list) | EFF SSD: “VPNs Are Not a Security Multi-Tool” | không nói “chống phishing” |
| 7 | Provider VPN có thể bị yêu cầu pháp lý; logs/jurisdiction tùy provider | EFF SSD: “VPNs Don't Protect Fully Against Law Enforcement and Government Requests” | bối cảnh high-tech |
| 8 | Nhiều VPN miễn phí có mô hình kinh doanh khác nhau, có thể bán dữ liệu; cần đọc chính sách | Mozilla (2017) + EFF SSD | lời khuyên, không nêu số |

## Điều KHÔNG được nói
- Không nói “VPN vô dụng” — EFF nói VPN hữu ích khi cần định tuyến/che IP khỏi mạng không tin cậy.
- Không nói “VPN bảo vệ khỏi mọi hacker / mọi malware”.
- Không nói “VPN chống phishing” — EFF chỉ nói VPN không phải công cụ bảo mật tổng hợp.
- Không nói “HTTPS bảo vệ hoàn toàn” — chỉ bảo vệ nội dung, không bảo vệ metadata.
- Không nói “VPN khiến bạn 100% ẩn danh” hoặc “Tor là ẩn danh tuyệt đối”.
- Không nêu tên nhà cung cấp VPN cụ thể hoặc cáo buộc bán dữ liệu khi chưa có bằng chứng.

## Trace cho script
| Chữ trên hình / voice | Fact |
|---|---|
| “VPN chỉ đổi đường đi” | #1 |
| “Nhà cung cấp VPN vẫn thấy IP thật, lịch sử kết nối” | #2, #3, #5 |
| “cookie vẫn nhận ra bạn” | #3 |
| “Đa số web đã HTTPS: nội dung kín, tên miền vẫn lộ” | #4 |
| “VPN che tên miền khỏi Wi‑Fi — nhà cung cấp VPN lại thấy” | #5 |
| “VPN là đường hầm, không phải áo tàng hình” | tổng hợp #2–#5 |
| “Dùng VPN khi cần giấu IP” | #1 |
