# Sách Hướng Dẫn Vận Hành Sự Cố (IT Operations Incident Runbook)

**Hệ thống:** SoKinL AI Studio & Public Ingress  
**Phạm vi:** 5 sự cố hạ tầng thường gặp nhất trên Mac mini M4  
**Nguyên tắc vận hành:** Least privilege — L0/L1 tự động — L2 kiểm soát chặt chẽ (tối đa 2 lần thử) — L3 escalate có bằng chứng — Evidence-first verify.

---

## 1. Sự cố 1: Studio Main (Cổng 4317) bị chết hoặc không phản hồi

### Triệu chứng
- `tools/itops/health.mjs` báo `service_main_4317: FAIL`.
- `curl http://127.0.0.1:4317/login` trả về `Connection refused` hoặc timeout.
- Giao diện `editor.kimminso.com` báo lỗi Bad Gateway (502).

### Bước 1: Kiểm tra chẩn đoán (L0 — Read-Only)
```bash
# Kiểm tra process Node.js
pgrep -fl "sokinl-ai/app/server.mjs" || echo "Process không tồn tại"
# Kiểm tra port 4317
lsof -i :4317
# Đọc 25 dòng cuối của log để xem nguyên nhân crash (OOM, Uncaught Exception)
tail -n 25 /tmp/sokinl-main.log
```

### Bước 2: Hành động khắc phục (L1 / L2)
- **Hành động L1:** Ghi audit log về việc phát hiện sự cố.
- **Hành động L2 (Được phép theo runbook):**
  Khởi động lại Studio 4317 bằng script chuẩn với token hiện có:
  ```bash
  TOKEN=$(cat sokinl-ai/.access-token 2>/dev/null || true)
  if [ -n "$TOKEN" ]; then
    SOKINL_ACCESS_TOKEN="$TOKEN" PORT=4317 nohup node sokinl-ai/app/server.mjs >> /tmp/sokinl-main.log 2>&1 &
  fi
  ```
  > **Điều kiện dừng (Circuit Breaker):** Chỉ thử khởi động lại tối đa 2 lần. Nếu sau 10 giây tiến trình tiếp tục thoát, **DỪNG LẠI NGAY**.

### Bước 3: Khi nào cần Escalate L3 cho CEO (anh Long)?
- Sau 2 lần khởi động lại nhưng port 4317 vẫn không mở.
- Log báo lỗi cú pháp code JavaScript (`SyntaxError`), lỗi thiếu module npm, hoặc lỗi quyền truy cập file hệ thống.

### Bước 4: Xác minh phục hồi (Verify)
```bash
curl -s -m 4 -o /dev/null -w "%{http_code}\n" http://127.0.0.1:4317/login
# Bằng chứng thành công: HTTP 200
node tools/itops/audit.mjs append "RESTART_STUDIO_4317" "SUCCESS" "it-ops-agent" "HTTP 200 confirmed"
```

---

## 2. Sự cố 2: Flow Module (Cổng 4318) bị chết hoặc treo tiến trình

### Triệu chứng
- `health.mjs` báo `service_flow_4318: FAIL`.
- Truy cập `https://flow.kimminso.com` trả về HTTP 502.

### Bước 1: Kiểm tra chẩn đoán (L0)
```bash
pgrep -fl "sokinl-ai-flow/app/server.mjs" || echo "Flow server không chạy"
lsof -i :4318
tail -n 25 /tmp/sokinl-flow.log
```

### Bước 2: Hành động khắc phục (L1 / L2)
- **Hành động L1:** Ghi nhận lỗi vào log kiểm toán.
- **Hành động L2:**
  Khởi động lại Flow Module theo cấu hình chuẩn:
  ```bash
  TOKEN=$(cat sokinl-ai/.access-token 2>/dev/null || true)
  if [ -n "$TOKEN" ]; then
    SOKINL_ACCESS_TOKEN="$TOKEN" PORT=4318 nohup node sokinl-ai-flow/app/server.mjs >> /tmp/sokinl-flow.log 2>&1 &
  fi
  ```
  > **Điều kiện dừng:** Tối đa 2 lần khởi động lại. Không tự ý chạy `npm install` hoặc chỉnh sửa file code.

### Bước 3: Khi nào Escalate L3?
- Tiến trình Node.js không khởi động được do xung đột cổng hoặc thiếu dependencies.
- Flow CLI (`gflow`) gặp lỗi xác thực 401/410 diện rộng.

### Bước 4: Xác minh phục hồi (Verify)
```bash
curl -s -m 4 -o /dev/null -w "%{http_code}\n" http://127.0.0.1:4318/login
# Bằng chứng: HTTP 200
node tools/itops/audit.mjs append "RESTART_FLOW_4318" "SUCCESS" "it-ops-agent" "HTTP 200 confirmed"
```

---

## 3. Sự cố 3: Cloudflare Named Tunnel mất kết nối (Public Domain gián đoạn)

### Triệu chứng
- Localhost (4317, 4318) phản hồi bình thường, nhưng `https://editor.kimminso.com` hoặc `https://flow.kimminso.com` báo lỗi 530, DNS error hoặc timeout.
- `health.mjs` báo `public_editor` hoặc `process_tunnel: FAIL`.

### Bước 1: Kiểm tra chẩn đoán (L0)
```bash
# Kiểm tra kết nối internet của máy Mac
ping -c 2 1.1.1.1 || echo "MẤT INTERNET NGOÀI MÁY MAC"
# Kiểm tra tiến trình tunnel
pgrep -fl "cloudflared.*sokinl-ai"
# Đọc log tunnel
tail -n 30 /tmp/tunnel-named.log
```

