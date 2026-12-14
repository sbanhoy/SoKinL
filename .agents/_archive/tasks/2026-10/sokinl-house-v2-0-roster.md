# Task: SOKINL HOUSE V2.0 — 2 phòng mới Gamma/Delta + roster động + 4 nhân viên mới

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=45
risk=normal
approved_by=lead
approved_at=2026-10-23T16:50+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/**
qc=cd sokinl-house && npm run build
qc=test -f sokinl-house/dist/index.html
qc=node --check sokinl-house/server/index.mjs
qc=node --check sokinl-house/server/agents-state.mjs
qc=bash sokinl-house/scripts/smoke.sh
qc=bash sokinl-house/scripts/telegram-selftest.sh
-->

## Bối cảnh
SOKINL HOUSE V1.9 đã live (`https://house.kimminso.com`, Telegram bridge). Văn phòng hiện có 2 phòng map cứng với slot 1/2 của cầu `.agents`. Anh vừa tích hợp **thêm tài khoản Gemini** vào pool → cầu có nhiều "cổng" hơn (`MAX_PARALLEL=auto`, mỗi account ≥2 account = 1 slot, tối đa `GEM_MAX_SLOTS=6`). Task này: **mở rộng văn phòng lên 4 phòng, thêm 4 nhân viên mới (2 người/phòng)**, chuyển toàn bộ sang **roster.json động** và map trạng thái thật theo slot/account hiện có — phòng nào chưa có cổng thật thì hiển thị **"Chờ cổng"** (trung thực, không giả vờ rảnh).

## Việc phải làm
1. **`sokinl-house/roster.json`** (nguồn sự thật cho cảnh): `director` + `rooms[]` 4 phòng:
   - `alpha` "PHÒNG GEMINI ALPHA" (teal, bên trái 1, slot 1) — 2 nhân viên: `head-alpha` (Trưởng phòng · Gemini Alpha), `sub-alpha-1` (Subagent · Alpha).
   - `beta` "PHÒNG GEMINI BETA" (violet, bên phải 1, slot 2) — `head-beta`, `sub-beta-1`.
   - `gamma` "PHÒNG GEMINI GAMMA" (lime `#A8FF60`, trái 2, slot 3) — `head-gamma` (Trưởng phòng · Gemini Gamma), `sub-gamma-1` (Subagent · Gamma).
   - `delta` "PHÒNG GEMINI DELTA" (magenta `#FF6AD5`, phải 2, slot 4) — `head-delta`, `sub-delta-1`.
   - Mỗi employee: `{id,name,role,seat:"head|sub",desk:[x,z]}`; director giữ phòng riêng giữa-cuối như cũ. Tổng **9 nhân vật** (1 giám đốc + 8).
2. **UI `roster.json` → scene**: sinh phòng/bàn/ghế/đèn/nameplate từ roster (không hardcode từng phòng trong JSX nữa); sàn mở rộng đủ chỗ 4 phòng + góc cà phê; camera fit mặc định (1440×900 và mobile 390×844) phải thấy **4 nhãn phòng** không cắt; nhãn đọc được (như V1.8b). Màu LED phòng theo `color`; HUD hiển thị "Cổng: X/N sẵn sàng" + chip trạng thái từng phòng (α β γ δ).
3. **State mapping thật** (`server/agents-state.mjs` + `/api/state` version **"3"**):
   - Đọc `.agents/.locks/slots/slot-N/{pid,account,run}` (nếu có) + `.agents/runs/*/meta.txt#slot=N` + `RESULT.json` như hiện tại; đọc `.agents/accounts/*.json` (chỉ đếm email, **mask** dạng `lon…93@gmail.com` khi trả ra API).
   - Số cổng khả dụng = logic bridge: có accounts → `min(MAX_PARALLEL hoặc auto=account_count, GEM_MAX_SLOTS=6, available accounts)`; đọc `MAX_PARALLEL` từ `.agents/config.env` (không import script).
   - Với mỗi phòng: có slot thật & slot đó đang chạy run → head + sub `working`; slot thật nhưng rảnh → `idle`; slot > số cổng khả dụng hoặc thiếu trong `.agents/.locks/slots` → trạng thái **`offline`** ("Chờ cổng N — cần thêm account"), đèn phòng mờ, nameplate ghi chú.
   - `director` giữ logic cũ; mock fallback khi `.agents/` trống: luân phiên phòng có sẵn cổng (không mock phòng offline).
   - `/api/state`: `{version:"3", rooms:[{id,name,color,slot,status}], employees:[...9], slots:[...], accounts:{count,available,masked[]}, ...}` — giữ các field cũ (`version` cũ đổi sang "3", employees vẫn đủ `id/name/role/state`).
4. **Smoke cập nhật** (`scripts/smoke.sh`): thêm assert `version=="3"`, `rooms==4`, `employees==9`, mỗi room có `slot` & `status`, `accounts.masked` không chứa token; giữ toàn bộ check cũ (≥24 PASS), không làm hỏng telegram-selftest/auth.
5. **Regression bắt buộc**: `telegram-selftest.sh` + `auth-smoke.sh` vẫn pass; chat/dispatch/duyệt không đổi hành vi; dashboard vẫn poll SSE 1s.
6. **Restart service để nạp code**: `launchctl kickstart -k gui/$(id -u)/com.sokinl.house`; verify `127.0.0.1:7787/login`=200, `/api/state` version=3, `/api/telegram/status` polling=true (không đổi cấu hình tunnel/auth).
7. **`README-V2.0.md`**: bảng 4 phòng ↔ slot/account, cách thêm account mới (`bash .agents/bin/gem-task account add`) để kích hoạt cổng 3/4, cách sửa roster, giới hạn (roster reload khi restart server).

## Acceptance (đo được)
- [ ] Build + `node --check` pass; smoke **≥24 PASS**; telegram-selftest PASS; auth-smoke PASS.
- [ ] `/api/state`: `version="3"`, `rooms.length=4`, `employees.length=9`, mỗi room có `slot` + `status`; JSON không chứa token/email đầy đủ.
- [ ] Screenshot 1440×900 và 390×844 thấy đủ 4 nhãn phòng + 8 nhân viên, không cắt (lưu `out/verify-v20-1440.png`, `out/verify-v20-390x844.png`, >80KB); DSH sẽ tự kiểm lại.
- [ ] Phòng chưa có cổng thật hiển thị `offline`/"Chờ cổng" (không hiện `idle` giả).
- [ ] Không file ngoài `sokinl-house/**` bị sửa; service restart xong live URL vẫn 200.

## Báo cáo
JSON schema: files, QC, mapping thật slot→phòng (slot nào tồn tại/thiếu, account masked), số đo ảnh, rủi ro, next.
