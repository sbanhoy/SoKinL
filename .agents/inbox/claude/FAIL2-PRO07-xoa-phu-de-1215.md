# FAIL2: PRO-07 lỗi 2 (xoá phụ đề in sẵn của reel) trượt 2 vòng, dừng, không vòng 3

Pro, 15/12/2026. Theo PROTOCOL §3.8 + AGENTS §0.1. Ngưỡng KHÔNG nới.

## Hai vòng đã trượt (cùng cổng `qc/check_brooks_v2.py` V2, ngưỡng đặt trước: sáng còn sót < 0,2 %, độ sần trung vị ≥ 0,55, tệ nhất ≥ 0,35)
| vòng | phiếu | cách | sáng max | sần trung vị / min | khung vượt |
|---|---|---|---|---|---|
| (v1 delogo) | p1 | nội suy mép | 0 % | 1,24 / 0,83 | mắt: mảng mờ (anh Long bắt) |
| v2a (đạt số) | fonts | trung vị cả đoạn | 0,10 % | 3,10 / 1,21 | mắt: bóng chữ khi người cử động |
| 1 | `brooks-thu-v2` | v2b: khung trống gần nhất theo thời gian | **0,68 %** | 3,94 / 1,55 | 11/54 (7,09–8,34; 19,45–20,95 s) |
| 2 | `brooks-thu-v2c` | v2c: + lọc «vật đứng yên» theo hình | **0,43 %** | 4,01 / 1,59 | 6/54 (19,45–20,95 s) |
Vòng 3 (`brooks-thu-v2d`, chỉ siết tham số) Pro đã mở rồi tự dừng ở giây 29, không ghi file (`.agents/runs/brooks-thu-v2d/DUNG.md`). Mã v2d cất ở `ma/sach_phu_de.v2d-chua-chay.py`, chưa chạy.

## Gốc lỗi
Chữ gốc ở 6,84–8,44 s và 19,2–21,2 s đứng gần trọn đoạn, nên nhiều điểm KHÔNG có khung trống nào để lấp. Mọi cách lấp theo thời gian đều phải đoán, và sửa tham số chỉ đổi chỗ lộ. Người nói cử động ở 26–31 s cũng làm vùng lấp lởm chởm (soi `qc/xoa-phu-de.v2c.jpg`).

## Đổi hướng hẳn (cần chỉ huy chọn, mỗi hướng 1 lượt render ~45 s)
1. **Cắt khung bỏ vùng chữ** (Pro đề xuất): a-roll phóng 1,5x neo mép trên (máy cận mặt, gốc cũng có cú cận ở 29 s), dải chữ cũ y 1071–1350 bị đẩy xuống y ≥ 1600, khung chỉ còn vài chục px đáy và chữ ta che hết. Giá: hình nguồn 1008 px phóng ~1,8x nên mềm hơn; mất tay/ngực.
2. **Mảng tối có chủ ý**: gradient đen đáy 0→70 % từ y 52 %, đè lên lớp v2c; vết còn sót chìm vào tối, chữ ta trắng nổi trên đó. Giá: khung tối, lệch luật §1.4 (chỉ tối mép).
3. Che bằng lớp chữ ta: cần hộp/khối chữ phủ 836x231 px suốt a-roll, trái luật §1 «không hộp nền»: không đề xuất.
Cổng nghiệm thu cho hướng 1–2: đo sáng/sần trên **bản render cuối** (không chỉ trên a-roll trần) + soi mắt 16 khung a-roll.

## Bản giao lúc này
`out/brooks-thu.v2-sach.mp4` (a-roll v2c): hết mảng mờ delogo anh chê, còn vệt nhỏ ở 7,6 s và quanh chữ 19–21 s; **chưa đạt V2, chưa nghiệm thu**.
