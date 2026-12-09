# B0d — dò mặt thêm profileface, đo trên đáp án mắt B0c (không thay `scripts/`)
Đo 396 ô (36 lưới B0c, loại 36 ô `mo-ho`). Hai bản dùng **cùng khung** (3 khung/ô 0,25/0,5/0,75, rộng 360 px xám), chỉ khác bộ cascade.

| nhóm | bản cũ | bản mới | chênh |
|---|---|---|---|
| tổng 396 ô | **82,07 %** (325) | **83,59 %** (331) | +1,52 điểm % |
| brooks 185 ô | 78,38 % (145) | 81,62 % (151) | +3,24 điểm % |
| v4 211 ô | 85,31 % (180) | 85,31 % (180) | 0 |

**fn giảm:** bỏ sót người nói 26 → 18 ô, recall người nói 0,883 → 0,919. **fp tăng:** 45 → 47; hai ô mới sai là `brooks-L14` 1,0 s và 4,5 s, đều là ảnh chân dung tĩnh trong khung dựng nhiều lớp (video teardown), không phải cảnh nói.
**8 ô mới bắt đúng**, gồm 2 ô chỉ huy đã soi mắt: `brooks-L05` 8,5 và 10,0 s; thêm L15 11,0/13,5 · L16 5,0 · L18 0,5 · L21 9,0/9,5.
Hồi quy **không đổi dòng nào**: P07 13/13, v4 1/13, B2b 13/13; 13 luật × 3 video giống hệt đến 2 chữ số thập phân (`hoi-quy.tsv`).
**Chưa nên thay vào `scripts/`.** Tăng 1,52 điểm % là thật nhưng nhỏ, dồn hết ở Brooks, còn fp tăng đúng ở loại video dựng nhiều lớp mà bản cũ đang xử đúng. Muốn thay thì phải đặt ngưỡng riêng cho profileface (minNeighbors cao hơn) để giữ 2 ô L14, rồi đo lại trên 288 ô B0b. Ngoài phạm vi phiếu này.
