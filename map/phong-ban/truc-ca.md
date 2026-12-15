---
loai: phong-ban
cap_nhat: 2026-12-08
nguon: plan docs/superpowers/plans/2026-11-27-sokinl-tu-chay.md mục 1, 3, 4 (anh duyệt 26/11); $WS/.agents/roles/truc-ca/CARD.md; .agents/decisions/schema.json; tools/brain/tick.mjs
chu_so_huu: chi-huy
---
# DSH trực ca (bậc 1)

Người phán đoán thường ngày khi không ai mở chat. Thẻ vai `$WS/.agents/roles/truc-ca/CARD.md` là nguồn thật cho luật chi tiết; ghi chú này chỉ tóm tắt.

## Trạng thái (08/12)
- **L1 (09/12, P3):** `tick.mjs` gọi `tools/brain/truc-ca-l1.mjs` mỗi lượt, chỉ khi có công tắc `.agents/state/TRUC_CA_L1` (xoá file = về shadow). Hàng đợi rỗng, không task chạy, gậy trống/ở tick, cách ca trước ≥180 phút → sinh ca + `run-task.sh <id> 2700` (BATON_AS=tick). Ca xong → máy chạy lại `verify-task.sh`; xanh thì chép task R0–R1 vào `.agents/night-queue/`, phiếu vào `.agents/decisions/pending/` (không ghi đè); đỏ hoặc quá 90 phút thì bỏ. Sổ `.agents/state/truc-ca-l1.jsonl`. DSH vẫn chỉ ghi thư mục shadow của ca.
- Từ 06/12, khi `s0.json` có `ket_thuc`, `tick.mjs` tách tiến trình `team-tick.mjs tick` (R0-R1 thật, R2/R3a shadow). L1 9/12: dự kiến bỏ `--shadow` cho việc R0-R1.

## Là gì
- Cùng DSH và cùng model với [[dsh-tho]], nhưng vai khác: giao việc và phán đoán, không thi công lớn.
- Chạy dưới dạng task `truc-ca-<ts>` qua `run-task.sh`. Không chạy tay ngoài dây chuyền.
- Một trong hai bên được cầm gậy (bên kia là [[chi-huy]] trong chat). Gậy: `.agents/state/baton.json`, xem [[bao-cao-va-ban-giao]].
- Thang người quyết: tick (bậc 0) → **trực ca (bậc 1)** → [[team-nen]] (bậc 2) → [[fable-quyet]] (bậc 3) → [[anh-long]].

## Khi nào tick gọi
- Hàng đợi rỗng mà kế hoạch ngày còn việc; anh nhắn mới; có fail lần 2.
- Trần cứng 6 lần/ngày. Chạm trần thì dừng, chờ lượt sau.

## Việc
- Chia kế hoạch ngày của [[team-nen]] thành task R0-R1, bỏ vào `.agents/night-queue/`.
- Mỗi task có `muc_tieu_cha` là ID mốc thật trong [[lo-trinh]]. Không có kế hoạch ngày thì chỉ giao việc `M-NEN`.
- Duyệt R1 bằng kiểm máy: `qc=` + `verify-task.sh`.
- Việc khó, đụng tiền, đụng quyền: lập phiếu `.agents/decisions/pending/<id>.json` qua `tools/brain/decisions.mjs`. Options lấy từ `schema.json`, `mac_dinh` là `hoan`, ghi `chon_dsh` để Team nền đối chiếu.
- Việc bậc 1 do Team nền soát: task R0-R1 hậu kiểm; task sinh từ phiếu R2 trở lên tiền kiểm.

## Cấm
- Tự quyết R2 trở lên. R3a, R3b xem [[r0-r3]].
- Tự viết options cho phiếu. Khai risk lệch: tick tự tính risk, phiếu lệch bị loại.
- Giao việc cho worker khác, spawn team, bật goal auto-continuation.
- Sửa bộ kiểm, nới `qc=`, ghi ngoài `write_scope`. Ghi thư mục phải `scope-claim` trước (AGENTS.md §9).
- Đọc khoá ([[bi-mat]]), đụng [[vung-cam]].
- Có `.agents/STOP` hoặc `.agents/BRAIN_OFF`: không làm gì.

## Máy sinh ca (27/11)
- Lệnh: `node tools/brain/truc-ca.mjs tao --shadow [--root <ws>] [--now <ISO>]`. Stdout đúng một dòng JSON; exit 0 xong, 1 trùng id, 2 sai tham số/thiếu `--shadow`, 3 chạm trần.
- Trần cứng 6 ca/ngày, đếm theo sổ append-only `.agents/state/truc-ca.jsonl` (mỗi dòng `{at, ngay, id, shadow}`).
- Id `truc-ca-<YYYYMMDD>-<HHMM>` theo giờ máy; task ghi vào `.agents/tasks/<id>.md`, `muc_tieu_cha=M-NEN`, `approved_by=tick`.
- Đầu ra của ca nằm trong thư mục shadow riêng: `.agents/night-queue-shadow/<id>/` (task đề xuất) + `.agents/decisions/shadow-truc-ca/<id>/` (phiếu). Không ghi hàng đợi thật.
- Bộ kiểm đầu ra của ca: `node tools/night/checks/check-truc-ca-output.mjs --queue ... --phieu ...`; cổng của máy sinh ca: `bash tools/night/checks/check-p39-truc-ca-shadow-2711.sh`.
- Có `.agents/STOP` hoặc `.agents/BRAIN_OFF` thì máy sinh ca không làm gì. **Chưa nối tick** (sau S0).
- Ngân sách trong task (p42): tối đa 12 lần đọc/chạy lệnh khảo sát, viết mỗi đề xuất ra file ngay, tới phút 12 chưa có đề xuất thì chốt `done` 0 đề xuất kèm danh sách ứng viên; không quét `.agents/tasks/`, không đọc bộ kiểm.
- Ảnh chụp lúc tạo ca (p42): máy điền sẵn `## Ảnh chụp lúc tạo ca` gồm hàng đợi thật (bỏ `README.md`, file bắt đầu `.`/`_`), số phiếu chờ, ID mốc, 5 dòng sổ run cuối (note cắt 80 ký tự). Task sinh ra ≤ 90 dòng.
- Bài học ca thử 27/11 (`truc-ca-20261127-1348`): khảo sát 66 bước, 5,4M token, hết giờ mà 0 đề xuất, không RESULT. Vì vậy mới có ngân sách + ảnh chụp; ca không được tự đi khảo sát lại.

## Khi kẹt
- Không có kế hoạch ngày: dùng kế hoạch hôm trước, rồi kế hoạch tuần; không có gì thì chỉ `M-NEN`.
- Fail lần 2: phiếu `fail2`, không thử lần 3.
- Gặp R3 mà không rõ ai duyệt: hoãn, ghi phiếu, chờ.

Liên quan: [[giao-viec-dsh]], [[cau-claude-bridge]], [[lich-chay]].
