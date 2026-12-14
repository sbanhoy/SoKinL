# Task: FIX GOLIVE — Trang chủ `/` phải là V3 (không phải V2) + không cache cũ

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=15
risk=high
approved_by=anh
resource=normal
depends_on=
subagents=no
approved_at=2026-10-26T13:52+07:00
write_scope=sokinl-house/server/index.mjs
write_scope=sokinl-house/scripts/test-root-v3.mjs
write_scope=.agents/reports/golive-root-v3.md
write_scope=.agents/state/HANDOFF-chat.md
qc=cd sokinl-house && node --check server/index.mjs
qc=cd sokinl-house && node scripts/test-root-v3.mjs
qc=curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:7787/ | grep -q 302
qc=curl -s -o /dev/null -w '%{http_code}' https://house.kimminso.com/login | grep -q 200
-->

## Vấn đề (anh Long báo)
Mở `https://house.kimminso.com` rồi F5 vẫn thấy **V2** (title "SOKINL HOUSE 3D — Văn Phòng Ảo DSH & Gemini"), không thấy V3. Nguyên nhân: `server/index.mjs` → `serveStaticFile()` map `'/' -> '/index.html'` = bản build V2; bản V3.3 chỉ nằm ở `/v3.html`. Vậy coi như **golive chưa xong với người dùng**.

## Việc phải làm (nhỏ, đúng phạm vi)
1. Sửa `server/index.mjs` (`serveStaticFile`): root `'/'` phục vụ `dist/v3.html`. Giữ nguyên `/index.html` vẫn là V2 (để fallback/rollback); các path khác giữ nguyên hành vi cũ.
2. Chống cache làm F5 vẫn ra bản cũ: với response file `.html`, set header `Cache-Control: no-cache, must-revalidate` (không đổi các asset hashed).
3. Restart service: `launchctl kickstart -k gui/$(id -u)/com.sokinl.house`; chờ ≤10s.
4. Tạo `scripts/test-root-v3.mjs` (pattern đăng nhập như `scripts/shot-v3.mjs`, đọc `.agents/state/web-password`): login → GET `/` → assert HTML chứa `SOKINL HOUSE V3` (hoặc script `/assets/v3-`), assert KHÔNG chứa title V2 `Văn Phòng Ảo DSH`; GET `/v3.html` cũng chứa `SOKINL HOUSE V3`; in PASS/FAIL, exit 1 nếu sai.
5. Verify public: `curl -s -o /dev/null -w '%{http_code}' https://house.kimminso.com/` = 302 (login), `/login` = 200; sau login thủ công bằng cookie root trả V3 (test script lo phần này ở local).
6. Ghi bằng chứng ngắn `.agents/reports/golive-root-v3.md` (nguyên nhân, fix, output test, curl status, ảnh nếu tiện) + cập nhật `.agents/state/HANDOFF-chat.md` 1–2 dòng "root đã là V3, F5/Cmd+Shift+R".
7. KHÔNG build lại dist (không đụng `dist/**`), không đổi UI, không đổi API khác. Hotfix đúng 1 file server.

## Acceptance (đo được)
- [ ] `node --check server/index.mjs` pass.
- [ ] `node scripts/test-root-v3.mjs` pass: root sau login là V3, không còn title V2.
- [ ] `/` trả 302 khi chưa login; `/login` 200; public domain sống.
- [ ] `golive-root-v3.md` có output test + curl; HANDOFF cập nhật.
- [ ] Không sửa file ngoài write_scope; JSON result đúng schema, tóm tắt ≤600 ký tự.

## Báo cáo cần có
Nguyên nhân, file sửa (dòng thay đổi), kết quả test root V3, curl public, thời gian restart, next.
