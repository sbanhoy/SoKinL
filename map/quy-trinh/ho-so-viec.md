---
loai: quy-trinh
cap_nhat: 2026-12-15
nguon: $WS/.agents/templates/JOB-template.md; $WS/work/2026-12-08-mth-3ban/JOB.md (áp thử 09/12); handoff HO-20261209-thong-nhat-4-agent (anh Long duyệt 09/12); work/2026-12-14-vid-kiem-tien/KE-HOACH-DOI-HINH.md mục 2 (anh Long duyệt cả gói 15/12)
chu_so_huu: claude-team
---
# Hồ sơ việc `JOB.md` (bốn bên dùng chung)

Anh Long muốn bốn bên (chỉ huy Claude Team, Pro, Gem, DSH) làm như một tập thể: việc đang dở (ví dụ Pro hết quota) thì bên khác cầm tiếp, dùng lại đầu ra đã có, không bắt DSH tách hay chép lời lại. Cái giữ mạch là `JOB.md`, viết **theo bước, không theo agent**.

## Luật
1. Mọi việc **≥ 2 bước** có `work/<ngày>-<việc>/JOB.md`, lập từ mẫu `.agents/templates/JOB-template.md`.
2. Nội dung bắt buộc: mục tiêu + mốc cha ([[lo-trinh]]); skill dùng (đường + commit); dòng **«Đang cầm: <bên>»**; dữ kiện chung chỉ đọc; bảng `bước | trạng thái | ai làm | đầu ra (đường) | bộ kiểm | dùng lại được?`; bước kế; điểm dừng chờ anh; nhật ký (mỗi dòng: giờ · bên · việc · file).
3. **Đổi người cầm** = sửa dòng «Đang cầm» + thêm một dòng nhật ký. Bên mới đọc `JOB.md` trước, dùng lại mọi đầu ra ghi «có» ở cột «dùng lại được?».
4. Phiếu DSH (`.agents/tasks/*.md`), phiếu Gem (`.agents/inbox/gem/`), phiếu Pro (`.agents/inbox/pro/`) ghi một dòng trỏ về `JOB.md` của việc; xong bước thì bên cầm (hoặc chỉ huy khi nghiệm thu) cập nhật bảng bước.
5. File trạng thái riêng cũ (vd `pro/status.md`) giữ làm nhật ký chi tiết, thêm dòng trỏ về `JOB.md`; trạng thái chính chỉ ở `JOB.md`.
6. Việc **so mù** (nhiều bên làm cùng đề để anh so): cầm tiếp chỉ trong cùng một bản. Bên khác không dựng tiếp bản thật của bên khác.
7. Đầu ra không ghi vào thư mục skill ([[vung-cam]] §2.1): skill chỉ giữ cách làm, hàng đang dựng ở thư mục job.

## Tinh gọn (anh Long duyệt 15/12/2026)
Lời anh: «mỗi lần đưa vô tụi em làm nó bày hầy ra, tùm lum hết». Bốn luật, mỗi luật có phép thử:
1. **1 việc = 1 thư mục** `work/<ngày>-<việc>/` có `JOB.md`; file tạm vào `work/<việc>/.tmp/` hoặc `/tmp`, không rải ra ngoài. Thử: `python3 tools/rac/dem_rac.py` không liệt kê file của việc nằm ngoài thư mục việc và ngoài `write_scope` phiếu.
2. **Xong việc thì dọn**: khi `JOB.md` ghi xong, xoá `.tmp/`, media lớn (> 50 MB) đẩy Drive bằng `tools/gdrive/backup-client.mjs` (ghi đường Drive vào `JOB.md`), còn lại ≤ 20 file. Thử: `test ! -d work/<việc>/.tmp && [ $(find work/<việc> -type f | wc -l) -le 20 ]`.
3. **Mỗi tối đếm rác** (đã chạy): `tools/night/night-run.sh` gọi `tools/rac/dem_rac.py --tg`, báo 1 dòng qua `tools/tg.sh`, chi tiết `.agents/reports/rac/<ngày>.md`. Rác của phiếu nào thì phiếu đó FAIL.
4. **Đồ cũ cuộn lưu trữ mỗi tuần**: phiếu > 14 ngày, `night-queue-shadow/`, bản `.bak` chuyển vào `_archive/<năm-tuần>/` bằng phiếu DSH R1 (chuyển, không xoá). Thử: mục «đồ cũ» trong báo cáo `dem_rac` của tối sau phiếu = 0.

## Kiểm bàn giao
Một agent độc lập (phiếu Gem R0 hoặc subagent model rẻ), chỉ đọc `JOB.md` + đường nó trỏ, trả lời: (a) bước kế, (b) file dùng lại, (c) có phải tách/chép lời lại không, (d) điểm dừng chờ anh. Đạt = 4/4 khớp trạng thái thật.

Liên quan: [[giao-viec-dsh]], [[bao-cao-va-ban-giao]], [[pro-ca-nhan]], [[gemini]].
