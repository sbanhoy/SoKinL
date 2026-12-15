# PHIEU-GEM-28: Quét kỹ file trùng lặp + chiếm dung lượng (CHỈ ĐỌC)

- Bậc R0 (chỉ đọc), mốc cha `M-NEN`. Báo cáo `work/2026-12-13-gem/BAO-CAO-GEM-28.md` + 1 dòng `.agents/inbox/claude/TU-GEM-2026-12-13-28.md`.
- Cấm: xoá, di chuyển, sửa bất kỳ file nào ngoài `work/2026-12-13-gem/`. Chỉ liệt kê, chỉ huy và anh Long quyết rồi DSH mới xoá.
- Lý do: anh Long thấy dự án nhỏ mà chiếm ~52 GB (`work/` 34G, `out/` 1,7G, `demo/` 558M, `labs/` và `hypit-lab/` 390M mỗi bên, `tmp/` 1,1G, `_archive/`). Lần trước Gem nói «trùng vai trò» nhưng chỉ nhìn tên, chưa so nội dung: `labs/` và `hypit-lab/` hoá ra khác nhau.

## Việc
1. **Trùng bằng chứng nội dung, không theo tên:** quét toàn workspace (bỏ `.git`), nhóm file theo kích thước rồi băm `shasum -a 256` các nhóm ≥ 1 MB. Xuất bảng `nhóm | số bản | kích thước mỗi bản | tổng dung lượng thừa | đường dẫn các bản`. Sắp theo dung lượng thừa giảm dần, lấy 40 nhóm đầu.
2. **Trùng cấp thư mục:** các cặp thư mục có tỉ lệ file giống hệt (cùng băm) ≥ 80% (vd `remotion/out` với `tu-skill/remotion-out` của job `2026-12-01-minimal-long-ghep`: lần trước `diff -rq` báo lệch vài file, hãy nói rõ lệch bao nhiêu file, bao nhiêu MB).
3. **Không trùng nhưng sinh lại được:** liệt kê riêng (không đề xuất xoá lẫn) `node_modules`, `.cache`, `frames/`, `*.wav` stem trung gian, file render nháp `v1..vN` đã có bản mới hơn, bản `*-bak`/`*.bak`.
4. **Top 30 file lớn nhất** và top 15 thư mục lớn nhất cấp 2 (`du`), kèm nhận xét ngắn: là bản giao, bản mốc hay trung gian (dựa vào tên, ngày, `JOB.md`/`HANDOFF` trong thư mục; không đoán, ghi «chưa rõ» nếu không có bằng chứng).
5. Với mỗi nhóm đề xuất: ghi mức an toàn `A` (bản trùng byte, xoá 1 bản không mất gì), `B` (sinh lại được bằng lệnh X), `C` (không thể sinh lại, cần anh quyết). Chỉ nhóm `A` mới ghi con số «có thể thu hồi».
6. Cuối báo cáo: tổng dung lượng thu hồi được nếu xoá hết nhóm A, và nếu xoá thêm nhóm B.

## Điều kiện đạt
- Mọi con số có lệnh chạy lại được dán kèm (`shasum`, `du`, `find`); chạy trong sandbox được thì chạy, không chạy được thì ghi rõ và nhờ chỉ huy chạy.
- Không có nhóm nào ghi «giống nhau» mà chưa so băm.
- Hạn: 1 lượt; nếu quá lâu, báo kết quả từng phần ghi file từng phần.
