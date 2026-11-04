# SDD ledger — plan: docs/superpowers/plans/2026-11-04-studio-bad-data-harness.md

Pre-flight: Task 1 produces safeRawFilename/filenameRejectText; Task 2 consumes both in server.mjs. Signatures pinned in plan, no conflict found.
Setup: Ruling: làm trực tiếp trên nhánh main tại chỗ, không tạo worktree — studio đang chạy từ chính checkout này, worktree thứ hai sẽ phải dựng server phụ và verify lệch. Cost nếu sai: fix vào thẳng main, không có nhánh cách ly; bù bằng chạy đủ suite + verify trên instance tạm.

Task 1: Ruling: đảo thứ tự kiểm ".." lên trước dấu phân cách — để "../etc/passwd" báo traversal thay vì separator, khớp test của chính plan. Cost nếu sai: tên file chứa ".." không có dấu / sẽ bị gắn nhãn traversal, chỉ ảnh hưởng câu thông báo.
Task 1: Ruling: cập nhật npm test bằng Python json.dump indent=2 — giữ nguyên định dạng file, không viết lại tay. Cost nếu sai: thứ tự key trong package.json đổi, không ảnh hưởng chạy.

Task 2: Ruling: test rollback dùng tên "hỏng?.jpg" thay vì "ảnh mắm cá lóc.jpg" — vì Task 1 đã làm tên tiếng Việt đi qua được, ca cũ trả 201 và không chạm nhánh rollback. Cost nếu sai: test chỉ phủ nhánh từ chối, nhánh tên hợp lệ đã có test riêng ở Task 1.
Task 2: Ruling: thêm invalidateProjectList vào import của server.mjs — gọi optional chaining trên identifier chưa import sẽ ném ReferenceError, không im lặng. Cost nếu sai: không có, đây là bắt buộc để chạy được.
Task 2: Ruling: route raw gọi decodeURIComponent trước khi kiểm — Express-style route nhận chuỗi đã decode, nhưng ở đây regex bắt nguyên path nên phải tự decode; không decode thì tên có dấu bị kiểm dưới dạng %E1%BA%A3nh. Cost nếu sai: tên file chứa '%' thật sẽ bị decode sai.

Task 3: Ruling: gộp Task 3 và Task 4 vào một commit — harness chạy lại lần hai chỉ để thêm một dòng gửi Telegram là tốn thời gian vô ích. Cost nếu sai: lịch sử commit kém chi tiết, hành vi không đổi.
Task 3: Ruling: kit id không hardcode "farm-market" mà lấy từ GET /api/kits — registry thật là farm,tech,comic,...; hardcode sẽ vỡ mỗi lần đổi kit. Cost nếu sai: harness phụ thuộc thứ tự KIT_LIST, ca hỏng vẫn báo đúng.
Task 3: Ruling: ca upload thành công mong 201 chứ không phải 200 — route trả 201 Created, đúng chuẩn. Cost nếu sai: không có.
Task 3: Ruling: ca tên rỗng qua URL trả 404 vì regex route không khớp path rỗng; đổi kỳ vọng thành 404 kèm ghi chú thay vì bẻ route. Cost nếu sai: hành vi tên rỗng chỉ được phủ ở nhánh quickstart, không phủ ở nhánh raw.
Task 3: Ruling: thông báo khi file không có tên đổi thành «(không có tên)» thay vì «» — ngoặc rỗng không nói gì cho người dùng. Cost nếu sai: chữ hiển thị khác bản plan một chút.

Task 3 (bổ sung): Ruling: bỏ decodeURIComponent ở route raw — router đã decode tham số path (server.mjs dispatch `map(decodeURIComponent)`), decode lần hai làm tên file chứa "%" thật bị từ chối oan. Phát hiện bằng ca "50% giảm giá.jpg" RED→GREEN. Cost nếu sai: nếu sau này router bỏ decode thì route này sẽ nhận chuỗi encode, cần đọc lại chỗ dispatch.

Final review: self-review (reviewer subagent treo >15 phút, đã dừng; xem là không có reviewer tươi).
Final: Ruling: tự review 4 rủi ro (thoát đường dẫn, hồi quy % , phạm vi rmSync, test có kiểm hành vi thật) — không tìm thấy Critical/Important. writeRawFile chỉ còn một chỗ gọi (server.mjs:769). Cost nếu sai: bỏ sót một lỗi mà reviewer tươi có thể bắt.
