# rolling-word-slots

Từ bật cứng đúng tiếng nói, từ cuối cụm cũ thành dòng đầu cụm mới, rồi thay từng từ tại chỗ.

**Họ:** Chuyển động riêng · **Điểm:** 4/5 · **Đã dựng nhại:** rồi, đo từng khung 29/12/2026 (anh Long duyệt)

## Tiếng

**O Tích đếm (UI Tick)** · kêu: mỗi ô dừng · vì sao: ô cuộn thay từ. Mốc máy: `O@nhip:1 O@cham:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức (đọc mắt, chưa dựng thử)

Grotesk kiểu Helvetica nét 500-700, giãn -0.06 em, tỉ lệ cỡ 0.44 / 1 / 0.69, một từ màu #3DB9E1. Từ mới bật 1 khung hoặc trượt từ trái 410 px trong 9 khung (đục 0.4 lên 1) về mép phải chung. Đường chân 0.77-1.0 lần cao nét lên. Lớp sau người có từ Now đen cao 344 px trồi 280 px trong 9 khung.

## Số đo từng khung (29/12/2026, thay phần đọc mắt khi hai bên lệch nhau)

Mã: `ma/nhom/dong-rieng-a.tsx`, component `TruotO`. Khung rộng 1080, 30 hình/giây, khung 0 là lúc từ lớn bắt đầu trồi.

- **Font:** cả cụm là một họ grotesk nét 600, giãn -0,061 em. Chữ thường trùng Inter Display 600; chữ N gốc có khía mực cong mà không font Google nào có, nên dùng Inter vẽ lại chữ N (`InterKhiaVN-600`, tạo bằng `fonts/dynapuff-castoro-vn/khia_67.py`).
- **Cỡ:** từ lớn 473, dòng màu 166,5, dòng trắng 116, dòng nhỏ 71. Màu #33B1EA, từ lớn đen thuần.
- **Mốc:** dòng nhỏ khung 10, dòng màu 14, dòng trắng 20, cụm hai 27 (dòng cuối 29), cụm cuối thay từng từ từ khung 48, mỗi từ 3 khung, tắt cứng khung 60.
- **Từ lớn:** trồi 269, 202, 146, 103, 67, 41, 22, 10, 3, 0 px; tắt cứng lúc cụm hai vào.
- **Từ đổi chỗ:** từ cuối cụm một trôi từ dòng ba lên dòng một trong 10 khung, chậm ở hai đầu.
- **Từ trượt:** từ trái 418 px về 0 trong 13 khung, đục 0,6 lên 1 trong 8 khung.
- **Ô tích:** nét chạy vẽ khung và dấu tích cùng lúc 18 khung, ô sau trễ 4 khung, mờ dần khi cụm cuối vào.
- **Chân dòng:** nhỏ tới màu 88, màu tới trắng 68, cụm hai 61 và 85. Cụm cuối cao hơn 8 px; từ nối thêm thấp hơn 10 px.
- **Tiếng Việt:** thân chữ được lấn nhau như gốc, còn dấu, chấm nặng và đuôi g, y phải hở (móc g chạm chữ dưới sẽ đọc thành dấu). Dòng có dấu vì vậy thưa hơn gốc.
- **Chọn từ lớn:** đầu người che khúc giữa, nên chọn từ còn đoán được khi mất giữa («Nhà» được, «Nay» thành «N y»).

## Khi nào dùng

Đoạn nói nhanh nhiều từ ngắn.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): ngay trước đó đã có một cú động mạnh khác.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Nới đường chân lên 1.05 trở lên. Dùng Inter Tight 600.

## Số đo từng mốc

**025-rolling-stack-with-checkboxes** · «Now / this / home / checks / every / box» · video `7664592463520156958` giây 26.2 đến 28.5 · độ tin cao
- Chữ: «Now» grotesk kiểu Helvetica, chưa rõ, giống Neue Haas Grotesk /… 700, cao chữ hoa N 344 px, rộng 884 px, #000000; «this» cùng họ 500, cao h 52 px, rộng 98 px, #FFFFFF; «home» cùng họ 700, cao h 119 px, cao x khoảng 89 px, rộng 385 px, #3DB9E1; «checks / every / box» cùng họ 500-600, cao h 82 px, cao x khoảng 65 px; rộng 337 / 253 / 171 px, #FFFFFF
- Khoá: Cụm 1: this cưỡi vai chữ h của home (đáy this thấp hơn đỉnh h khoảng 30 px); checks chồng đáy home khoảng 14 px, đường chân home tới checks 68 px. Cụm 2: canh phải thẳng ở x=655; đường chân checks tới every 63 px, every tới box 82 px (0.77 và 1.0 lần cao h); đuôi y của every cắm xuống bên phải chữ x của box. Ô tích: cạnh 114 px, nét 8 px, cách nhau 149 px, mép trái x=777.
- Chất liệu: Chữ trắng có bóng mềm nhỏ (khoảng 0,3 px, nhoè 8, đậm 0.35). Now đen có bóng sát tường mờ xuống dưới khoảng 4 px. Không viền, không quầng. Ô tích đen có bóng mềm.
- Vào: don_vi: từ · huong: Now từ dưới lên; this, home, checks bật cứng tại chỗ; every, box trượt từ trái · quang_px: Now khoảng 280; every khoảng 410; box khoảng 420 · nhoe: không nhoè chữ dù cảnh nhoè mạnh khi cắt · mo_tu: bật cứng 1; every, box từ khoảng 0.4 · co_tu: 1 · xoay_tu: · dai_ms: Now khoảng 300; bật cứng 1 khung; every/box khoảng 300 · so_khung_30: 9 / 1 / 9 · giat: Now còn cách đích 277, 202, 150, 104, 68, 42, 23, 10, 3, 0 px (chậm dần đều). every (mép phải) còn cách 414, 218, 137, 91, 59 px · le_ms: Now +133, this +467, home +600, checks +800, every +1033, box +1100 · khac: Khi every vào thì this và home…
- Giữ: Đứng yên theo khung; cụm 2 co về mép phải chung trong khoảng 300 ms.
- Ra: cach: thay từng từ vào đúng dòng cũ, cắt cứng · quang_px: · dai_ms: 1 khung mỗi từ · thu_tu: checks thành Are (-567), every thành you (-467), box thành going (-367), to thêm vào (-267); ô tích mờ dần 300 ms
- Không gian: Now ở SAU người và sau tấm khung tranh, mặt che gần hết chữ o; chữ nhỏ ở TRƯỚC ngực; ô tích ở nền tường bên phải, ô dưới sát sau vai.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/025-rolling-stack-with-checkboxes/`

Luật chung: `../QUY-TAC-CHU.md`.
