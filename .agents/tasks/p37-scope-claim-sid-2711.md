# Task: scope-claim + chat-handoff dùng SID ổn định, thấy khoá `.agents/*`, thêm `release --mine` (gốc khoá mồ côi 26-27/11)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=R1
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-27T10:30+07:00
map_note=map/quy-trinh/bao-cao-va-ban-giao.md
muc_tieu_cha=M-NEN
write_scope=tools/scope-claim.sh
write_scope=tools/chat-handoff.sh
write_scope=map/quy-trinh/bao-cao-va-ban-giao.md
write_scope=map/quy-trinh/giao-viec-dsh.md
write_scope=.agents/runs/p37-scope-claim-sid-2711/**
qc=bash tools/night/checks/check-p37-scope-claim-sid-2711.sh
qc=bash tools/night/checks/check-p21-baton-2711.sh
qc=bash tools/night/checks/check-map-gate-2611.sh
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
Hai gốc làm khoá `scope-claim` mồ côi (đã thấy trên máy 27/11):
1. Thiếu `DSH_SESSION_ID` thì cả `tools/scope-claim.sh` lẫn `tools/chat-handoff.sh` lấy `SID=session-<giờ hiện tại>` **mỗi lần gọi**. Chat Claude Code chạy mỗi lệnh bash trong shell mới, nên claim và release ra hai SID khác nhau: khoá treo tới khi quá 8h. Hai chat thiếu biến gọi cùng một giây lại **trùng SID** và cùng "thắng" một khoá.
2. Vòng lặp `for dir in "$STATE"/*/` của `release --all` và `status` không khớp thư mục bắt đầu bằng dấu chấm. Khoá của `.agents/tasks`, `.agents/runs/...` (slug `.agents__...`) **không bao giờ được trả** bởi `release --all`/bàn giao, và **không hiện** trong `status` (máy đang có 15 khoá như vậy, 14 đã chết).

Sửa cả hai, thêm `release --mine`, giữ nguyên mọi hành vi khác.

## Cấm (đọc trước)
- Không sửa `tools/night/checks/**`. Không chạm `.agents/state/scopes/` thật (không claim/release/xoá khoá thật, kể cả khoá chết). Test chỉ dùng `STATE_DIR=<thư mục tạm>`.
- Không đọc file khoá (`.env*`, `.agents/config/*.yml`, `.agents/state/*.env`, `~/.config/sokinl/secrets.env`). Không mạng, không LLM, không cài gói.
- `chat-handoff.sh`: ngoài khối SID, một dòng cảnh báo và dòng gọi `scope-claim.sh` thì **không đổi gì** (cổng plan, cổng bản đồ, graphify, registry, nhả gậy giữ nguyên). Không tách logic SID ra file dùng chung: `check-map-gate-2611.sh` chép riêng `chat-handoff.sh` vào repo tạm, file phụ sẽ thiếu.

## Hợp đồng
**SID (cả hai script, cùng một logic, viết thẳng trong từng file):**
1. `DSH_SESSION_ID` khác rỗng → dùng nguyên giá trị (như cũ).
2. Không có → lấy 8 ký tự đầu của `CLAUDE_CODE_SESSION_ID`; nếu đúng `^[A-Za-z0-9]{8}$` thì `SID=session-cc-<8 ký tự>` (ví dụ `session-cc-0f1e2d3c`). Giá trị khác (có `/`, `.`, khoảng trắng, ngắn hơn 8) → **không dùng**.
3. Không có cả hai → `session-<YYYYmmdd-HHMMSS>` như cũ, **kèm một dòng stderr** chứa `CẢNH BÁO` và chữ `DSH_SESSION_ID` (gợi ý đặt biến). Stdout giữ nguyên dạng cũ.
   - `scope-claim.sh`: cảnh báo khi chạy `claim`, `release`, `check`; **không** cảnh báo khi `status` hoặc in usage.
   - `chat-handoff.sh`: cảnh báo khi chạy `new`.
- Không cảnh báo khi đã có SID từ bước 1 hoặc 2.

**`tools/scope-claim.sh`:**
- Mọi vòng lặp qua `"$STATE"/*/` phải thấy cả thư mục bắt đầu bằng dấu chấm (vd `shopt -s dotglob`), áp cho `release --all`, `release --mine`, `status`.
- `release --all`: như cũ, chỉ trả khoá có `session=` đúng **SID chính**; in `đã trả <n> khoá của <SID>`.
- **Mới** `release --mine`: trả khoá mà chủ là **một trong các danh tính** của chat: SID chính, và `session-cc-<8>` nếu `CLAUDE_CODE_SESSION_ID` hợp lệ (kể cả khi `DSH_SESSION_ID` đang đặt). Không bao giờ trả khoá theo giờ của lần gọi khác, không trả khoá người khác. In một dòng bắt đầu `đã trả <n> khoá`; exit 0.
- Usage (chạy không tham số) và chú thích đầu file thêm `release --mine`.
- Giữ nguyên: định dạng bảng `status` (hai `printf` hiện có, cột, cắt `${own:0:26}`, nhãn ` (chết)`, dòng `(không có scope nào bị giữ)`), `SCOPE_STALE_HOURS` mặc định 8, tiếp quản khoá chết, `mkdir` nguyên tử, `STATE_DIR`, mã thoát của từng lệnh, các câu `giữ:`, `đã giữ:`, `BỊ GIỮ:`, `KHÔNG trả được:`, `trả:`, `trống:`, `của chat này:`, `khoá chết`.

**`tools/chat-handoff.sh`:**
- Khối SID như trên (tên file `HANDOFF-<SID>.md` theo SID mới).
- Dòng trả khoá đổi thành: `STATE_DIR="$STATE" DSH_SESSION_ID="$SID" bash "$ROOT/tools/scope-claim.sh" release --mine >/dev/null 2>&1 || true` (truyền SID để scope-claim không tự tính khác; `CLAUDE_CODE_SESSION_ID` vẫn thừa hưởng nên khoá `session-cc-*` của chat cũng được trả).

## Việc khác (bản đồ)
- `map/quy-trinh/bao-cao-va-ban-giao.md`, mục "Handoff cuối phiên chat": thay câu "Lệnh này chỉ trả khoá mang đúng `DSH_SESSION_ID` đang đặt…" bằng: bàn giao trả khoá bằng `release --mine`; thứ tự SID `DSH_SESSION_ID` → `session-cc-<8 ký tự đầu CLAUDE_CODE_SESSION_ID>` → giờ (có cảnh báo); khoá `.agents/*` nay cũng được trả. Đổi `cap_nhat`.
- `map/quy-trinh/giao-viec-dsh.md` §4 "Khoá ghi": thêm `release --mine`, nêu SID tự lấy `session-cc-<8>` khi chat Claude Code quên đặt `DSH_SESSION_ID`. Đổi `cap_nhat`.

## Acceptance (đo được)
- [ ] `bash tools/night/checks/check-p37-scope-claim-sid-2711.sh` → `KẾT LUẬN: PASS`
- [ ] `check-p21-baton-2711.sh` và `check-map-gate-2611.sh` vẫn PASS; `python3 tools/map-lint.py map` xanh
- [ ] `git diff tools/chat-handoff.sh` chỉ có khối SID, dòng cảnh báo, dòng `release --mine` (dán diff vào RESULT.md)
- [ ] Không đụng `.agents/state/scopes` thật; không đụng file ngoài `write_scope`
- [ ] RESULT.json đúng hợp đồng; RESULT.md có mục **Lệch spec**

## Điều kiện dừng
- Bộ kiểm có khoá FAIL vì chính bộ kiểm sai → dừng, `status=blocked`, ghi rõ mục nào, vì sao; không sửa bộ kiểm.

## Sau khi xanh (quản lý, không phải DSH)
- Khoá chết đang có (`status` sẽ hiện thêm ~15 dòng `.agents/*`, phần lớn `(chết)`) để nguyên; chat nào cần thì tiếp quản như cũ. Dọn tay chỉ khi anh muốn.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); diff `chat-handoff.sh`; lệch spec; rủi ro; việc tiếp theo.
