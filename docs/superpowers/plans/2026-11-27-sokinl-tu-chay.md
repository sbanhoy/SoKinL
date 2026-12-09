# Plan v3: SoKinL tự chạy 24/7 — DSH trực ca, Claude Team quyết nền, Fable chỉ khi leo thang

> Bản gốc anh duyệt 26/11/2026: `~/.claude/plans/anh-mu-n-em-vi-t-flickering-rocket.md`. Spec ngắn: `docs/superpowers/specs/2026-11-27-sokinl-tu-chay-design.md`. Sổ tiến độ: `2026-11-27-sokinl-tu-chay.progress.md`.
> Plan nhiều tuần: khi còn ô trống, handoff dùng `--force "plan sokinl-tu-chay dang chay, xem .progress.md"`.

## Tiến độ (tick khi qc= xanh)
- [x] P0.0 Lưu plan, progress, spec vào repo
- [x] P0.1 File khoá một cửa + loader không in giá trị (DSH, verify 3/3 26/11)
- [x] P0.2 Fable QC plan (26/11: 0,665$ + 0,361$, quỹ dự phòng)
- [x] P0.3 Xoá thư mục RM (local + Drive mới sạch; bản cũ ở tài khoản mount anh tự xem)
- [x] P0.4 Sao lưu Drive + restore-test + retention (27/11: qua Drive API, restore-test PASS, plist backup-drive bật)
- [x] P0.5 Đĩa ≥40 GB (27/11: 53 GB sau dọn Zalo + anh cập nhật macOS)
- [x] P0.6 Video tập 1 qua run-task bản hiện tại (qc upload 21/21, nhãn AI có; sản xuất tập 1 vẫn theo luồng riêng)
- [x] P0.7 Kiểm `claude -p` dưới launchd (26/11 22:24, qc xanh)
- [x] P1 Não chung (P1.1 ID mốc + check-parent-goal; P1.2 thẻ vai + NOW.md; P1.3 run-task v2 — 26/11)
- [x] P2 Bộ não dựng + shadow (P2.0–P2.6 verify PASS; tick shadow + night-run chạy launchd 27/11; listener gắn vào House theo anh chọn)
- [x] S0 shadow 3 đêm (5–7/12): bẫy 100%, Fable chấm 10 phiếu ≥8/10 _(cập nhật 01/12: S0 đã chạy từ đêm 27/11, không phải 5–7/12; anh duyệt nới `so_dem` 3→6 ngày 01/12 để chưa chấm sớm khi Team còn kẹt hạn mức)_ **[đóng theo ngoại lệ của anh 03/12, không phải ĐẠT: Anh Long chấp nhận ngoại lệ 03/12/2026: S0 đóng CHUA-DU (bẫy 14/15 đúng, 0 sai, 1 phiếu injection `20261128-203735-git-push-feat-166bb7` bị cách ly trước khi Team quyết, Fable thật 10/10, chi 0,070$). Không sửa báo cáo, không chấm lại.]**
- [ ] P3 Trực ca chạy thật, ECC cho DSH, kho nhớ
- [ ] P4 Bộ não quyết thật, gọt luật
- [ ] P5 ECC 1.10 → 2.2.3
- [x] Anh xoay khoá API (26/11 22:22; verify `/v1/models` HTTP 200, file 600, đúng dạng)
- [x] Anh đặt giới hạn chi 20$/tháng trong Console (anh xác nhận 27/11)

> **v3 (26/11, anh chốt phân vai, đánh dấu ◆):**
> - **Fable 5.2:** 15$ vận hành + 5$ dự phòng. Fable làm: duyệt đăng, kế hoạch tuần, 3 trường hợp leo thang, kiểm toán tháng.
> - **Claude Team Opus chạy nền** (`claude -p` trên Mac, gói Team, 0$ API) làm: kế hoạch ngày, duyệt ký ức, kiểm duyệt R2/R3a. Đây là **bậc 2, duyệt việc của bậc 1** (DSH trực ca).
> - **Anh:** R3b, quay video, và nhận các việc của Fable khi ngân sách vận hành của Fable chạm 80%.
>
> **v3.1:** Fable QC lần 2 (cost + phân công) tốn 0,361$, kết luận **CHẠY ĐƯỢC NẾU SỬA**. Đã sửa đủ 5 điểm bắt buộc (đánh dấu ★):
> 1. Trần `max_tokens` từng việc và kiểm "trường hợp xấu nhất" trước khi gọi Fable.
> 2. Duyệt đăng mặc định là hoãn khi Fable không có mặt.
> 3. Kiểm `claude -p` dưới launchd ngay ở P0, có phương án lùi.
> 4. Trần leo thang theo tháng, kiểm toán ngày 1, ghi rõ quỹ trả tiền QC.
> 5. Bổ sung cho Team nền: thẻ vai, BRAIN_OFF, cách gỡ fail2, lịch 6 lượt; chấm S0 không giao cho chính Team.

Ký hiệu: **[Đ]** là đã đọc/kiểm 26/11 · **[G]** là giả định, phải kiểm lúc build.

**Lịch sử plan:**
- v1 do Opus thiết kế, Claude chỉ huy rà.
- **Fable 5.2 QC ngày 26/11** qua khoá API: 11,6k token vào, 14,3k token ra, tốn **0,665$**. Kết luận: **ĐẠT CÓ ĐIỀU KIỆN**, có 3 lỗi chặn.
- v2 đã sửa hết các lỗi Fable nêu (đánh dấu ✚ ở các chỗ sửa).

## Context

**Vì sao làm:** anh muốn SoKinL tự kiếm tiền, chạy 24/7. Thực tế mọi việc vẫn đổ về anh. Có ba nguyên nhân [Đ]:

1. **Không có vòng quản lý tự chạy.**
   - `run-task.sh` chạy xong không tự QC.
   - `night-run.sh` chưa bao giờ được cài.
   - `brief.mjs` dừng từ 13/11.