### Bước 2: Hành động khắc phục (L1 / L2)
- **Hành động L1:** Nếu mất internet ngoài máy Mac → Không restart tunnel (vì lỗi do đường truyền vật lý/wifi). Báo cáo trạng thái mạng.
- **Hành động L2:** Nếu internet tốt mà tiến trình `cloudflared` bị tắt:
  ```bash
  nohup cloudflared tunnel run sokinl-ai > /tmp/tunnel-named.log 2>&1 &
  ```
  > **Điều kiện dừng:** Chờ 5 giây kiểm tra lại. Nếu log báo lỗi `credentials not found` hoặc `tunnel not registered`, dừng ngay lập tức.

### Bước 3: Khi nào Escalate L3?
- Mạng internet của văn phòng/nhà bị đứt hoàn toàn.
- File cấu hình `~/.cloudflared/config.yml` hoặc chứng thư Cloudflare hết hạn/hỏng.

### Bước 4: Xác minh phục hồi (Verify)
```bash
curl -s -m 6 -o /dev/null -w "%{http_code}\n" https://editor.kimminso.com/login
# Bằng chứng: HTTP 200
node tools/itops/audit.mjs append "RESTART_TUNNEL" "SUCCESS" "it-ops-agent" "Public editor HTTP 200 confirmed"
```

---

## 4. Sự cố 4: Dung lượng đĩa SSD của Mac sắp cạn (≥ 85% hoặc ≥ 92%)

### Triệu chứng
- `health.mjs` báo `disk_usage: WARN` (≥ 85%) hoặc `FAIL` (≥ 92%).
- Hệ thống render Remotion/FFmpeg bị chậm hoặc báo lỗi ghi file `ENOSPC`.

### Bước 1: Kiểm tra chẩn đoán (L0)
```bash
df -h /
# Tìm 10 thư mục/file tạm lớn nhất trong /tmp và ~/.Trash
du -sh /tmp/* ~/.Trash/* 2>/dev/null | sort -hr | head -10
# Kiểm tra dung lượng thư mục backup
du -sh .agents/backups
```

### Bước 2: Hành động khắc phục (L1)
- **Hành động L1 (Tự động thực hiện theo chính sách):**
  1. Dọn dẹp các file log kiểm thử cũ trong `/tmp/`:
     ```bash
     rm -f /tmp/itops-*.log /tmp/itops-*.json /tmp/itops-*.md /tmp/cf-empty.yml
     ```
  2. Thực thi chính sách duy trì backup (giữ 14 bản gần nhất):
     ```bash
     bash tools/itops/backup.sh --dry-run
     ```
  > **Điều cấm:** Tuyệt đối KHÔNG tự ý xoá source code, thư mục `sokinl-ai/**`, database, hoặc xoá các video gốc trong thư mục project của khách hàng.

### Bước 3: Khi nào Escalate L3/L4?
- Sau khi dọn dẹp file tạm mà dung lượng đĩa vẫn ≥ 90%.
- Cần xin ý kiến CEO (anh Long) duyệt lệnh lưu trữ các video hoàn thành ra ổ cứng ngoài hoặc xoá project mẫu cũ.

### Bước 4: Xác minh phục hồi (Verify)
```bash
df -h / | awk 'NR==2 {print "Dung lượng hiện tại: " $5 " (còn trống " $4 ")"}'
node tools/itops/audit.mjs append "CLEANUP_DISK" "SUCCESS" "it-ops-agent" "Temp files cleared"
```

---

## 5. Sự cố 5: Không vào được Editor (Lỗi xác thực, 401 Unauthorized hoặc Token Lệch)

### Triệu chứng
- Trình duyệt truy cập `https://editor.kimminso.com` bị chuyển hướng liên tục về `/login` hoặc báo lỗi Token không hợp lệ.
- Người dùng không đăng nhập được bằng Passcode quen thuộc.

### Bước 1: Kiểm tra chẩn đoán (L0)
```bash
# Kiểm tra sự tồn tại và quyền hạn file .access-token
ls -la sokinl-ai/.access-token
# Kiểm tra trạng thái log xác thực trong Studio
grep -i "token" /tmp/sokinl-main.log | tail -n 10
```

### Bước 2: Hành động khắc phục (L1 / L2)
- **Hành động L1:**
  Nếu file quyền không phải `600`, khôi phục phân quyền an toàn:
  ```bash
  chmod 600 sokinl-ai/.access-token
  ```
  Hướng dẫn người dùng mở lại link One-tap kèm token đã lưu trong tài liệu cá nhân.
- **Cấm:** Không bao giờ tự ý ghi đè mã token mới vào `sokinl-ai/.access-token` nếu chưa có phê duyệt, vì việc đổi token sẽ khiến tất cả các phiên làm việc hiện tại của CEO và cộng sự bị ngắt kết nối đột ngột.

### Bước 3: Khi nào Escalate L3?
- Token bị mất hoàn toàn (file `.access-token` bị xoá rỗng).
- Nghi ngờ lộ mật khẩu ra bên ngoài và cần CEO phê duyệt đổi token mới cho toàn bộ Studio.

### Bước 4: Xác minh phục hồi (Verify)
```bash
TOKEN=$(cat sokinl-ai/.access-token)
curl -s -m 4 -o /dev/null -w "%{http_code}\n" "http://127.0.0.1:4317/?token=$TOKEN"
# Bằng chứng: Phản hồi HTTP 200 hoặc chuyển hướng hợp lệ đến Studio
node tools/itops/audit.mjs append "VERIFY_TOKEN_ACCESS" "SUCCESS" "it-ops-agent" "Token permissions intact"
```
