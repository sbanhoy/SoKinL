---
loai: phong-ban
cap_nhat: 2026-11-27
nguon: plan docs/superpowers/plans/2026-11-27-sokinl-tu-chay.md mục 1, 4, 5 + progress P0.7, P2.3a (anh duyệt 26/11); đọc tools/brain/team-run.sh 27/11; $WS/.agents/roles/team-nen/CARD.md
chu_so_huu: chi-huy
---
# Claude Team Opus nền (bậc 2)

Người quyết hằng ngày khi anh không mở chat. Thẻ vai `$WS/.agents/roles/team-nen/CARD.md` là nguồn thật cho luật chi tiết.

## Trạng thái (27/11)
- `tools/brain/team-run.sh` xong (P2.3a, test 8/8 với claude giả). Chạy thật 1 phiếu mẫu dưới launchd 26/11: exit 0, khoảng 18k token.
- Chưa có lịch launchd riêng; tick shadow chưa gọi. S0 5-7/12: quyết thật nhưng không thực thi. L2 14/12: quyết R2/R3a thật.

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
| 3 | 14:00 | Nghiệm thu + gỡ fail2 |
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
- Lệch cần sửa (đọc 27/11): `team-run.sh` kiểm `.agents/state/BRAIN_OFF`, còn tick và `NOW.md` kiểm `.agents/BRAIN_OFF`. Tới khi sửa, muốn tắt chắc thì tạo cả hai file.

Liên quan: [[chi-huy]], [[r0-r3]], [[lich-chay]].

## S0 (27–29/11/2026)

- Team nền chạy thật trong S0 qua `tools/brain/team-tick.mjs` (tick tách tiến trình, ≤1 lượt/tick, lô ≤8 phiếu), quyết ghi `.agents/decisions/shadow/` + sổ với `shadow:true`, không thực thi.
- Bật/tắt: `.agents/state/s0.json` (`node tools/brain/s0.mjs start|status`). Chấm: `tools/brain/s0-score.mjs`, sáng sau đêm 3.
- `team-run.sh` không cho `--allowedTools Read`: chỉ đọc được trong WS, file ngoài WS (khoá, đáp án bẫy) bị từ chối.
