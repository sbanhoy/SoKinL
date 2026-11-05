# facts.md — system-decode / một đơn hàng online đi qua 5 trạm

Nguồn khung (G1): `sokinl-ai/docs/research/KIT-SYSTEM-DECODE.md`.
Video mẫu mổ một **băng chuyền** thương mại điện tử thành 5 trạm, chỉ mô tả **cơ chế**, không nêu số liệu của
bất kỳ sàn nào. Mọi con số về thời gian giao hàng đều bị bỏ: không có nguồn kiểm được cho từng sàn.

## Chuỗi trạm (mô tả cơ chế chung, đúng cho phần lớn sàn TMĐT)

| # | Trạm | Việc xảy ra | Đầu ra |
|---|---|---|---|
| 1 | Nhận đơn | Hệ thống ghi đơn, xác nhận thanh toán, giữ chỗ tồn kho | Đơn đã xác nhận |
| 2 | Kho | Tìm đúng món, đóng gói, dán nhãn vận chuyển | Kiện hàng có nhãn |
| 3 | Trung chuyển tỉnh | Hàng về kho gom của tỉnh nhận | Kiện hàng trong kho tỉnh |
| 4 | Gom tuyến | Xếp kiện theo tuyến giao, chờ đủ chuyến mới phát | Chuyến đã đóng |
| 5 | Giao chặng cuối | Người giao nhận chuyến, đi từng điểm | Hàng tới tay |

## Chỗ hỏng (điểm nghẽn)

Trạm 4 gom nhiều kiện lẻ thành một chuyến. Tuyến càng ít đơn thì thời gian chờ gom càng dài, nên kiện **đã tới
tỉnh** mà trạng thái vẫn đứng yên. Đây là lý do phổ biến của "hàng tới tỉnh rồi nằm im", không phải hàng mất.

## Cách kể (theo nguồn systems thinking)

- Nói bằng **quan hệ giữa các phần** (đầu vào → đầu ra), không đọc danh sách bộ phận.
- Mỗi trạm phải nêu được **cái gì vào, cái gì ra**; thiếu một trong hai là người xem không hiểu vì sao thứ tự quan trọng.
- Phải có **một chỗ hỏng** và nói rõ nó nằm ở trạm nào, vì sao trạm đó là chỗ nghẽn.

## Điều cấm trong video mẫu

- Không nêu tên sàn, không nêu thời gian giao cam kết của sàn nào.
- Không nói "hàng bị mất" khi thực chất là đang chờ gom chuyến.
- Không hứa "chọn tuyến nhiều chuyến là nhanh hơn X ngày" — chỉ nói hướng, không hứa số.