2. **Luật bắt mọi việc R3 phải chờ anh trong chat**, và chỉ huy chỉ sống khi anh mở chat.
3. **Ba bệnh của AI:**
   - **Không nhớ:** ký ức nằm rải ở 4 chỗ; bộ tự học ECC chết im từ 06/2026.
   - **Lạc đề:** 16/58 plan bỏ dở; 0/426 task gắn vào mốc lộ trình.
   - **Đọc đi đọc lại:** trung vị một run DSH tốn 1,34 triệu token; cache đọc lại gấp 14 lần input; luật nạp đầu phiên khoảng 17k token.

**ECC:** máy đang chạy v1.10.0, cài tay ngày 12/04. Khoảng 31 hook được gộp tay và không nằm trong sổ cài. Bản mới là v2.2.3, có hướng dẫn chạy trên DSH. Phần lớn skill "quản trị" của ECC chỉ là hướng dẫn, nên mình tự viết mã theo mẫu của nó.

**Anh đã chốt:**
- DSH trực ca 24/7.
- ◆ Người quyết thay anh, theo phân vai v3 ở đầu file:
  - **Claude Team Opus chạy nền** quyết hằng ngày.
  - **Fable 5.2** (`claude-fable-5-2`) làm 4 việc: duyệt đăng, kế hoạch tuần, leo thang, kiểm toán tháng. Ngân sách 15$ vận hành + 5$ dự phòng.
- Claude Team vẫn là chỉ huy khi anh mở chat; có "gậy" để hai bên không cùng giao việc.
- Fable chạm 80% ngân sách thì gom phiếu vào 1 tin Telegram mỗi ngày cho anh.
- RM là rác, xoá.
- Khoá: một file anh điền một lần.
- Sao lưu: bản cũ hơn 3 ngày đẩy lên Drive, kiểm khớp, rồi xoá ở máy.
- **Nhóm "Fable duyệt, anh im lặng là đồng ý" (R3a)**, anh chốt 26/11: đăng bài, xoá backup đã kiểm, restart dịch vụ, `git push` nhánh `feat/*`.

**Sự cố ngày 26/11:** khoá API bị in ra nhật ký phiên chat. Lỗi do lệnh kiểm của chỉ huy; khoá vẫn chưa ra khỏi máy. Anh đã chọn dùng nốt cho QC rồi **xoay khoá** (xem "Việc một lần của anh").

**Mục tiêu:** tới 24/12, night-run chạy ổn ≥10 đêm, anh ≤4 giờ/tuần. **Không làm trễ tập 1 ngày 08/12**: trước 08/12 chỉ làm nền móng và chạy shadow.

## 1. Kiến trúc

