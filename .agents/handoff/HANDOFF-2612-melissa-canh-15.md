# Handoff 26/12/2026 (bản 15): cảnh 66 đã đổi sang đúng font gốc, anh đã duyệt «Ổn»

Đường dẫn S, NH, D, T như bản 12 và bản 9. Bản 14 có trạng thái chung.

## Lời anh Long (nguyên văn)
«82 oke · 66 chữ ở đâu và chữ ở đây chưa giống gốc, toàn bộ text có font không giống gốc · 78 oke. Đã duyệt rồi»

## Đã làm (cảnh 66 `neon-bubble-sandwich`)
- Font gốc tìm bằng khớp điểm ảnh: neon DynaPuff 500, «Else» Castoro nghiêng, «can you get» Inter Display 600, «That» Inter 750 bẻ nghiêng 9 độ; bóp ngang 0,91-0,94.
- Font đã thêm dấu Việt: `assets/reusable/fonts/dynapuff-castoro-vn/` (`chay.sh` dựng lại).
- Mã: `NH/neon-ruot-a.tsx`, `neon-ruot-a.ong.tsx`, `S/phong.ts`, đã chép sang `T/ma`. `kiem_nhom.py neon-ruot-a` 0 lỗi, tsc sạch.
- Ảnh so gốc `D/soi/canh-66/canh66-so-goc.png` đã gửi Telegram. Script dò font để cùng thư mục.
- Đã render vào cuộn 2 v3. Đã commit cùng cảnh 61 (anh bảo 26/12), CHƯA push.

## Việc tiếp
1. Cuộn 2 v3 đã gửi. Cảnh 61: anh chê «chữ căn nhà bị mờ», đã sửa mã (nhoè có mức sàn 8 px, giờ tắt về 0), CHƯA render lại vào cuộn.
   Đang hỏi anh: serif nghiêng của Melissa là Castoro (cảnh 61 khớp 0,979, Noto Serif Display đang dùng 0,80), có đổi cho các kiểu còn dùng `MoNotoSerif` không (8 tệp nhóm). Trả lời xong thì sửa rồi render cuộn 2 v4 một lần.
2. Anh nhắn số cảnh khác thì sửa cảnh đó. Font chưa giống thì quét Google Fonts trước, xem ghi nhớ `tim-font-goc-quet-google-fonts`.
3. Việc còn lại của bản 14: 20 kiểu chưa đo chắc giãn chữ, cuộn cảnh 1-21 chưa render lại.
