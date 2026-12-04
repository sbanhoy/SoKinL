# B0 chẩn đoán: v4 vs P07 (số đo từ kiem_video.sh)

- status: done · đo 2026-12-02 · chỉ đọc, không dựng lại video
- v4: 1/13 luật đạt (chỉ BR5). Trượt 12: CD1 CD2 CD3 CD4 CD5 CD6 CD7 BR1 BR2 BR3 BR4 BR6
- P07: 13/13 đạt (CD1 38,4 · CD2 5,60 · CD4 76,7 % · CD7 82,8 · BR1 24,8 · BR3 15,4 · BR4 0,97) → bộ kiểm không báo động giả trên video chuẩn
- Không đo được: CD7 và BR4 của v4 (`None`) vì có 0 clip quay thật; đã ghi rõ "không đo được", không bịa số

## 3 nguyên nhân gốc
1. **Không có clip B-roll, cảnh khai B-roll lấp bằng A-roll.** `khai_broll_ma_la_aroll` 15,74/15,74 s = 100 %, `ti_le_quay-that` 0 %, 0 clip/phút. Một lỗi này kéo sập 5 luật: BR1 BR2 BR3 BR4 CD7. Đúng bài học 02-luat §3.1: không có clip thì phải báo, không dựng A-roll tạm.
2. **Nhoè vào là chuyển cảnh mặc định, cắt cứng gần như không dùng.** 24/25 điểm cắt là `vao-mem`, `ti_le_cat_cung` 4,0 %, kèm 6 lần nhoè tại chỗ mà hình không đổi (7,93 · 19,13 · 27,87 · 62,60 · 64,20 · 65,73 s) → CD4 + CD5. Mật độ chỉ 19,8 điểm/phút vì mỗi cú nhoè "đỡ" một lần cắt thật (CD1).
3. **Khung đứng yên quá lâu, không có vật mới vào.** A-roll liền 21,47 s (51,60-73,07), khối 8,13 s (60,33-68,47), thẻ kem 5,53 s (12,53-18,07), trung vị thẻ 4,1 s → CD2 CD3 BR6. Thêm lỗi bố cục: tâm mặt X 56,7 %, dải 51,4-61,1 %, lệch phải khung (CD6).

## Chỗ bộ kiểm có thể sai (đọc số phải trừ hao)
- **Haar (CD6):** mặt nghiêng, tay che, kính trễ là mất dấu; dải p10-p90 rộng 9,7 điểm % cho thấy dao động do bắt mặt, không hẳn do khung. Ngưỡng 42-55 % đã nới sẵn cho Haar.
- **Nhãn khai (BR2, CD3):** `nhan.py` xếp cảnh theo manifest. Cảnh `trans` 73,07-75,60 bị xếp `do-hoa`, cảnh `broll` bị xếp `aroll` — đếm theo khai là đúng ý luật, nhưng đừng đọc nhầm là nhãn hình.
- **CD2 dễ hơn luật:** máy chấm ≤ 6,0 s trong khi luật viết 4,5 s; P07 5,60 s vẫn PASS. Đừng coi PASS là đạt 4,5 s.