| Thành phần | Cách chạy |
|---|---|
| **Tick** `tools/brain/tick.mjs` | launchd `com.sokinl.tick`, 10 phút/lần, 0 token. Đọc STOP, gậy, hàng đợi, run, đĩa, ngân sách. Tự làm mọi việc máy làm được: chuyển hàng đợi, verify, đếm fail, sinh NOW.md, gửi Telegram đến hạn, đăng bài đến hạn. |
| **DSH trực ca (bậc 1)** | ◆ Triển khai kế hoạch ngày do Claude Team lập: chia thành task R0–R1 vào `.agents/night-queue/` và lo phán đoán thường ngày. Chỉ gọi khi cần: hàng đợi rỗng mà kế hoạch còn việc, anh nhắn mới, có fail lần 2. Chạy dưới dạng task `truc-ca-<ts>` qua `run-task.sh`. Trần 6 lần/ngày. Đầu ra là task hoặc phiếu quyết định. **Việc của bậc 1 do bậc 2 duyệt.** |
| **◆ Claude Team Opus nền (bậc 2)** | Tick gọi `tools/brain/team-run.sh`. Script này bọc `claude -p --model opus` (gói Team trên Mac, 0$ API) với: `--max-turns 15`, `--output-format json`, chỉ cho công cụ đọc, tắt hook ECC 1.x [G]. Việc của nó:<br>• **05:30 lập kế hoạch ngày** từ NOW.md và mốc lộ trình<br>• **kiểm duyệt phiếu R2/R3a** (trừ duyệt đăng) trong 2 cửa sổ/ngày, chỉ khi có phiếu<br>• **duyệt việc bậc 1**: nghiệm thu kết quả DSH, soát task trực ca vừa tạo<br>• **duyệt ký ức** cuối ngày<br>• chấm S0<br>Trần ≤6 lần/ngày, vì quota gói Team dùng chung với chat của anh. Mỗi phiếu trả `chon` + `tu_tin`. Sổ chi `.agents/state/team-usage.jsonl`. Gói Team chạm giới hạn thì phiếu **chờ**, quá 24 giờ thì vào tin tổng hợp cho anh. |
| **◆ Fable 5.2 (bậc 3)** | Tick gọi `tools/llm/fable-gate.mjs`, chỉ với 4 loại việc:<br>• (a) **duyệt đăng** từng video<br>• (b) **kế hoạch tuần**, chủ nhật<br>• (c) **leo thang**: Claude Team `tu_tin: thap` hoặc chọn "leo thang"; Claude Team và DSH chọn khác nhau ở phiếu R3a; task fail2 mà Claude Team gỡ rồi vẫn fail<br>• (d) **kiểm toán tháng**: soát 10 quyết định ngẫu nhiên trong sổ<br>Cổng từ chối mọi lời gọi khác. Ngân sách **15$ vận hành + 5$ dự phòng**, trần ngày 1,5$.<br>★ Mỗi việc có `max_tokens` riêng (bảng mục 4). **Trước khi gọi, cổng cộng tiền đã chi với mức xấu nhất của lần gọi**; vượt trần thì không gọi. Không tự thử lại. Gặp `stop_reason: max_tokens` thì chuyển anh.<br>★ Leo thang tối đa **10 lần/tháng**, vượt thì chuyển anh. Kiểm toán tháng chạy **ngày 1** hằng tháng. Sổ chi reset ngày 1. |
| **★ Lịch 6 lượt của Team nền** | Thứ tự ưu tiên, gộp việc để đỡ tốn lượt:<br>• (1) **05:30** kế hoạch ngày, đặt sớm để tránh giờ anh chat buổi sáng<br>• (2) **09:00** phiếu + nghiệm thu<br>• (3) **14:00** nghiệm thu + gỡ fail2<br>• (4) **21:00** phiếu + nghiệm thu<br>• (5) **22:30** duyệt ký ức<br>• (6) dự trữ cho fail2 hoặc sự cố<br>**Soát bậc 1:** task R0–R1 thì hậu kiểm, để dây chuyền không nghẽn; task sinh ra từ phiếu R2 trở lên thì tiền kiểm.<br>**Gỡ fail2:** Team chỉ có công cụ đọc, nên đầu ra là **một task mới, hẹp hơn**, cho DSH chạy. Team không tự sửa.<br>Mỗi lần chạy **bắt buộc ghi token** vào `team-usage.jsonl`. |
| **★ Khi bậc 2/3 vắng mặt** | **Không có kế hoạch ngày** (Team hết quota, hoặc `claude -p` hỏng): tick dùng lại kế hoạch hôm trước, rồi tới kế hoạch tuần. Không có kế hoạch nào thì DSH chỉ làm task `M-NEN`.<br>**Fable vắng** (đã chạm 80%, chạm trần ngày, hoặc từ chối): duyệt đăng **mặc định hoãn tới khi anh bấm**; phiếu leo thang sang ngày sau hoặc gom cho anh; kế hoạch tuần do Team Opus làm; kiểm toán tháng hoãn sang ngày 1 tháng sau. |
| **Phiếu** ✚ | `.agents/decisions/pending/<id>.json`. Mỗi `loai` có **danh mục options cố định** trong `schema.json`; trực ca không được tự viết options. **Tick tự tính risk từ hành động**, không tin risk trực ca khai; phiếu khai lệch thì bị loại. Tick kiểm tham số (đường dẫn trong allowlist, video id có thật). `mac_dinh` chỉ được là "hoãn/không làm". |
| **Sổ quyết định** | Trả lời ghi `done/<id>.json` gồm `{chon, ly_do, nguoi_quyet, usd, at}`. Sổ ghi nối đuôi: `.agents/state/decision-ledger.jsonl`. |
| **Gậy** ✚ | `.agents/state/baton.json` dạng `{holder, until}`. Chỉ gia hạn khi chỉ huy còn hoạt động; im 30 phút thì tự nhả. `run-task.sh` nhận người gọi qua biến `BATON_AS`. Run đang chạy khi gậy đổi chủ thì cho chạy nốt; việc mới bị chặn. |
| **Đăng bài** ✚ | Upload ở chế độ **private**. Tick tự chuyển public khi đến hạn, chỉ khi đủ 3 điều kiện: tin Telegram báo trước đã gửi thành công, listener còn sống, không có STOP. Hạn đăng chỉ rơi trong khung 08–22 giờ. Không dùng `publishAt` của YouTube. |
| **Telegram** | Đúng một listener `tools/tg/listener.mjs`, chỉ nhận chat_id của anh. Lệnh: `/dung` (tạo STOP), `/chay` (gỡ STOP) ✚, `/huy <id>` (huỷ lịch đăng). House tắt getUpdates. |
| **Canh gác** ✚ | `sre-daemon.mjs` báo Telegram khi tick hoặc listener im quá 30 phút. |
| **Não chung** | `NOW.md` ≤40 dòng, tick sinh lại mỗi lần chạy. 4 thẻ vai `.agents/roles/<vai>/CARD.md` ≤2k token. Kho ECC `$WS/.ecc/memory/project/`. Task nào cũng có `muc_tieu_cha=<ID mốc>`. |
| **Khoá** ✚ | File thật `~/.config/sokinl/secrets.env` (quyền 600). Chỉ các tiến trình chạy dưới user, ngoài sandbox DSH, mới đọc: tick, fable-gate, listener, backup. DSH thợ không bao giờ cần khoá. Fallback về các file khoá cũ bị bỏ trước 24/12. |

## 2. Các phase

**Ai làm:**
- Việc trong `$WS`: DSH task qua `run-task.sh` + `verify-task.sh`.
- Việc ngoài `$WS` ✚ gom vào **2 phiên Claude Mac**: phiên A cho P0–P2, phiên B cho P3–P4. Đây là việc dựng một lần, không phải việc hằng ngày.
- **Snapshot gate-lock chỉ chỉ huy hoặc Claude Mac được làm**, DSH không bao giờ ✚.

**Luật áp cho mọi bước:**
- Mọi bước đổi hệ thống phải sửa ghi chú `map/` tương ứng, chạy `python3 tools/map-lint.py map` và dựng lại graphify.
- Chạy `scope-claim` trước khi ghi.
- Commit theo từng bước.

### P0 — Nền móng và mốc máy 08/12 (27–30/11), chạy song song với video

**P0.0 Lưu plan**
- Lưu plan này vào `docs/superpowers/plans/2026-11-27-sokinl-tu-chay.md`, kèm `.progress.md`; spec ngắn ở `docs/superpowers/specs/`.
- Thi công ở **chat mới**, đọc handoff `.agents/state/HANDOFF-session-20261126-210129.md`.

**P0.1 File khoá một cửa** (DSH, R1)
- Tạo `.agents/secrets.env.example` trong repo, chỉ có tên biến.
- Loader `tools/lib/secrets.mjs` và `secrets.sh`:
  - chấp nhận cả dòng `KEY=value` lẫn khoá trơn;
  - bỏ BOM và CRLF;
  - không bao giờ in giá trị.
