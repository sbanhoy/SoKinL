# globe · bylucus style 04

**Loại:** B-roll / FS vẽ bằng mã, **kit cứng @bylucus** (anh 18/12: đóng khung, giữ gu riêng; luật sàn chống AI không áp). Brief chất lượng B1–B6, môi trường, quy trình, âm thanh, ghép luật xưởng: `../kit-bylucus.md` (dán brief TRƯỚC prompt). Ưu tiên chung: `../UU-TIEN.md`.

## Prompt gốc + khi nào dùng (nguyên văn)

Thay `[…]` bằng dữ liệu thật (luật «nguồn chân thật»: toạ độ, số, tính năng phải đúng).

**04 · /GLOBE: quả cầu.** Dùng khi lời nhắc khoảng cách, quê ↔ nơi ở, quốc gia, «đi xa». **Đã dựng: `bylucus-globe`** (`S/remotion/src/bylucus/Globe.tsx`, props qua zod).
> Make a dark dotted-land globe that rotates and zooms toward [REGION]. An orange arc lifts and draws from [HOME TOWN, lat/long] to [WHERE YOU ARE, lat/long], with pulsing dots at both ends and numbered labels. Count the distance up in km (calculate it properly), with a small line underneath: '[YOUR LINE]'.

Mẹo: làm cho cá nhân. Km tính bằng great-circle (`geoDistance × 6371,0088`), không gõ tay.
