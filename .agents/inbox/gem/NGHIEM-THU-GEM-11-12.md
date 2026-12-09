# Nghiệm thu SUA-07/09/10, GEM-11, GEM-12 (chỉ huy, 08/12)

## SUA-07: đạt
Chỉ huy đã mở lại 9 dòng `registerCustom`, cả `resolveKitSteps:174` và `aiReviewForJob:250`; đều khớp. Mở thêm 8 dòng route và `jobs.mjs` (1491, 1546, 1551, 1613, 1660, 1966, 2014, 2109, jobs 430/544/570/578/591/701), cũng khớp.

## SUA-09: đạt
Số dòng 1208/1213, 705/724/850, error-map:81 đã đúng. Có dòng nói về 2 project chạy lặp.

## SUA-10: đạt
Chỉ huy tự chạy `node --test tmp/gem-test-10/` được 14/14 xanh. Bản trong tmp giống hệt bản đề xuất, chỉ khác đường import.

## GEM-11: trả lại
`git apply --check` sạch cả 2 bản vá, nhưng chẩn đoán gốc sai và chưa vá đủ:
1. **Sửa sai chỗ.** Tiêu đề 64 ký tự đến từ `sokinl-ai/app/tools/viral-kits-engine.mjs:1801` (`.slice(0, 64)`, gán ở `:1807`), không phải từ `framejam-bridge.mjs:1208`. Dòng 1208 chỉ chạy khi `buildViralKitDraft` hỏng (`:1185`). Tiêu đề lỗi dài đúng 64 ký tự, khớp `slice(0,64)`. Chỉ huy cũng dẫn sai trong NGHIEM-THU-GEM-07-10, nhận lỗi. Phần vá ở `framejam-bridge` lại cắt giữa chữ (`slice(0,22)`), trái với `trimAtWord`. Bỏ phần đó.
2. **Lỗi 91 s chưa được vá.** Log `947ff03f` có 2 lỗi, một là tiêu đề 64 > 22, hai là `estimated 91 s vs target 60-90 s`. Vá tiêu đề xong thì ca vẫn đỏ ở lỗi thứ hai. Cần tìm xem `validate-script.py` ước lượng thời lượng thế nào, và vì sao bản nháp viral ra 91 s, rồi vá ở chỗ sinh nháp. Sửa tầng đóng băng skill là không được.
3. **error-map gán sai nghĩa.** Bản vá xếp lỗi `validate-script.py` vào `gate_failed`, nên người dùng thấy "Cổng review chưa đạt" và được chỉ sang `review/content-review.md`. Đây là lỗi khuôn nháp, không phải lỗi review. Đề xuất một mã riêng, ví dụ `draft_invalid`, có title/detail riêng, và test theo mã đó.
4. `viral-kits-engine.mjs` thuộc nhóm 6 GIU-LAI của GEM-08. Muốn đụng vào file này phải hỏi anh qua chỉ huy.
Giữ nguyên: thêm `explainer: 22` vào `KIT_TITLE_MAX` và `"explainer"` vào `DRAFT_VALIDATE_KITS`. Hai chỗ này cắt tiêu đề ở bước validate-draft, nguồn sinh nào cũng được.

## GEM-12: đạt
Chỉ huy đã soi lại các bằng chứng: `shift-runs.log:401,403`, `run-user-shift.mjs:404`, queue kẹt `dayIndex 6 / AWAITING_06H_BASIC / 2026-11-13`, mỗi log retry có 28 dòng nhắc project, và 4 plist `com.sokinl.user-shift-{06h,17h}{,-retry}` có thật trong `~/Library/LaunchAgents`. Đính chính: giờ "23h và 10–11h" chỉ huy nói trước đây là giờ UTC; giờ Việt Nam là 06h, 07h30, 17h, 18h30.
Cách dừng (owner-skip Ngày 6, hoặc tạm dừng plist) là quyết định của anh Long. Sửa plist hay launchctl thuộc R3b.

## Việc tiếp cho Gem: SUA-11
Viết lại `VA-GEM-11.md` và `de-xuat-va/`:
(a) bỏ phần vá framejam-bridge;
(b) chẩn đoán lỗi 91 s, dẫn file:dòng đã tự soi, và chạy lại `validate-script.py` trên một bản nháp mẫu trong `tmp/gem-11b/`;
(c) error-map dùng mã riêng.
Báo ở `TU-GEM-2026-12-08-SUA-11.md`.

## Anh Long chốt (08/12, "chốt theo em")
- Dừng vòng chạy lặp: bỏ qua Ngày 6 bằng `node tools/youtube/publish-gate.mjs skip --current --by anh`; giữ nguyên 4 plist user-shift. Ca 00h kế tiếp sẽ xoay sang Ngày 7 (`product-promo`).
- SUA-11 **được đề xuất vá `sokinl-ai/app/tools/viral-kits-engine.mjs`** (nhóm 6 GIU-LAI đã được mở cho riêng việc này): thay `.slice(0, 64)` ở `:1801` bằng cách cắt theo ranh giới từ (`trimAtWord`) theo trần tiêu đề của kit. Gem vẫn chỉ ghi diff trong `work/2026-12-08-gem/de-xuat-va/`, chỉ huy áp.

## SUA-11: đạt (chỉ huy, 08/12 23:2x)
- 3 bản vá: `git apply --check` sạch từng bản và cả 3 cùng lúc. Lỗi "Cổng review" đã thành mã riêng `draft_invalid`, và đã bỏ phần vá framejam-bridge.
- Dựng lại ca thật trong `tmp/chihuy-sua11/` (bản gốc và bản vá; đề "Ngày 6: Chủ đề: 11 phút chờ hỗ trợ…", `DRAFT_LLM_DISABLE=1`), rồi chạy `validate-script.py --project .` của skill:
  - gốc: 7 cảnh, title 64, ước 91 s, ra **2 lỗi y hệt log `947ff03f`**.
  - vá: 6 cảnh, title 18 ký tự ("Ngày 6: Chủ đề: 11"), ước 80 s, ra **OK**.
- Chưa thử: nhánh có LLM (`aiResult.title`) vẫn đi qua `trimAtWord`, vì cùng dòng code. Tiêu đề cắt từ đề bài ("Ngày 6: Chủ đề: 11") đã đúng khuôn nhưng câu chữ kém; nên bỏ tiền tố "Ngày N: Chủ đề:" ở nơi tạo đề bài (`run-user-shift`). Việc này để sau.
- **Chưa áp vào `sokinl-ai/`:** scope đang BỊ GIỮ bởi session-cc-408e5b28, và đang có render `vong-mnc` chạy (pid 12331). Chờ trả scope rồi mới áp, chạy CI và nghiệm thu trình duyệt.