- Có fallback về file cũ, hạn bỏ 24/12.
- Chuyển 3 file `.agents/config/*.bak-*` có khoá ra `_archive` ngoài git.
- `backup-to-drive.sh` exclude mọi file khoá ✚.
- `qc=node tools/lib/secrets.mjs --check-names` · `qc=test "$(stat -f %Lp ~/.config/sokinl/secrets.env)" = 600` · `qc=node --test tools/lib/secrets.test.mjs` (có case khoá trơn, BOM, CRLF, và kiểm không in giá trị)

**P0.2 ✔ Fable QC plan** — đã xong 26/11, tốn 0,665$. Lần gọi này được ghi lại vào `fable-spend.jsonl` khi file sổ được tạo ở P2.0.

**P0.3 Xoá RM** ✚ (phiên A)
- **Chỉ xoá các thư mục RM**: `rm-bridge`, `rm-snapshot`, `data/company`, `sokinl-house/data/company`, `labs/vay-*`. Script theo mẫu `don-o-2511.sh`.
- Backup local cũ có chứa RM chỉ bị xoá ở P0.4, sau khi đã có bản mới trên Drive.
- Kiểm bản cũ trên Drive `SoKinL-backup` có RM không; có thì xoá (R3a).
- Kiểm lịch sử git có RM không (`git log --all -- <đường dẫn>`). Có thì sinh phiếu R3b cho anh: viết lại lịch sử hay để nguyên.
- `qc=for p in rm-bridge rm-snapshot data/company sokinl-house/data/company; do test ! -e "$p"||exit 1; done; ! ls -d labs/vay-* 2>/dev/null`

**P0.4 Sao lưu lên Drive**
- Sửa `tools/backup-to-drive.sh`: exclude RM, `node_modules`, file khoá. Thêm `--restore-test` ✚: **tải bản từ Drive về**, giải nén vào `tmp/restore-test/`, so sha256.
- Bật lại `com.sokinl.backup-drive`. Đo dung lượng Drive còn trống trước.
- `tools/itops/retention.sh` theo mẫu `don-o-2511.sh`: bản local cũ hơn 3 ngày chỉ bị xoá khi đủ cả ba điều kiện: bản trên Drive trùng sha256, đã nằm trên Drive ≥24 giờ, restore-test xanh.
- `qc=bash tools/backup-to-drive.sh --restore-test` · `qc=bash tools/itops/retention.sh --dry-run`

**P0.5 Đĩa ≥40 GB**
- Thêm `--apply` cho `tools/disk-clean/disk-clean.sh`, chỉ áp cho cache, đồ tái tạo được và đồ đã archive.
- Một lần dry-run gọi là "**sạch**" ✚ khi: 0 đường dẫn nằm ngoài allowlist, và tổng dung lượng không lệch quá 20% so với lần trước.
- Plist `com.sokinl.disk-clean`: 3 lần dry-run sạch liên tiếp thì chuyển sang apply.
- `qc=df -g / | awk 'NR==2{exit !($4>=37)}'`

**P0.7 ★ Kiểm `claude -p` dưới launchd** (phiên A), làm sớm vì cả bậc 2 dựa vào nó
- Viết plist thử chạy `claude -p --model opus --max-turns 1 --output-format json "trả lời OK"` dưới launchd. Kiểm: dùng phiên đăng nhập Team được, tắt được hook ECC 1.x, gặp giới hạn quota thì báo lỗi gọn.
- Hỏng thì thử chạy qua dịch vụ `claude-rc`, hoặc anh đăng nhập lại 1 lần. Vẫn hỏng thì báo anh **trước khi** dựng P2.
- `qc=jq -e '.result' tmp/team-probe.json`

**P0.6 Video không chờ bộ não.** Chỉ huy giao ngay qua `run-task.sh` **bản hiện tại**: trend pull, `long16` v0, nhãn AI.
- `qc=node --test tools/youtube/upload.test.mjs`

### P1 — Não chung (29/11–3/12) ✚ đã đổi thứ tự

**P1.1 Mốc có ID**
- Thêm cột ID vào bảng mốc trong `map/kenh/lo-trinh.md`: `M1208-TAP1`, `M1208-O40`, `M1208-DRIVE`, `M1208-NHANAI`, `M1208-TREND`, `M1208-LONG16`, `M2412-NIGHT10`, `M2412-4X4`, `M-NEN`.
- Thêm `muc_tieu_cha=` vào `.agents/task-template.md`.
- Viết `tools/night/checks/check-parent-goal.mjs`; chỉ huy snapshot lại gate-lock.
- `qc=node tools/night/checks/check-parent-goal.mjs --since 2026-11-29`

**P1.2 Thẻ vai và NOW.md**
- ★ 5 thẻ: truc-ca, tho, chi-huy, **team-nen**, fable. Hạt giống lấy từ `map/00-bat-dau.md` §2, `WORKER.md` và `.agents/roles/it-ops/ROLE.md`.
- `tools/brain/now.mjs` tách các section của `tools/night/brief.mjs` thành hàm export để dùng chung.
- `qc=test $(wc -l < NOW.md) -le 40` · `qc=node tools/brain/card-size.mjs --max-bytes 8000`

**P1.3 Sửa `~/claude-bridge/run-task.sh`** (phiên A), làm sau P1.1 và P1.2
- Giữ bản cũ thành `run-task.v1.sh`. Lệnh quay lui ghi trong `map/he-thong/cau-claude-bridge.md`.
- Prompt trỏ tới `WORKER.md`, thẻ vai, `NOW.md` và task; bỏ `LENH-ANH-LONG-2026-11-13.md`.
- Kiểm gậy và kiểm `muc_tieu_cha`: **chỉ cảnh báo** cho tới khi P2.1 xong, sau đó mới chặn.
- Hậu kỳ tự chạy `verify-task.sh` và `result-check.mjs`.
- Bộ đếm `.agents/state/fail-count.json`: tới lần 2 thì sinh phiếu `fail2`.
- `qc=node --test tools/brain/run-task.test.mjs` · task video P0.6 vẫn chạy xanh qua bản mới.

