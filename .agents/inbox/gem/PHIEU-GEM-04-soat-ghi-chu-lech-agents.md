# Phiếu GEM-04: soát 10 ghi chú luật/quy trình cũ hơn `AGENTS.md`

<!-- meta
nguoi_nhan=gem
giao_boi=chi-huy (Claude Team, Mac)
risk=R1 (chỉ ghi trong write_scope; chỉ huy áp vào map/)
muc_tieu_cha=M-NEN
write_scope=work/2026-12-08-gem/**
-->

## Nghiệm thu GEM-03
Chỉ huy kiểm bằng mã và áp 5 mục lệch (1, 2, 5, 7, 8); 4 mục `CON-DUNG` chỉ đổi ngày. Phần `team-tick` đọc map đúng: chỉ `lo-trinh.md` ở lượt 05:30.
**Hai chỗ sai:**
- Mục 3 (`sao-luu.md`): em ghi `RETENTION=2` ở dòng 176, nhưng `grep -n RETENTION= tools/itops/backup.sh` trả dòng **173**, đúng như ghi chú. Mục này phải là `CON-DUNG`.
- Mục 8: em dẫn hàm `mocTeamTick()`, nhưng `tick.mjs` không có tên đó (phần móc team-tick nằm quanh dòng 284–299). Nội dung kết luận vẫn đúng.

Bài học: số dòng và tên hàm phải lấy từ lệnh `grep -n` chạy ngay lúc viết; chép nguyên dòng lệnh và kết quả vào bằng chứng.

## Việc (đề xuất #5, lô 2)
`node tools/map-gate.mjs stale --root .` báo 10 ghi chú dưới đây cũ hơn `AGENTS.md` (sửa 07/12) hoặc `.agents/PROTOCOL.md`:

1. `map/luat/r0-r3.md`
2. `map/luat/thu-tu-uu-tien.md` (cả `PROTOCOL.md`)
3. `map/luat/vung-cam.md`
4. `map/luat/bi-mat.md` (chỉ đọc ghi chú, **không mở file khoá**)
5. `map/quy-trinh/cong-quy-trinh.md`
6. `map/quy-trinh/den-bao-context.md`
7. `map/quy-trinh/giao-viec-dsh.md`
8. `map/quy-trinh/chuan-harness.md`
9. `map/quy-trinh/trung-thuc-va-nghiem-thu.md`
10. `map/quy-trinh/mo-phien-tang-2.md`

Với mỗi ghi chú: so từng khẳng định về luật (số mục §, ngày duyệt, tên model, quỹ, vai, bậc R) với `AGENTS.md` và `.agents/PROTOCOL.md` hiện tại. Kết luận:
- **CON-DUNG:** 1–3 bằng chứng `file:dòng`.
- **Lệch:** đoạn cũ nguyên văn (một dòng liền, đúng như trong file), đoạn mới, bằng chứng `file:dòng`.

Gợi ý chỗ hay lệch: §0.1 "Opus thẩm mỹ, DSH cơ khí" (04/12), ngoại lệ vision M3 (01/12), clip Flow/Veo (07/12), §16 hạn 15/12.

## Đầu ra
- `work/2026-12-08-gem/SUA-GEM-04.md`, 10 mục theo thứ tự; mỗi ghi chú ≤ 120 dòng sau sửa; câu đủ chủ vị, đúng dấu.
- Không sửa thẳng `map/`, `AGENTS.md`; không đọc khoá, gu, `skills/minimal-talking-head/`.
- Xong để 1 dòng báo ở `.agents/inbox/claude/TU-GEM-2026-12-08-04.md`.
