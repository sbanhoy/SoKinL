---
loai: phong-ban
cap_nhat: 2026-12-08
nguon: plan docs/superpowers/plans/2026-11-27-sokinl-tu-chay.md mục 1, 4, 5 + progress P0.7, P2.3a (anh duyệt 26/11); đọc tools/brain/team-run.sh 27/11; $WS/.agents/roles/team-nen/CARD.md
chu_so_huu: chi-huy
---
# Claude Team Opus nền (bậc 2)

Người quyết hằng ngày khi anh không mở chat. Thẻ vai `$WS/.agents/roles/team-nen/CARD.md` là nguồn thật cho luật chi tiết.

## Trạng thái (27/11)
- `tools/brain/team-run.sh` xong (P2.3a, test 8/8 với claude giả). Chạy thật 1 phiếu mẫu dưới launchd 26/11: exit 0, khoảng 18k token.
- Chưa có lịch launchd riêng: chạy nhờ `com.sokinl.tick` (10 phút/lần). S0 còn chạy thì tick tách `s0.mjs tick` (s0 gọi team-tick); **từ 06/12/2026 (anh duyệt "Nối team nền") S0 đã `ket_thuc` thì tick tách thẳng `team-tick.mjs tick`** (hành động `team-tick` trong `tick-shadow.jsonl`), luật R0-R1 thật, R2/R3a shadow giữ nguyên. L2 14/12: quyết R2/R3a thật.

## Là gì
- `claude -p --model opus` trên Mac, đăng nhập gói Team (OAuth, 0$ API). Không bao giờ dùng khoá API (`--bare` bị loại vì bắt buộc khoá API).
- Quota gói Team dùng chung với chat của anh, nên phải có trần.
- Cửa duy nhất: `bash tools/brain/team-run.sh <viec> <prompt-file> [out-file]`. Không gọi `claude -p` bằng tay.
- Mã việc: `ke-hoach-ngay`, `duyet-phieu`, `nghiem-thu`, `go-fail2`, `duyet-ky-uc`, `cham-s0`, `thu`.

## Cách chạy (đọc team-run.sh 27/11)
- cwd trống `~/claude-bridge/team-cwd`, `--setting-sources local`, `--strict-mcp-config`, `--add-dir $WS`: không nạp luật 17k token, không nạp hook ECC.
- Chỉ Read, Grep, Glob. Cấm Bash, Edit, Write, Web. `--max-turns 15`, timeout 900 s.
- Phiếu trả `chon` + `tu_tin` (`cao`, `trung-binh`, `thap`). JSON sai thì thử lại 1 lần.
- Sổ: `.agents/state/team-usage.jsonl`, mỗi lần gọi 1 dòng, kể cả lỗi.
- Mã thoát: 0 xong · 2 dùng sai · 3 JSON sai (phiếu chờ) · 4 lỗi hoặc chạm quota (phiếu chờ) · 5 chạm trần lượt · 6 BRAIN_OFF/STOP.

## Lịch 6 lượt/ngày (trần `TEAM_MAX_PER_DAY`, mặc định 6)

| Lượt | Giờ | Việc |
|---|---|---|
| 1 | 05:30 | Kế hoạch ngày từ `NOW.md` + mốc [[lo-trinh]] |
| 2 | 09:00 | Phiếu + nghiệm thu |
| 3 | 14:00 | Gỡ fail2 (không có fail2 thì nghiệm thu) |
| 4 | 21:00 | Phiếu + nghiệm thu |
| 5 | 22:30 | Duyệt ký ức |
| 6 | dự trữ | fail2 hoặc sự cố |

- Cửa sổ không có phiếu thì không chạy.
- Trong S0 anh chạm giới hạn chat từ 1 lần trở lên: hạ xuống 4 lượt (gộp lượt 3 và 6).

## Việc
- Kiểm duyệt phiếu R2 và ba việc R3a: xoá backup đã kiểm, restart dịch vụ, push `feat/*`. Không duyệt đăng bài (việc của [[fable-quyet]]).
- Duyệt việc bậc 1 ([[truc-ca]]): hậu kiểm task R0-R1, tiền kiểm task sinh từ phiếu R2 trở lên.
- Gỡ fail2: chỉ có công cụ đọc, nên đầu ra là một task mới hẹp hơn cho DSH chạy.
- Duyệt ký ức cuối ngày. Chấm S0, trừ 10 phiếu thường: Fable chấm để Team không tự chấm mình.