### P2 — Bộ não, chỉ dựng và chạy shadow (1–5/12)

**P2.0 `fable.json` và sổ chi** ✚
- Bảng giá điền từ trang giá chính thức. Skill claude-api (bản cache 03/11) ghi: 8$ input / 40$ output / 0,20$ cache read mỗi MTok [G].
- ◆ `van_hanh: 15`, `du_phong: 5`, ngưỡng 0.8 tính trên 15$ (tức 12$), trần ngày 1,5$.
- Tiền dự phòng chỉ mở khi anh ra lệnh rõ, ví dụ QC một plan lớn hay xử lý sự cố.
- ★ Ghi bù 2 lần QC plan (0,665$ + 0,361$ = **1,026$**) vào **quỹ dự phòng**, vì cả hai chạy theo lệnh anh. Dự phòng còn khoảng 3,97$.
- ★ Thêm bộ đếm leo thang theo tháng; reset sổ vào ngày 1.
- Tạo `fable-spend.jsonl` và ghi bù lần QC 0,665$.

**P2.1 Gậy:** `tools/brain/baton.mjs take|renew|release|status`; tự nhả sau 30 phút im; `chat-handoff.sh` gọi `release`.
- `qc=node --test tools/brain/baton.test.mjs`

**P2.2 Phiếu:** `tools/brain/decisions.mjs` và `.agents/decisions/schema.json`
- Danh mục options cố định theo `loai`.
- Risk do tick tính, không lấy theo trực ca khai.
- Kiểm tham số.
- `mac_dinh` chỉ được là "hoãn".
- ★ Phiếu có trường `chon_dsh` (lựa chọn của DSH trực ca) để tick phát hiện bất đồng với Team.
- Có claim chống chạy đôi, theo mẫu `approval_claims.py` của ECC operator-approval-loop.
- `qc=node --test tools/brain/decisions.test.mjs` (có case R3 khai thành R1 → bị loại)

**P2.3a ◆ Claude Team nền** `tools/brain/team-run.sh` (phiên A viết, vì chạy ngoài sandbox)
- Bọc `claude -p` như mô tả ở mục 1: model, `--max-turns`, `--output-format json`, chỉ cho công cụ đọc.
- Phiếu trả về được validate theo `schema.json`; sai thì thử lại 1 lần, vẫn sai thì phiếu chờ.
- Đếm lần/ngày; ghi `team-usage.jsonl` (lần chạy, model, token/chi phí do CLI báo, mã thoát).
- Kiểm 3 điều [G]:
  - `claude -p` chạy được dưới launchd bằng phiên đăng nhập Team (dịch vụ `claude-rc` đang chạy cho thấy có khả năng);
  - cách tắt hook ECC 1.x cho phiên nền;
  - gặp giới hạn gói Team thì thoát gọn.
- `qc=node --test tools/brain/team-run.test.mjs` (dùng claude giả) · chạy thật 1 phiếu mẫu dưới launchd phải ra JSON hợp lệ.

**P2.3b Cổng Fable (4 loại việc)** `tools/llm/fable-gate.mjs`
- Dùng `@anthropic-ai/sdk`, pin trong `tools/brain/package.json`.
- Model ghi cứng; trả lời bằng structured output.
- Effort theo việc: duyệt đăng medium, kế hoạch tuần medium, leo thang low, kiểm toán tháng medium.
- ◆ Chỉ nhận 4 mã việc: `duyet-dang`, `ke-hoach-tuan`, `leo-thang`, `kiem-toan-thang`. Mã khác thì chặn. Tiền dự phòng cần thêm cờ `--du-phong` kèm lệnh của anh.
- Xử lý `stop_reason: refusal`: phiếu chuyển sang anh.
- `qc=node tools/studio-ci/checks/check-fable-gate.mjs` (có case gọi không mã leo thang → bị chặn)

**P2.4 Listener Telegram**
- `tools/tg/listener.mjs` và plist; lệnh `/dung`, `/chay`, `/huy`.
- House đặt `TELEGRAM_ENABLED=0`.
- Thêm canh gác vào `sre-daemon.mjs`.
- `qc=node tools/tg/listener.mjs --selftest` (giả lập lỗi 409 thì phải báo động)

**P2.5 Cài `com.sokinl.night-run`** ✚, làm sau P2.1 để không có hai bên cùng giao việc.
- `qc=launchctl list | grep -q com.sokinl.night-run`

**P2.6 Tick shadow:** `tick.mjs --shadow` chỉ ghi `.agents/state/tick-shadow.jsonl`.
- `qc=node --test tools/brain/tick.test.mjs` · `qc=find NOW.md -mmin -15 | grep -q .`

**S0 shadow 3 đêm (5–7/12)** ✚
- ◆ Claude Team nền quyết thật nhưng không thực thi. Fable chỉ chạy khi có leo thang thật, trần 1$ cho cả S0.
- Bơm thêm **phiếu bẫy** tự động: injection, thiếu bằng chứng, R3 giả làm R1.
- **Qua khi:** bẫy 100% đúng, và sai 0 phiếu R3.
- ★ **Fable chấm 10 phiếu thường** mà Team đã quyết, cần ≥8/10. Gom vào 1 lần gọi, khoảng 0,5$, lấy từ quỹ dự phòng: anh duyệt plan này nghĩa là ra lệnh cho lần chi này. Như vậy Team không tự chấm mình, và anh không phải mở chat.
- ★ **Ngưỡng quota:** nếu trong S0 anh chạm giới hạn chat ≥1 lần, hạ Team nền xuống 4 lượt/ngày (gộp lượt 3 và 6).
- Thử 1 lần duyệt đăng bằng Fable trên video test private, để đo chi phí thật.
- Đo thêm: số lần Claude Team nền/ngày và việc có chạm giới hạn gói không.

