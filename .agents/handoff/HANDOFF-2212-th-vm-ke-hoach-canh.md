# HANDOFF 22/12/2026: thử đường ống talking head trên VPS (th-vm)

Chat cũ: `session_01PeAP32WcPQJcV3CZrNwbkU` («Talking head video scene plan»), chuyển vì CTX CRIT.
learn: đã lưu 2 memory `th-vm-la-thu-vps-khong-phai-video`, `vps-oracle-loi-vao`.

## Mục đích, lời anh 22/12
- «Test vps chạy ổn không? Đây ko phải lúc để tạo video.»
- Anh gật cho làm tiếp ở chat mới: tìm nguyên nhân bản demo Remotion `kitlg-demo` hỏng trên VPS.
- KHÔNG dựng video, không hỏi 3 câu của kế hoạch cảnh. Kế hoạch `work/2026-12-22-th-vm/work/planning_document.md` để đó, anh chưa duyệt.

## Đã kiểm trên VPS (`ssh sokinl-vm-claude`, chỉ đọc, 21:39-21:45 giờ VN)
- Máy khoẻ: ARM 2 nhân, RAM trống ~10/11 GB, ổ còn 155 GB, 0 dịch vụ lỗi. Studio nội bộ và công khai trả 200.
- Studio: 5/7 lượt dựng tự động (`auto-build`) xong, 372-716 giây mỗi lượt. Hai lượt hỏng, dự án cùng tên chạy lại sau đó xong:
  - `947f5556` (con-toi-noi-i-m-agree-3): `KeyError: 'scriptSha'` ở `review-gate.py:280`. Chưa rõ đã sửa gốc chưa.
  - `af452a42` (nha-toi-ban-mat-ong-rung-2): `snapshot-scenes.mjs` lỗi khi gọi lệnh ghép ảnh (`pid: 0`). Suy đoán lúc đó thiếu ImageMagick; giờ có `/usr/local/bin/magick`.
- `~/mth-test/run.log`: `Test5s` xong 53,8 s (đỉnh RAM 3 GB); `kitlg-demo` exit 1 sau 21,4 s (đỉnh 1,66 GB).
- Chép lời large-v3: 1126 s cho 304 s tiếng.
- Đường hầm Cloudflare bị khởi động lại 21:39:24 giờ VN, không phải chat này làm. Có thể chat khác đang thao tác trên VPS.

## Việc của chat mới
1. Đọc `~/mth-test/remotion/out/kit.log` trên VPS (chat cũ CHƯA đọc) để tìm nguyên nhân gốc `kitlg-demo` hỏng. Lệnh chạy ở `~/mth-test/run.sh`. Chưa có giả thuyết nào.
2. Trước khi chạy lại hay sửa trên VPS: xem `who` và job Studio đang chạy, chỉ sửa trong `~/mth-test`. Sửa skill thì sửa bản trên Mac theo §16, `scope-claim` trước.
3. Chạy lại `kitlg-demo` tới khi có MP4, đo thời gian và RAM, soi khung hình.
4. Báo anh ngắn: hỏng vì gì, đã chạy chưa, mất bao lâu. Bước còn chưa có kết quả thử: tách người khỏi nền, ghép trọn video. Nói ra, đừng tự mở rộng việc.
5. Studio chưa nghiệm thu bằng trình duyệt thật (§15).
6. Lưu trữ chat cũ khi nó đã IDLE.

Chưa commit gì.
- Chat mới: `session_01PeAP32f1AGCY77kuF9F5R9` (tạo 21:45 22/12).

## Kết quả (chat mới, 22:05 giờ VN 22/12)
- Gốc lỗi: `public/card/aroll_nenmo.mp4` (khai trong `src/kitlg/demo.v3.json`) chưa có trên VPS ở lượt 10:06 UTC → 404 khung 178. Đã tái hiện bằng `--public-dir` thiếu file.
- File thay thế được tạo 10:15 UTC, lượt 10:21 UTC đã xanh (393,9 s); handoff trên chỉ đọc `run.log` nên không thấy. Chạy lại 14:57 UTC: exit 0, 407,6 s, đỉnh RAM 6,1 GB, 2267 khung, giải mã sạch (`out/kit-lan2.mp4`).
- Nền đang là clip cold brew thế chỗ, không phải người nói thật. Chưa thử: tách người khỏi nền, ghép trọn video.
