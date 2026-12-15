# Task: 5 thẻ vai + NOW.md + section dùng chung với brief (P1.2 plan sokinl-tu-chay)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=60
risk=R1
approved_by=anh
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-26T22:55+07:00
map_note=map/quy-trinh/giao-viec-dsh.md
muc_tieu_cha=M2412-NIGHT10
write_scope=.agents/roles/truc-ca/CARD.md
write_scope=.agents/roles/tho/CARD.md
write_scope=.agents/roles/chi-huy/CARD.md
write_scope=.agents/roles/team-nen/CARD.md
write_scope=.agents/roles/fable/CARD.md
write_scope=tools/brain/sections.mjs
write_scope=tools/brain/now.mjs
write_scope=tools/brain/now.test.mjs
write_scope=tools/brain/card-size.mjs
write_scope=tools/night/brief.mjs
write_scope=NOW.md
write_scope=.gitignore
write_scope=map/quy-trinh/giao-viec-dsh.md
write_scope=tmp/p12/**
write_scope=.agents/runs/p12-the-vai-now-2711/**
qc=bash tools/night/checks/check-p12-the-vai-now-2711.sh
qc=node --test tools/brain/now.test.mjs
qc=node tools/brain/now.mjs --no-net
qc=test $(wc -l < NOW.md) -le 40
qc=node tools/brain/card-size.mjs --max-bytes 8000
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
"Não chung" cho mọi vai: (1) 5 thẻ vai ngắn `.agents/roles/<vai>/CARD.md`, mỗi thẻ ≤ 8000 byte; (2) `tools/brain/now.mjs` sinh `NOW.md` ở gốc workspace, ≤ 40 dòng, nói trạng thái hiện tại; (3) các section của `tools/night/brief.mjs` tách thành hàm export trong `tools/brain/sections.mjs`, brief và now cùng dùng; (4) `tools/brain/card-size.mjs` kiểm trần byte của thẻ.

## Cấm (đọc trước)
- Không mở, đọc, grep file khoá: `~/.config/sokinl/secrets.env`, `.agents/config/*.yml`, `.env*`, `*.bak-*`, `.agents/state/*.env`.
- Không sửa `tools/night/checks/**` (bộ kiểm có khoá). Không sửa `AGENTS.md`, `.agents/WORKER.md`, `.agents/PROTOCOL.md`, `.agents/roles/it-ops/**`, `.agents/roles/rnd-gemini/**`, `map/00-bat-dau.md`.
- Không ghi, không chép, không suy diễn nội dung skill gu cá nhân của anh (AGENTS.md §14.3) vào thẻ. Không nhắc file lệnh cũ `LENH-ANH-LONG-2026-11-13.md`.
- Không gọi mạng ngoài, không gọi LLM, không cài gói npm. Chỉ dùng module có sẵn của Node.

## Đọc trước (theo thứ tự, không đọc thừa)
1. `tools/night/brief.mjs` (toàn bộ, ~330 dòng).
2. Hạt giống thẻ: `map/00-bat-dau.md` mục 2–3, `.agents/WORKER.md`, `.agents/roles/it-ops/ROLE.md`.
3. Plan `docs/superpowers/plans/2026-11-27-sokinl-tu-chay.md`: mục "## 1. Kiến trúc" (dòng 74–91), "## 3. Sửa luật" (dòng 284–323), "## 4. Ai tốn gì" (dòng 325–359), dòng 381 (`BRAIN_OFF`).
4. `map/kenh/lo-trinh.md` mục "## Mốc" (cột ID).

## Hợp đồng `tools/brain/sections.mjs` (ESM, chỉ module có sẵn của Node)
- Chuyển nguyên logic các hàm của `brief.mjs` sang đây và `export`: `sectionLedger`, `sectionQcRed`, `sectionHealth` (async), `sectionDisk`, `sectionLaunchAgents`, `sectionCi`, `sectionApproval`, cùng `readLedger`, `localDate`, `fmtTime`.
- Mỗi hàm nhận **một object** `{ root, now, maxItems, net }` (thiếu thì mặc định: `root` = gốc workspace tính từ vị trí file, `now = new Date()`, `maxItems` = đúng số brief đang dùng, `net = true`), trả mảng chuỗi; phần tử 0 là dòng tiêu đề **y hệt brief hiện tại** (`## 1. Việc chạy trong 24h — …`, `## 2. QC đỏ trong 24h — …`, `## 3. Sức khoẻ studio (4317)`, `## 4. Đĩa`, `## 5. …`, `## 6. CI gần nhất`, `## 7. Chờ anh duyệt`).
- Mọi đường dẫn đọc (`.agents/state/run-ledger.csv`, `.agents/runs/*/QC.json`, `.studio/jobs`, `tmp/ci/ci-report.json`, `.agents/night-queue/.blocked`, `.agents/proposals`, `df` trên `root`) tính từ `root`, không từ hằng `ROOT`.
- `sectionHealth({ net: false })` không gọi mạng, trả `["## 3. Sức khoẻ studio (4317)", "- bỏ qua (không gọi mạng)"]`.
- Thiếu thư mục/file thì trả dòng "không có/chưa có" như brief, không ném lỗi.

## Sửa `tools/night/brief.mjs`
- `import { … } from "../brain/sections.mjs"`, xoá bản sao các hàm section/helper đã chuyển (không còn dòng bắt đầu `function section…`/`async function section…`). Giữ `parseArgs`, `main`, `MAX_LINES = 60`, CLI y nguyên.
- Nội dung brief giữ nguyên từng chữ. Bằng chứng: chạy `node tools/night/brief.mjs --out tmp/p12/brief-truoc.md` **trước khi sửa** và `--out tmp/p12/brief-sau.md` sau khi sửa, `diff` hai file; chỉ dòng giờ sinh và số đo sống (đĩa, studio, run mới) được khác. Ghi kết quả diff (số dòng khác) vào RESULT.md.

## Hợp đồng `tools/brain/now.mjs`
- CLI: `node tools/brain/now.mjs [--root <dir>] [--out <file>] [--no-net]`. Mặc định `root` = gốc workspace, `out` = `<root>/NOW.md`. Tham số lạ → exit 2. In 1 dòng `now: <đường dẫn> (<n> dòng, trần 40)`. Thiếu dữ liệu nào cũng exit 0.
- Khi chạy có mạng (không `--no-net`), gọi studio qua `sectionHealth` với timeout sẵn có; tổng thời gian phải < 20 giây.
- `NOW.md` (UTF-8, mỗi dòng kết thúc `\n`), **trần cứng 40 dòng**; quá thì cắt và dòng 40 là `… (cắt bớt, xem brief)`. 5 dòng đầu đúng thứ tự và đúng chữ:
  1. `# NOW YYYY-MM-DD HH:MM` (giờ máy).
  2. `STOP: có` nếu tồn tại `<root>/.agents/STOP`, ngược lại `STOP: không`.
  3. Gậy từ `<root>/.agents/state/baton.json` dạng `{holder, until}`: còn hạn (`Date.parse(until) > now`) → `Gậy: <holder> tới HH:MM` (giờ máy của `until`); không có file, `holder` rỗng hoặc hết hạn → `Gậy: trống`; JSON hỏng → `Gậy: lỗi đọc baton.json`.
  4. `Mốc: <ID1> <ID2> …` — mọi ID ở cột ID bảng "## Mốc" của `<root>/map/kenh/lo-trinh.md`, đúng thứ tự, cách nhau 1 dấu cách (bỏ dấu `` ` ``); thiếu file → `Mốc: (không đọc được map/kenh/lo-trinh.md)`.
  5. `Hàng đợi: <N> task chờ` — số file `*.md` nằm trực tiếp trong `<root>/.agents/night-queue/` (không tính `.blocked/`).
- Sau đó (được thêm dòng `BRAIN_OFF: có|không` theo `<root>/.agents/BRAIN_OFF`) là các section lấy từ `sections.mjs`, gọn: ledger 24h tối đa 4 mục, QC đỏ tối đa 3, chờ duyệt tối đa 4, đĩa, LaunchAgent tối đa 3, studio (hoặc dòng bỏ qua khi `--no-net`), CI 1–2 dòng. Không dòng trống giữa các section.
- Chỉ đọc, không ghi gì khác ngoài file `--out`.

## Hợp đồng `tools/brain/card-size.mjs`
- `node tools/brain/card-size.mjs [--dir .agents/roles] [--max-bytes 8000] [--require truc-ca,tho,chi-huy,team-nen,fable]`.
- Kiểm: mọi tên trong `--require` + mọi thư mục con của `--dir` **có** `CARD.md`. Thư mục con không có `CARD.md` và không nằm trong `--require` thì bỏ qua (vd `it-ops`, `rnd-gemini`).
- Kích thước = **số byte** của file (UTF-8), không phải số ký tự. Bằng trần là qua.
- In mỗi thẻ một dòng: `PASS <vai> <byte>` · `FAIL <vai> <byte> > <trần>` · `FAIL <vai> thiếu CARD.md`; dòng cuối `KẾT LUẬN: PASS|FAIL`. Exit 0 xanh, 1 có FAIL, 2 tham số sai (`--max-bytes` không phải số nguyên dương, cờ lạ).

## 5 thẻ vai `.agents/roles/<vai>/CARD.md`
Khung bắt buộc, mỗi thẻ 800–8000 byte, tiếng Việt đúng dấu, câu ngắn, gạch đầu dòng:
- Dòng 1 đúng chữ `# Thẻ vai: <vai>` (`<vai>` là tên thư mục).
- Đủ 6 mục, mỗi tiêu đề là một dòng đúng chữ: `## Vai`, `## Được làm`, `## Cấm`, `## Đầu vào`, `## Đầu ra`, `## Khi kẹt`.
- Thẻ nào cũng nhắc `NOW.md` (đọc đầu phiên) và `R3` (R3a/R3b: ai duyệt, vai này làm gì khi gặp). Thẻ nào cũng nói: có `.agents/STOP` hoặc `.agents/BRAIN_OFF` thì không làm (thợ thì theo wrapper).
- Không có chuỗi giống khoá, không giá trị khoá, chỉ tên đường dẫn.

Nội dung từng vai (lấy từ plan mục 1, 3, 4 và hạt giống; bộ kiểm grep đúng các chuỗi in `code`):
- **truc-ca** (DSH trực ca, bậc 1): triển khai kế hoạch ngày của Team nền thành task R0–R1 vào `.agents/night-queue/`; task nào cũng có `muc_tieu_cha` (ID ở `map/kenh/lo-trinh.md`; không có kế hoạch thì chỉ việc `M-NEN`); trần `6 lần/ngày`; chạy dưới dạng task `truc-ca-<ts>`; phiếu quyết định ghi vào `.agents/decisions/pending/<id>.json` theo schema (P2.2), không tự viết options, `mac_dinh` chỉ được là hoãn/không làm, ghi `chon_dsh`; tick tự tính risk, khai lệch bị loại; việc bậc 1 do Team nền duyệt (hậu kiểm R0/R1, tiền kiểm task sinh từ phiếu R2+); fail lần 2 → phiếu fail2, không thử lần 3.
- **tho** (DSH thợ headless): theo `.agents/WORKER.md`; đọc task trước; chỉ ghi trong `write_scope`; chạy đủ `qc=`, đỏ thì sửa tối đa 2 vòng; `RESULT.json` đúng hợp đồng + RESULT.md có mục `Lệch spec`; không sửa bộ kiểm, không R3, không giao việc cho worker khác.
- **chi-huy** (Claude Team khi anh mở chat): spec + bộ kiểm trước, giao DSH qua `run-task.sh`, nghiệm thu bằng `verify-task.sh`, không tin lời worker; giữ gậy `.agents/state/baton.json` (`BATON_AS=chi-huy`, take khi giao việc, renew khi còn làm, nhả lúc `chat-handoff.sh new`); `scope-claim` trước khi ghi; snapshot gate-lock sau khi thêm bộ kiểm (chỉ chỉ huy/Claude Mac); báo anh ≤ 12 dòng.
- **team-nen** (Claude Team Opus chạy nền, bậc 2, qua `tools/brain/team-run.sh`): `claude -p` với `--max-turns 15`, chỉ công cụ đọc, đầu ra JSON; lịch 6 lượt (05:30 kế hoạch ngày, 09:00 phiếu + nghiệm thu, 14:00 nghiệm thu + gỡ fail2, 21:00 phiếu + nghiệm thu, 22:30 duyệt ký ức, 1 lượt dự trữ); mỗi phiếu trả `chon` + `tu_tin`; `tu_tin` thấp hoặc chọn leo thang → Fable; gỡ fail2 bằng một task mới hẹp hơn, không tự sửa; ghi token mỗi lần vào `.agents/state/team-usage.jsonl`; hết quota thì phiếu chờ, quá 24 giờ vào tin tổng hợp cho anh, không đẩy sang Fable vì hết quota; không duyệt đăng; không tự chấm mình ở S0.
- **fable** (Fable 5.2, bậc 3, chỉ qua `tools/llm/fable-gate.mjs`): đúng 4 mã việc `duyet-dang`, `ke-hoach-tuan`, `leo-thang`, `kiem-toan-thang`; `max_tokens` từng việc (10k/12k/5k/16k) và effort theo plan mục 4; cổng cộng đã chi + mức xấu nhất trước khi gọi, sổ `.agents/state/fable-spend.jsonl`; 15$ vận hành + 5$ dự phòng (chỉ mở khi anh lệnh), chạm 80% (12$) thì thôi gọi, việc chuyển anh; trần ngày 1,5$; leo thang ≤ 10 lần/tháng; không tự thử lại; `stop_reason` `max_tokens` hoặc `refusal` → chuyển anh; Fable vắng thì duyệt đăng mặc định hoãn.

## Việc khác
1. `.gitignore`: thêm đúng một dòng `/NOW.md` (file sinh lại mỗi 10 phút, không vào git). Không đổi dòng nào khác.
2. `map/quy-trinh/giao-viec-dsh.md`: thêm mục ngắn (3–6 dòng) "Thẻ vai và NOW.md": thẻ ở `.agents/roles/<vai>/CARD.md` (5 vai), trần 8000 byte kiểm bằng `node tools/brain/card-size.mjs`, `NOW.md` sinh bằng `node tools/brain/now.mjs` (≤ 40 dòng, không vào git), brief và now dùng chung `tools/brain/sections.mjs`. Đổi `cap_nhat` thành ngày chạy.
3. `tools/brain/now.test.mjs` (`node:test`, dữ liệu giả trong `os.tmpdir()`): ≤ 40 dòng khi dữ liệu lớn, 5 dòng đầu (STOP, gậy còn hạn/hết hạn/hỏng, mốc, hàng đợi), workspace rỗng không chết, ledger cũ hơn 24h không hiện; `card-size` đếm byte (chuỗi tiếng Việt có dấu) và biên = trần.
4. Cuối cùng chạy `node tools/brain/now.mjs --no-net` để có `NOW.md` thật ở gốc.

## Acceptance (đo được)
- [ ] `bash tools/night/checks/check-p12-the-vai-now-2711.sh` → `KẾT LUẬN: PASS`
- [ ] `node --test tools/brain/now.test.mjs` xanh
- [ ] `NOW.md` ở gốc tồn tại, `wc -l` ≤ 40; `node tools/brain/card-size.mjs --max-bytes 8000` exit 0
- [ ] `diff` brief trước/sau chỉ khác số đo sống (ghi số dòng khác vào RESULT.md)
- [ ] `python3 tools/map-lint.py map` xanh
- [ ] Không đụng file ngoài `write_scope`; không đọc file khoá
- [ ] RESULT.json đúng hợp đồng; RESULT.md có mục **Lệch spec**

## Điều kiện dừng
- Bộ kiểm có khoá FAIL vì chính bộ kiểm sai (không phải vì code) → dừng, `status=blocked`, ghi rõ mục nào và vì sao; không sửa bộ kiểm.
- Tách section làm brief đổi nội dung mà không giữ được → dừng, `status=blocked`, ghi diff.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); kích thước 5 thẻ (byte); số dòng NOW.md; lệch spec; rủi ro; việc tiếp theo.