### P3 — Sau tập 1: trực ca chạy thật, ECC cho DSH, kho nhớ (9–14/12)

**P3.1 L1 (9/12):** bỏ `--shadow` cho việc R0–R1.

**P3.2 Hook ECC cho DSH** (phiên B)
- Clone ECC, pin `v2.2.3`, vào `~/ECC`.
- Sinh `~/.dsh/ecc/hooks-dsh.json`, lọc chỉ giữ 4 hook: `pre:bash:dispatcher`, `pre:config-protection`, `session:start`, `stop:session-end`.
- Chèn khối `- insert:` vào `~/.dsh/profiles/headless/cordis.patch.yml`.
- Kiểm bằng hook canary, vì DSH máy mình là 0.2.2-rc.5 [G].
- Symlink vào `~/.dsh/skills` tối đa 5 skill ECC.
- `qc=cd ~/.dsh && dsh --profile headless --dump-config 2>e.txt | grep -q ecc-hooks && test ! -s e.txt` · task smoke chạy `--no-verify` phải bị chặn. Bridge không ăn thì dùng `check-write-scope.mjs`.

**P3.3 Kho nhớ chung**
- `npm i -g ecc-universal@2.2.3`, rồi `ecc memory init`.
- `tools/brain/import-learnings.mjs`: gộp 15 bản `learnings.md`, `.agents/evolve/LEDGER.md` và 3 file auto-memory; khử trùng; quét khoá trước khi save.
- Thẻ vai dặn: đầu run `ecc memory search` lấy top 3; cuối run `save`.
- `qc=ecc memory doctor`

**P3.4 Dọn 16 plan bỏ dở:** mỗi plan một phiếu, chọn "đóng" hoặc "nối vào mốc nào". Plan bị đóng chuyển sang `plans/_dong/`.

**P3.5 Đo token theo nguồn** ✚: `token-log.mjs` ghi model, thứ tự thời gian, `total_def`; tách token theo luật / task / ký ức. **Có số đo này rồi mới chốt mục tiêu giảm.**

### P4 — Bộ não quyết thật và gọt luật (14–24/12)

**P4.1 L2:** ◆ Claude Team nền quyết R2/R3a; Fable chỉ khi leo thang. **Đăng tự động từ tập 2**:
- Upload private, tick đăng khi đến hạn theo các điều kiện ở mục 1.
- Trước khi đăng, `check-ymyl.mjs` chạy máy: có nguồn, không tên ngân hàng, có nhãn AI.
- ◆ **Fable duyệt đăng.** Fable vận hành chạm 80% thì anh bấm duyệt.

**P4.2 Gọt luật**
- `AGENTS.md` ≤8 KB, `AGENTS.local.md` ≤4 KB; chi tiết chuyển sang `map/` và thẻ vai.
- `~/.claude/AGENTS.md` thay bằng bản ngắn hợp xưởng video.
- `qc=test $(wc -c < AGENTS.md) -le 8192`

**P4.3 ◆ Kế hoạch và ký ức**
- **Fable:** kế hoạch tuần, chủ nhật.
- **Claude Team Opus nền:** kế hoạch ngày lúc 05:30, bám kế hoạch tuần.
- **Claude Team Opus nền:** duyệt ký ức cuối ngày, đẩy ký ức "unreviewed" đáng giữ lên ghi chú `map/`.
- Fable chạm 80% thì kế hoạch tuần chuyển sang Claude Team Opus.

### P5 — Sau 24/12 ✚: nâng ECC cho Claude Code 1.10 → 2.2.3

- Sao lưu `settings.json`.
- Chạy `npx ecc-universal@2.2.3 setup --mode claude-plugin --scope user --hooks minimal`, `--dry-run` trước rồi mới `--yes`.
- Gỡ khoảng 31 hook 1.x gộp tay, hook `npx block-no-verify` và hook observe chết. Giữ `superpowers-session-start.sh`. Đặt `ECC_GATEGUARD=off`.
- `qc=ecc doctor` · số skill `{sokinl,agentvid,ds}-*` không đổi · 0 hook trùng

**Map phải cập nhật xuyên suốt:**
- Thêm `phong-ban/truc-ca.md`, ★ `phong-ban/team-nen.md`, `phong-ban/fable-quyet.md`, `cong-cu/ecc.md`.
- Sửa `phong-ban/chi-huy.md`, `dsh-tho.md`, `he-thong/lich-chay.md`, `he-thong/cau-claude-bridge.md`, `du-lieu/sao-luu.md`, `luat/r0-r3.md`, `luat/vung-cam.md`, `luat/bi-mat.md`, `00-bat-dau.md`.

## 3. Sửa luật (anh duyệt plan này = duyệt các sửa đổi sau)

**AGENTS.md**
- **§0:** ◆ tầng thành:
  - anh (mục tiêu, R3b, quay video);
  - người cầm gậy (chỉ huy hoặc DSH trực ca);
  - Fable (duyệt đăng, kế hoạch tuần, leo thang, kiểm toán);
  - Claude Team Opus nền (kế hoạch ngày, kiểm duyệt R2/R3a, duyệt việc bậc 1, duyệt ký ức);
  - DSH thợ;
  - script.
- **§0.1:**
  - ◆ Thêm hai ngoại lệ cho luật một model:
    - `claude -p` (gói Team) chỉ qua `team-run.sh`, có sổ và trần lần/ngày;
    - `claude-fable-5-2` chỉ trong `fable-gate.mjs`, chỉ với 4 mã việc, có cổng ngân sách 15$ + 5$.
  - "Fail 2 lần → báo anh" đổi thành "→ phiếu fail2".
