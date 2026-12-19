# blueprint · bylucus style 06

**Loại:** B-roll / FS vẽ bằng mã, **kit cứng @bylucus** (anh 18/12: đóng khung, giữ gu riêng; luật sàn chống AI không áp). Brief chất lượng B1–B6, môi trường, quy trình, âm thanh, ghép luật xưởng: `../kit-bylucus.md` (dán brief TRƯỚC prompt). Ưu tiên chung: `../UU-TIEN.md`.

## Prompt gốc + khi nào dùng (nguyên văn)

Thay `[…]` bằng dữ liệu thật (luật «nguồn chân thật»: toạ độ, số, tính năng phải đúng).

**06 · /BLUEPRINT: bản vẽ kỹ thuật.** Dùng với cảnh quay thẳng từ trên xuống (mái nhà, hồ bơi, đường, bàn làm việc).
> Turn my top-down drone clip [FILE] into a blueprint. Find the edges in every frame and draw them as white lines on blueprint blue with a faint grid. The drawing spreads out from [FEATURE, like the pool], then the real footage floods in through the lines. Add 3 numbered tags with leader lines ([FEATURE 1-3]) and a title block: 'PLAN VIEW / SHEET A-01 / NOT TO SCALE'. About 3.5 seconds.

Thực thi: dò cạnh từng khung bằng ffmpeg (`edgedetect`) xuất chuỗi PNG rồi đưa vào Remotion làm lớp mặt nạ.
