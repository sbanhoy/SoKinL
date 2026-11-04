# Task: Sửa 2 QC golive đỏ (local API :4317 + domain 530)

<!-- meta
mode=yolo
role=code
timeout_min=25
risk=normal
approved_by=lead
write_scope=sokinl-ai/**
write_scope=.agents/reports/**
qc=curl -s -m 5 http://127.0.0.1:4317/health | grep -qiE 'ok|healthy|status'
qc=curl -s -m 5 http://127.0.0.1:4317/api/kits | grep -c 'big-canvas' | grep -qv '^0$'
-->

## Hiện trạng (đo lúc 15:0x)
- `curl http://127.0.0.1:4317/health` → rỗng; `lsof -iTCP:4317` → không có process → **studio API không chạy**.
- `curl -I https://studio.kimminso.com/` → **530** (Cloudflare không tới được origin).

## Việc phải làm
1. Tìm cách chạy studio API đúng chuẩn trong `sokinl-ai/` (đọc `package.json`, `README`, script có sẵn).
   Chạy **detached** (`setsid nohup … > /tmp/studio-api-4317.log 2>&1 &`), KHÔNG giữ foreground.
2. Đảm bảo `/api/kits` trả đủ **9 kit** và có `big-canvas` (kit 09). Nếu thiếu: tìm lý do (thiếu file
   manifest/kit chưa đăng ký) và sửa **trong `sokinl-ai/`** cho đủ — không sửa `~/.claude/skills/**`.
3. Chẩn đoán `studio.kimminso.com` 530: xem `curl -I`, header `cf-ray`/`server`, `dig` bản ghi; xác định
   host thật (Vercel/Cloudflare Pages/máy khác). **KHÔNG đổi DNS, KHÔNG deploy, KHÔNG xoá gì.**
4. Ghi `.agents/reports/GOLIVE-FIX-1030.md` (≤ 60 dòng):
   - lệnh đã chạy để dựng API + PID/port, output `/health` + số kit
   - nguyên nhân 530 (bằng chứng header/dig) + **việc cần anh Long làm** (rõ từng bước, không tự làm)
   - nếu API cần restart sau reboot: 1 dòng lệnh để bật lại

## Acceptance (đo được)
- [ ] `curl -s http://127.0.0.1:4317/health` trả 200/khoẻ (qc pass)
- [ ] `/api/kits` có `big-canvas`, tổng ≥ 9 kit (qc pass)
- [ ] `.agents/reports/GOLIVE-FIX-1030.md` tồn tại, có mục "việc cần anh Long làm"
- [ ] Không sửa file ngoài `write_scope`; không deploy, không đổi DNS