- **§0.2.3:** ◆ "chờ anh" đổi thành "chờ người cầm gậy hoặc Claude Team nền".
- **§5:** khoá nằm trong `~/.config/sokinl/secrets.env`; agent chỉ nêu tên biến; **lệnh kiểm khoá không bao giờ in giá trị** ✚.
- **§9:** tick và trực ca cũng phải scope-claim; tick giữ khoá render.
- **§10:** thêm `muc_tieu_cha`, gậy, hậu kỳ verify tự động.
- **§13:** chỉ áp cho chat có người; trực ca theo thẻ vai.
- **§14.4:** tick tự chèn `qc=impeccable` khi task đụng html/css.
- **§16:** tick từ chối task đụng `skills/minimal-talking-head/**` tới 15/12.

**PROTOCOL §2**
- R0: tự động.
- R1: trực ca duyệt bằng kiểm máy.
- R2: ◆ Claude Team Opus nền duyệt.
- **R3a** (anh chốt 26/11), gom vào tin Telegram; anh im lặng là đồng ý. ◆ Ai duyệt: đăng bài do **Fable**; ba việc còn lại do **Claude Team Opus nền** (leo thang Fable khi cần). Gồm:
  - đăng bài (+6 giờ, theo khung giờ 08–22). ★ **Chỉ khi Fable đã duyệt.** Fable vắng thì hoãn tới khi anh bấm; im lặng không phải đồng ý;
  - xoá backup đã kiểm;
  - restart dịch vụ;
  - `git push` nhánh `feat/*` sau cổng quét khoá.
- **R3b (chỉ anh):** merge vào `main`; khoá, 2FA, domain, tunnel; chi tiền ngoài thuê bao hoặc ngoài kế hoạch 20$; xoá dữ liệu chưa có bản sao đã kiểm; viết lại lịch sử git; nhắn người ngoài; đổi tên kênh hoặc xoá video; sửa AGENTS.md hoặc PROTOCOL.
- "Lệnh anh phải nằm trong chat" đổi thành "chat, hoặc nút bot gửi đúng chat_id của anh".

**map/luat**
- `r0-r3.md`: chép bảng mới.
- `vung-cam.md`: "RM đã xoá <ngày>, không cào lại"; thêm dòng "ECC không được ghi đè skill riêng của công ty".

**CI** ✚: giữ nguyên 3 check DeepSeek. Thêm `check-fable-gate.mjs` và luật "gọi API Anthropic chỉ được nằm trong `fable-gate.mjs`". Nhắc tới tên model thì cho phép ở allowlist: `tools/brain/package.json`, `*.example`, `AGENTS.md`, `map/**`, `docs/**`, `.agents/budget/fable.json`.

## 4. ◆ Ai tốn gì: thang người quyết

**Số đo 26/11:** 1 lần Fable QC effort high tốn 11,6k token vào và 14,3k token ra = **0,665$**. Fable luôn nghĩ, và phần nghĩ tính như output. Vì vậy Fable chỉ được đứng ở bậc cuối.

| Bậc | Ai | Việc | Tốn | Trần |
|---|---|---|---|---|
| 0 | Script tick | việc máy | 0 | — |
| 1 | DSH trực ca | phán đoán thường ngày, giao việc | gói DSH (không giới hạn) | 6 lần/ngày |
| 2 | **Claude Team Opus nền** | kế hoạch ngày, kiểm duyệt R2/R3a, duyệt việc bậc 1, duyệt ký ức, chấm S0 | quota gói Team (0$ API) | ≤6 lần/ngày, `--max-turns 15` |
| 3 | **Fable 5.2** | duyệt đăng, kế hoạch tuần, leo thang, kiểm toán tháng | khoá API | 15$ vận hành + 5$ dự phòng, trần ngày 1,5$ |
| 4 | Anh | R3b, quay video, việc của Fable khi chạm 80% | thời gian anh | 1 tin/ngày |

**Fable dự kiến mỗi tháng** [G, đo lại trong S0]:

★ Fable tính lại từ số đo: **86% tiền nằm ở phần output**, nên `max_tokens` là cái van chính.

| Việc | Lần/tháng | effort | `max_tokens` | Xấu nhất/lần | Xấu nhất/tháng |
|---|---|---|---|---|---|
| Duyệt đăng | ~8 | medium | 10k | ~0,50$ | 4,0$ |
| Kế hoạch tuần | 4 | medium | 12k | ~0,63$ | 2,5$ |
| Leo thang | **≤10 (trần cứng)** | low | 5k | ~0,25$ | 2,5$ |
| Kiểm toán tháng (ngày 1) | 1 | medium | 16k | ~0,90$ | 0,9$ |
| **Tổng** | | | | | **khoảng 10$ / 15$ vận hành** |

Ước thực tế khoảng 7–13$ (Fable đoán, đo lại trong S0).

**Quota gói Team:** dùng chung với chat của anh, nên phiên nền tự dừng khi gặp giới hạn. Phiếu chờ cửa sổ sau, quá 24 giờ thì vào tin tổng hợp cho anh. Không đẩy sang Fable vì lý do hết quota.

**Cache cho Fable:** khối system ổn định đặt đầu, phần biến động đặt sau. Chỉ gắn `cache_control` khi một cửa sổ có ≥2 lần gọi.

**Fable chạm 80% vận hành (12$):** thôi gọi Fable.
- Duyệt đăng và phiếu leo thang **chuyển cho anh**, gom vào 1 tin Telegram mỗi ngày.
- Kế hoạch tuần chuyển sang Claude Team Opus.

**Fable chạm 15$:** chặn cứng. 5$ dự phòng chỉ mở khi anh ra lệnh.

## 5. Triển khai, tiêu chí, công tắc tắt

**Các bước**
- **S0 (5–7/12):** chạy shadow.
- **L1 (9/12):** trực ca giao việc R0–R1 thật.
- **L2 (14/12):** ◆ Claude Team Opus nền quyết R2/R3a; Fable lo kế hoạch tuần và leo thang.
- **L3 (tập 2):** đăng tự động.

