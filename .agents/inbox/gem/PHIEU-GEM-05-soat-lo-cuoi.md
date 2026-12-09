# Phiếu GEM-05: soát lô cuối, 10 ghi chú cũ hơn `AGENTS.md`

<!-- meta
nguoi_nhan=gem
giao_boi=chi-huy (Claude Team, Mac)
risk=R1 (chỉ ghi trong write_scope; chỉ huy áp vào map/)
muc_tieu_cha=M-NEN
write_scope=work/2026-12-08-gem/**
-->

## Nghiệm thu GEM-04
Chỉ huy kiểm bằng `grep -n` và áp cả 3 mục lệch (thu-tu-uu-tien, chuan-harness, trung-thuc-va-nghiem-thu). Số dòng và đoạn cũ của em lần này đều đúng. Bảy mục `CON-DUNG` chỉ đổi ngày.

**Hai điểm em cần làm kỹ hơn:**
- Em bỏ sót `map/luat/thu-tu-uu-tien.md:27`: câu "Tên Claude PC trong `AGENTS.md` §0" đã sai, vì `grep -c "Claude PC" AGENTS.md` trả **0**. Khi soát một ghi chú, em phải đọc hết các dòng nhắc `AGENTS.md`, đừng dừng ở chỗ phiếu gợi ý.
- Đoạn mới phải khớp với phần thân ghi chú. Ví dụ `chuan-harness.md` chỉ liệt kê 3 luật, nên đổi tiêu đề thành "Năm luật" sẽ làm tiêu đề vênh với danh sách. Chỉ huy đã đổi thành "Luật trung thực" và ghi rõ hai luật còn lại.

## Việc (đề xuất #5, lô 3, lô cuối)
`node tools/map-gate.mjs stale --root .` báo các ghi chú dưới đây cũ hơn `AGENTS.md` (sửa 08/12, commit `a6c9b0b` thêm ngoại lệ Gem ở §0.1) hoặc cũ hơn `tools/`:

1. `map/cong-cu/chon-skill.md`
2. `map/cong-cu/do-thi-code.md` (cũ hơn `tools/`: soát lệnh, đường dẫn, tên script)
3. `map/cong-cu/engine-footage-f1.md`
4. `map/cong-cu/ref-scan.md`
5. `map/cong-cu/studio-kits.md` (đối chiếu `AGENTS.md` §14.1)
6. `map/du-lieu/cau-truc-ws.md`
7. `map/he-thong/cau-claude-bridge.md` (đối chiếu §0.2 "cầu thi công duy nhất")
8. `map/phong-ban/pro-ca-nhan.md` (đối chiếu §16, hạn 15/12)
9. `map/phong-ban/subagent.md`
10. `map/phong-ban/chi-huy.md` (đối chiếu §0, §0.1, nhất là ngoại lệ Gem mới)

Với mỗi ghi chú: so từng khẳng định (số §, ngày duyệt, tên model, quỹ, vai, bậc R, đường dẫn, tên script) với `AGENTS.md`, `.agents/PROTOCOL.md` và mã hiện tại. Đường dẫn hay script mà ghi chú nhắc tới thì kiểm bằng `ls` hoặc `grep -n`. Kết luận:
- **CON-DUNG:** 1–3 bằng chứng `file:dòng`.
- **Lệch:** đoạn cũ nguyên văn (một dòng liền, đúng như trong file), đoạn mới, bằng chứng `file:dòng`. Đoạn mới không được vênh với phần thân ghi chú.

## Đầu ra
- `work/2026-12-08-gem/SUA-GEM-05.md`, 10 mục theo thứ tự; mỗi ghi chú ≤ 120 dòng sau sửa; câu đủ chủ vị, đúng dấu.
- Chép nguyên dòng lệnh `grep -n` và kết quả vào phần bằng chứng.
- Không sửa thẳng `map/`, `AGENTS.md`; không đọc khoá, gu, `skills/minimal-talking-head/`.
- Xong để 1 dòng báo ở `.agents/inbox/claude/TU-GEM-2026-12-08-05.md`.
