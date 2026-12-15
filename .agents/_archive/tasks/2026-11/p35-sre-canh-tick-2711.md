# Task: canh gác — sre-daemon báo Telegram khi tick im hoặc House/Telegram hỏng quá 30 phút (plan sokinl-tu-chay mục 1, mục 6.7)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=R2
approved_by=anh
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-27T10:30+07:00
map_note=map/phong-ban/may-launchd.md
muc_tieu_cha=M2412-NIGHT10
write_scope=tools/itops/canh-tick.mjs
write_scope=tools/itops/canh-tick.test.mjs
write_scope=tools/itops/sre-daemon.mjs
write_scope=map/phong-ban/may-launchd.md
write_scope=.agents/runs/p35-sre-canh-tick-2711/**
qc=node tools/night/checks/check-p35-sre-canh-tick-2711.mjs
qc=node --check tools/itops/sre-daemon.mjs
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
Plan (anh duyệt) mục 1 "Canh gác": `sre-daemon.mjs` báo Telegram khi tick hoặc listener im quá 30 phút. Cụ thể:
- **Tick:** dòng cuối `.agents/state/tick-shadow.jsonl` (trường `at`) cũ hơn 30 phút. Tick chạy launchd `com.sokinl.tick` 10 phút/lần, kể cả khi có STOP (ghi `stop:true`), nên im 30 phút là hỏng thật.
- **Listener = House:** `GET http://127.0.0.1:7787/api/telegram/status` có `polling` hoặc `connected` khác `true`, hoặc API không trả, **liên tục** quá 30 phút.
- Mỗi sự cố báo **1 lần**; khi hết thì báo **hồi phục** 1 lần.

Logic nằm trong module mới `tools/itops/canh-tick.mjs` (thử được bằng nguồn giả); `sre-daemon.mjs` chỉ gọi nó mỗi vòng (60 giây).

## Cấm (đọc trước)
- **Không gửi Telegram thật.** Không chạy `node tools/itops/canh-tick.mjs` khi chưa đặt `CANH_DRY_SEND=<file tạm>`. Không chạy `node tools/itops/sre-daemon.mjs` ở bất kỳ chế độ nào (vòng thật có kickstart dịch vụ, gọi LLM, backup).
- Không restart sre-daemon, không `launchctl`, không plist. Không sửa `tools/night/checks/**`, không sửa `tools/tg.sh`.
- Không đọc file khoá (`.agents/state/telegram.env`, `.agents/state/cmdcode.env`, `.env*`, `~/.config/sokinl/secrets.env`). Không gọi `api.telegram.org` trực tiếp. Không cài gói, không gọi LLM.
- `sre-daemon.mjs` đang chạy thật từ chính file này (launchd `KeepAlive`): file phải luôn `node --check` sạch. Chỉ thêm 1 dòng import + 1 khối gọi; không đổi phần khác.

## Hợp đồng `tools/itops/canh-tick.mjs` (ESM, chỉ import `node:*`)
- `export async function canhTick(opts = {})`, **không bao giờ ném lỗi**. `opts`:
  - `tickFile`: mặc định `<gốc>/.agents/state/tick-shadow.jsonl`;
  - `houseUrl`: mặc định `http://127.0.0.1:7787/api/telegram/status`;
  - `stateFile`: mặc định `<gốc>/.agents/state/canh-tick.json`;
  - `now`: ISO | `Date` | ms, mặc định giờ thật;
  - `notify`: `async (text) => boolean`, mặc định `guiTelegram`;
  - `nguongPhut`: mặc định 30; `timeoutMs`: mặc định 3000.
  - `<gốc>` = `path.resolve(<thư mục file này>, "../..")`.
- Trả `{ tick: {ok, at, tuoi_phut, ly_do}, house: {ok, ly_do}, gui: [{nguon: "tick"|"house", loai: "su-co"|"hoi-phuc", text, ok}] }`. `gui` là các tin đã thử gửi trong lượt này; `ok` = gửi được.
- **Đọc tick:** đọc ≤64 KB cuối file, lấy **dòng cuối cùng parse được JSON và có `at` hợp lệ** (dòng dở dang đang ghi thì bỏ qua). `tuoi_phut = floor((now − at)/60000)`.
  - Còn tốt khi `now − at ≤ nguong`.
  - Cũ hơn ngưỡng: hỏng, **báo ngay** (tuổi đã là thời gian im).
  - Không có file, hoặc không có dòng hợp lệ: hỏng, chỉ báo khi hỏng liên tục > ngưỡng (tính từ lần đầu thấy, lưu trong state).
- **Đọc House:** GET có `AbortSignal.timeout(timeoutMs)`.
  - Tốt chỉ khi đủ cả: HTTP 2xx, JSON đọc được, `polling === true` và `connected === true`.
  - Mọi trường hợp khác (từ chối kết nối, quá hạn, 5xx, JSON hỏng, thiếu trường): hỏng, `ly_do` ngắn.
  - Báo khi hỏng **liên tục** > ngưỡng. Thấy tốt một lần thì đếm lại từ đầu.
- **Chống lặp (mỗi nguồn một bản ghi trong state, vd `{tu, da_bao, thu_luc}`):**
  - Đã báo thì không báo nữa cho tới khi nguồn tốt lại.
  - Tốt lại sau khi đã báo: gửi đúng 1 tin hồi phục rồi xoá bản ghi. Tốt lại khi chưa báo: xoá im lặng.
  - Gửi hỏng (`notify` trả khác `true` hoặc ném): **chưa** tính là đã báo; thử lại khi `now − thu_luc ≥ 10 phút`, không thử mỗi vòng.
  - Tin hồi phục gửi hỏng: bỏ, vẫn xoá bản ghi.
- **Nội dung tin** (tiếng Việt, không chứa token/khoá):
  - Sự cố có `[Canh gác]` và chữ `tick` hoặc `House`.
  - Tin tick có `<N> phút` với N = `tuoi_phut`, kèm `at` dòng cuối hoặc lý do không đọc được.
  - Tin House có số phút hỏng và `ly_do`.
  - Tin hồi phục có `[Canh gác]` và `hồi phục`.
- **State:** JSON; ghi file tạm cùng thư mục rồi `rename`; tự tạo thư mục cha; file hỏng thì coi như rỗng.
- `export function guiTelegram(text)`:
  - Có biến `CANH_DRY_SEND` → nối 1 dòng JSON `{"at","text"}` vào file đó, trả `true`.
  - Không có → `spawnSync("bash", [<gốc>/tools/tg.sh, "notify", text], { timeout: 15000 })`, trả `status === 0`.
- **CLI:** `node tools/itops/canh-tick.mjs [--once] [--json]`; cờ lạ → exit 2; còn lại exit 0.
  - Biến môi trường: `CANH_TICK_FILE`, `CANH_HOUSE_URL`, `CANH_STATE_FILE`, `CANH_NOW`, `CANH_DRY_SEND`.
  - In 1 dòng tóm tắt; `--json` in JSON kết quả trên dòng cuối.
  - Chặn CLI tự chạy khi bị import: so **realpath** của `process.argv[1]` với `fileURLToPath(import.meta.url)` (TMPDIR macOS là symlink).

## Sửa `tools/itops/sre-daemon.mjs`
1. Thêm `import { canhTick } from "./canh-tick.mjs";` cạnh các import `./…` hiện có.
2. Trong `runSreCycle`, sau Bước 3 (heal dịch vụ, recheck) và trước Bước 4 (idle):
   ```js
   // Bước 3b (p35): canh tick + House Telegram, 1 lần/sự cố. Lỗi không được làm hỏng vòng SRE.
   try {
     const canh = await canhTick();
     for (const g of canh.gui) actionsTaken.push(`Canh gác ${g.nguon} ${g.loai} (gửi ${g.ok ? "ok" : "lỗi"})`);
   } catch (err) {
     recordAction(state, "CANH_TICK", "fail", err.message);
   }
   ```
3. Không dùng `notifyTelegramIfCritical` cho việc này: hàm đó trả `true` cả khi `tg.sh` lỗi, nên chống lặp sẽ sai.

## `tools/itops/canh-tick.test.mjs` (`node:test`)
- Import `./canh-tick.mjs` theo đường tương đối. Mọi file trong `os.tmpdir()`. **Luôn bơm `notify` giả** (hoặc đặt `CANH_DRY_SEND` khi gọi CLI); không để chạy tới `tools/tg.sh`. House giả bằng `node:http` trên `127.0.0.1:0`.
- Tối thiểu: tick cũ báo 1 lần rồi hồi phục; House hỏng liên tục > 30 phút mới báo; gửi hỏng thì thử lại sau 10 phút.

## Bản đồ
- `map/phong-ban/may-launchd.md` mục "SRE daemon": thêm 1–2 dòng:
  - canh gác `tools/itops/canh-tick.mjs`: tick im > 30 phút, hoặc House polling/connected hỏng liên tục > 30 phút → Telegram 1 lần/sự cố + báo hồi phục;
  - trạng thái `.agents/state/canh-tick.json`; thử bằng `CANH_*` + `CANH_DRY_SEND`.
- Đổi `cap_nhat`.

## Acceptance (đo được)
- [ ] `node tools/night/checks/check-p35-sre-canh-tick-2711.mjs` → `KẾT LUẬN: PASS` (bộ kiểm tự chạy test của bạn trên bản chép cạnh `tg.sh` giả)
- [ ] `node --check tools/itops/sre-daemon.mjs` sạch; `python3 tools/map-lint.py map` xanh
- [ ] `git diff tools/itops/sre-daemon.mjs` chỉ có dòng import + khối Bước 3b (dán vào RESULT.md)
- [ ] Không gửi Telegram thật, không chạy sre-daemon, không restart; không đụng file ngoài `write_scope`
- [ ] RESULT.json đúng hợp đồng; RESULT.md có mục **Lệch spec**

## Điều kiện dừng
- Bộ kiểm có khoá FAIL vì chính bộ kiểm sai → dừng, `status=blocked`, ghi rõ mục nào, vì sao; không sửa bộ kiểm.

## Chạy thật (quản lý làm SAU khi verify xanh; restart dịch vụ = R3a; DSH KHÔNG làm mục này)
1. Thử khô trên dữ liệu thật, không gửi:
   ```bash
   CANH_DRY_SEND=$(mktemp) CANH_STATE_FILE=$(mktemp -d)/c.json node tools/itops/canh-tick.mjs --once --json
   ```
   Kết quả phải là `tick.ok` và `house.ok` đều `true`, `gui=[]`.
2. Nạp code mới: `launchctl kickstart -k gui/$(id -u)/com.sokinl.sre-daemon`. Sau 2 phút:
   - `tail -5 .agents/logs/sre-daemon.log` không có `Lỗi chu kỳ`;
   - `.agents/state/canh-tick.json` đã có.
3. Lùi: `git checkout tools/itops/sre-daemon.mjs` (hoặc bỏ 2 chỗ sửa), rồi kickstart lại như bước 2.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); diff `sre-daemon.mjs`; lệch spec; rủi ro; việc tiếp theo.