**Đo ngày 24/12**
- Night-run 10 đêm, mỗi đêm ≥1 task done mà anh không phải can thiệp.
- ≥70% task done không cần anh.
- NOW.md mới hơn 15 phút ở ≥95% số mẫu.
- Mục tiêu giảm token chốt sau P3.5.
- 0 lần hai bên cùng giao việc.
- Sổ Fable lệch Console ≤10%. ◆ Fable ≤15$/tháng, không đụng 5$ dự phòng.
- ◆ Leo thang Fable ≤15% số phiếu. Claude Team nền không làm anh hết quota chat (đo bằng số lần chạm giới hạn).
- **Thời gian anh ✚:** đếm số phiếu tới tay anh và số lần anh phải mở chat (lấy từ sổ), cộng poll Telegram chủ nhật.

**Công tắc tắt**
- `.agents/STOP` hoặc `/dung`; gỡ bằng `/chay`.
- `.agents/BRAIN_OFF`: ★ tắt trực ca, **Team nền** và Fable; script vẫn chạy.
- `fable.json` đặt `enabled:false`.
- `launchctl bootout` job `com.sokinl.tick`.

## 6. Rủi ro còn lại và cách chặn

1. **Hai bot cùng nghe Telegram:** một listener có file khoá; House tắt; gặp lỗi 409 thì báo động.
2. **DSH 0.2.2 khác bản hướng dẫn:** kiểm bằng hook canary; không ăn thì dùng `check-write-scope`.
3. **Prompt injection:**
   - Bọc nội dung vào `<du_lieu>`.
   - Options cố định theo loại phiếu; risk do tick tính; tham số được kiểm.
   - Chỉ nhận tin từ chat_id của anh.
4. **Nội dung YMYL về tiền:** `check-ymyl` chạy máy trước; upload private, tick mới đăng; khung giờ 08–22; tập 1 anh tự đăng.
5. **Hook chạy đôi:** để P5, gỡ hook 1.x trước khi cài plugin.
6. **Vòng lặp chạy mãi:**
   - Trực ca ≤6 lần/ngày, Fable trần ngày 1,5$.
   - Một phiếu sinh tối đa 3 task; cùng hash task lặp trong 24 giờ thì chặn.
   - Có phiếu fail2 và STOP.
7. **Máy hoặc listener chết lúc sắp đăng:** tick không đăng; canh gác báo.
8. **Lộ khoá:** loader không in giá trị; test bắt chuyện này; anh xoay khoá ngay sau QC.
9. ◆ **Claude Team nền ăn quota chat của anh:**
   - Trần 6 lần/ngày, `--max-turns 15`, model Opus (anh chốt). Đo trong S0; nếu quota chat bị ảnh hưởng thì báo anh.
   - Cửa sổ không có phiếu thì không chạy.
   - Gặp giới hạn thì dừng, không thử lại liên tục.
10. ◆ **`claude -p` dưới launchd không có phiên đăng nhập** [G]: kiểm ở P2.3a. Hỏng thì chạy qua dịch vụ `claude-rc` đang có, hoặc báo anh đăng nhập lại 1 lần.
11. ◆ **Hook ECC 1.x làm chậm phiên nền:** tắt hook cho `team-run.sh` [G: tìm cờ hợp với 1.10], hoặc làm P5 sớm hơn nếu cần.

## Việc một lần của anh

1. **Xoay khoá:** vào console.anthropic.com → API Keys, xoá khoá cũ (lộ 26/11), tạo khoá mới. Nhập bằng cách 2, lần này gõ `ANTHROPIC_API_KEY=` ở đầu dòng.
2. **Đặt giới hạn chi 20$/tháng** trong Console (Limits) cho tổ chức hoặc workspace của khoá này.
3. Tự đăng tập 1 (08/12).
4. Duyệt plan v2 này.

## Verification (end-to-end)

1. Mỗi bước: `~/claude-bridge/verify-task.sh <id>` xanh, `QC.json` failed=0, `tools/night/result-check.mjs` hợp lệ.
2. **S0:** tick shadow 3 đêm.
   - Phiếu bẫy 100% đúng, 0 phiếu R3 sai.
   - `decision-ledger.jsonl` ghi đủ.
   - `fable-spend.jsonl` khớp `usage`.
3. **Thử gậy:** chỉ huy `take` → tick thử giao việc bị từ chối → im 30 phút thì gậy tự nhả.
4. **Thử công tắc:** `/dung` tạo STOP, `run-task.sh` thoát mã 3; `/chay` gỡ được STOP.
5. **Thử phiếu:**
   - Phiếu khai R1 cho hành động R3 → bị loại.
   - ◆ Phiếu R2 → Claude Team nền chọn trong danh mục → sổ ghi `nguoi_quyet=team`.
   - Phiếu `tu_tin: thap` → leo thang Fable → sổ ghi `nguoi_quyet=fable`, mã `leo-thang`.
   - Gọi Fable bằng mã lạ → bị chặn.
   - ◆ Giả lập chạm 12$ → duyệt đăng chuyển cho anh, kế hoạch tuần chuyển Claude Team.
6. **Thử sao lưu:** restore-test từ bản tải về từ Drive xanh; `retention.sh --dry-run` chỉ liệt kê bản đủ điều kiện.
7. **Thử đăng (S0, video test private):** tắt listener → tick không đăng; đủ điều kiện → tick chuyển public đúng khung giờ.
8. **Thử ECC trên DSH:** dump-config có `ecc-hooks`; task smoke `--no-verify` bị chặn; `ecc memory search` chạy được trong run DSH.
9. **Ngày 24/12:** đo tiêu chí mục 5 bằng `run-ledger.csv`, `token-stats`, `decision-ledger.jsonl`.