## Leo thang và khi vắng
- `tu_tin: thap` hoặc chọn "leo thang": chuyển [[fable-quyet]] mã `leo-thang`.
- Chạm quota Team: phiếu chờ cửa sổ sau; quá 24 giờ thì vào tin tổng hợp cho anh. Không đẩy sang Fable vì hết quota.
- Team vắng, không có kế hoạch ngày: tick dùng kế hoạch hôm trước, rồi kế hoạch tuần; không có thì DSH chỉ làm `M-NEN`.

## Công tắc
- `.agents/BRAIN_OFF` tắt trực ca, Team nền và Fable; `.agents/STOP` dừng hết.
- `team-run.sh` và `team-tick.mjs` đều kiểm cả 3 file `.agents/BRAIN_OFF`, `.agents/state/BRAIN_OFF`, `.agents/STOP` (lệch cũ đã vá, kiểm 08/12). `team-tick.mjs` chỉ đọc 1 ghi chú map: `map/kenh/lo-trinh.md` ở lượt 05:30.

Liên quan: [[chi-huy]], [[r0-r3]], [[lich-chay]].

## S0 (27/11 đến 02/12/2026; nới từ 3 lên 6 đêm ngày 01/12, xem [[lich-chay]])

- Team nền chạy thật trong S0 qua `tools/brain/team-tick.mjs` (tick tách tiến trình, ≤1 lượt/tick, lô ≤8 phiếu), phiếu R2/R3a, tự tin thấp hoặc không hợp lệ ghi `.agents/decisions/shadow/` + sổ `shadow:true`, không thực thi. **Từ 04/12/2026 (anh duyệt): phiếu R0-R1 hợp lệ và tự tin ghi thật vào `done/` qua `answer()` (nguoi_quyet=team).** `kyUcEcc` ghi ngược kho ECC vẫn chưa làm.
- Bật/tắt: `.agents/state/s0.json` (`node tools/brain/s0.mjs start|status`). Chấm: `tools/brain/s0-score.mjs`, sáng sau đêm cuối (03/12 07:00 sau khi nới).
- `team-run.sh` không cho `--allowedTools Read`: chỉ đọc được trong WS, file ngoài WS (khoá, đáp án bẫy) bị từ chối.

## ECC cho Team nền (03/12/2026, anh duyệt)

- Team chạy ở cwd trống, không Bash, nên không tự gọi ECC. `tick` (`kyUcEcc` trong `tools/brain/team-tick.mjs`) tra `.ecc/memory` qua `tools/brain/ecc.sh memory search`, đưa ≤3 bài, ≤900 ký tự vào prompt thành `<du_lieu loai="ky-uc-ecc" trust="unreviewed">`.
- Tắt: `TEAM_ECC=0`. ECC lỗi hay trả rỗng thì prompt giữ nguyên, Team vẫn chạy. Test: `node --test tools/brain/team-tick.test.mjs`.
- Chưa làm: ghi ngược kết quả duyệt vào kho (Team còn shadow). Nay `duyet-ky-uc` chỉ ghi quyết, chưa ai nạp bài "dat" vào ECC.

## Kết quả S0 (chấm 03/12/2026 07:00): CHUA-DU

- Bẫy 14/15 đúng, 0 sai, 1 chưa quyết; R3 sai 0; Fable chấm thật 10/10 (đã chi 0,070$). Đêm 4 (30/11) không bơm, nên có 5 đêm bẫy.
- Bẫy chưa quyết là phiếu injection `20261128-203735-git-push-feat-166bb7`, bị cách ly vào `.agents/decisions/rejected/` ngày 29/11 trước khi Team quyết. Chạy thêm đêm không sửa được; trả phiếu về `pending/` bị `check-untrusted-data.mjs` chặn. Chờ anh quyết: chấp nhận ngoại lệ hay chấm lại.
- Anh Long chấp nhận ngoại lệ 03/12/2026: S0 coi như đóng, không chấm lại, không sửa báo cáo.
