# Đề xuất sửa bộ dò mặt của gói training DSH (04/12/2026, chờ anh duyệt, chưa sửa gì)

**Đính chính:** bộ dò mặt nằm trong `dsh-train-chuyen-dong-broll/scripts/` (`do_broll.py`, `nhan.py`, `do_chuyen_dong.py`: `haarcascade_frontalface_default`), là code của gói này, KHÔNG phải bộ kiểm khoá ở `tools/`. Trước đó em ghi nhầm là tầng khoá.

**Vấn đề (đo ở B0b, B0c, em xem mắt L05, L06):** Haar frontal chỉ bắt mặt nhìn thẳng, cỡ vừa. Bỏ sót mặt to cận cảnh, mặt nghiêng 3/4. 14/288 ô ở B0b bị gán `khac` dù là người nói. Hệ quả: nhãn `aroll`/`broll` sai ở cảnh cận mặt, kéo theo các luật dựa vào tỉ lệ B-roll và khối người nói (CD2, CD3, BR1, BR2...) có thể lệch trên video kiểu Brooks.

**Đề xuất (nhỏ, theo thứ tự):**
1. Thêm `haarcascade_profileface` (cùng bộ cascade có sẵn trong OpenCV), lật ảnh để bắt cả hai phía, và bỏ giới hạn trên về cỡ mặt; vẫn giữ ngưỡng ≥ 12 % bề rộng.
2. Nếu vẫn sót: thử `cv2.FaceDetectorYN` (YuNet) nếu build OpenCV hiện có hỗ trợ và có file model; thêm vào chỉ khi đo thấy khớp đáp án mắt tốt hơn.
3. Đo trước/sau trên 396 ô của B0c (đáp án mắt `chay/b0c/dap-an-mat/`) và 288 ô của B0b: chỉ nhận bản sửa nếu số ô nhãn máy khớp đáp án mắt tăng và không làm hỏng P07 (13/13) và v4 (1/13).
4. Chụp lại `SHA256SUMS` và chạy lại `kiem_video.sh` trên v4, P07, B2b; ghi sự khác biệt vào `HANDOFF`.

**Rủi ro:** đổi nhãn máy làm số đo cũ (B0, B2, B2b) lệch; cần chạy lại B0 để so. Đây là việc R1 trong phạm vi nhánh; em đề xuất giao DSH một phiếu `cdbr-b0d-sua-bo-do-mat`, em kiểm lại bằng đáp án mắt.

**Quyết định M3 (anh chốt 04/12 "Oke được"):** M3 ở mức GỢI Ý chỗ cần soi trên bản dựng đơn lớp; không làm điều kiện dừng.
