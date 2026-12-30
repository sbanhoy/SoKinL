# world-anchored-behind-head

Khối chữ sau đầu người, đứng theo màn hình; mỗi từ co giãn chữ từ rộng về khít đúng tiếng hát, câu mới đẩy câu cũ lên.

**Họ:** Khối chữ sau đầu · **Điểm:** 5/5 · **Đã dựng nhại:** rồi, đo từng khung

## Tiếng

**C Hơi thở (Breath Whoosh)** · kêu: cụm đầu hiện · vì sao: khối chữ sau đầu, rất nhẹ. Mốc máy: `C@mo+3:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức (đo từng khung 30/12/2026, gốc 113; anh Long duyệt 30/12)

Ba lớp nền / chữ / người. Chữ ĐỨNG THEO MÀN HÌNH, không bám phòng hay máy (bản đọc mắt cũ ghi sai). Số theo khung 30 hình/giây.

- **Chữ:** dòng 1 Inter Tight nét 520 ép 0,904, cỡ 163; dòng 2 Inter nét 760 HOA ép 0,94, cỡ 225,5; từ đảo màu là Castoro nghiêng, cỡ 215,8, chân cao hơn 41,5 px, đè lên chữ trước 33 px; câu nối là Inter Tight nghiêng nét 540, cỡ 231. Font Khối Hẹp (`KhoiHepVN`). Bước dòng 173 px.
- **Vào:** từ hiện ngay, nhoè 2,9 px về 0 trong 16 khung; giãn chữ +0,257 em khép trong 32 khung, từ HOA không giãn. Cả khối phóng 1,347 về 1 và trôi lên 150 px trong khoảng 60 khung.
- **Đổi câu:** cụm cũ phồng trước 15 khung, rồi vọt lên 278 px, phóng 1,41, nhoè và tan trong 11 khung; cụm mới nở từ 0,73 và trồi lên trong 12 khung.
- **Mã:** `KhoaPhong` trong `nhom/khoi-tram.tsx`. Khối rộng thì tự bớt phần phóng để không tràn khung.
- Chữ «vevo» trong clip gốc là dấu của video, không thuộc kiểu này: không đưa vào.

## Khi nào dùng

Selfie, vlog đi trong nhà, câu ngắn 2-4 từ theo nhịp nhạc.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): chưa có mặt nạ người sát mép; đầu che mất chữ có dấu; phía trên đầu không còn chỗ.

## Việt hoá

Dòng luôn canh giữa; dòng dưới có dấu thì khe tự nới 0,06 lần cỡ chữ để dấu không chạm dòng trên; giãn chữ tính theo cụm NFC.

## Số đo từng mốc

**113-selfie-world-anchored-lyric** · «Show / YOU off» · video `7649000525660310815` giây 7.1 đến 10.4 · độ tin cao
- Chữ: «Show» chưa rõ, giống Helvetica Now / Neue Haas (S đầu nét cắt… 500-600, cao chữ hoa 123 px, dài 366 px (9,38 s), #FFFFFF; «YOU» cùng họ, giống Helvetica đậm 800, cao chữ hoa 165 px, dài 407 px, #FFFFFF; «off» serif nghiêng của cô ấy, chưa rõ, giống STIX Two / Times… 500, cao chữ x 104 px, cả f khoảng 210 px, #2B4256 trên nền be, chuyển xanh sáng #5CB8E8 ở hai chữ f…
- Khoá: Bước dòng 173 px = 1,05 lần cao chữ hoa YOU, khe giữa chân Show và đỉnh YOU chỉ 8-9 px. Show thụt phải 130 px so với Y. off cùng đường chân với YOU, chữ o đè TRƯỚC lên bụng phải chữ U khoảng 37 px, đuôi f thò xuống 10-12 px dưới chân YOU.
- Chất liệu: Chữ trắng đặc, bóng đen mềm khoảng dx 3, dy 4, nhoè 6-8 px, đậm 0,4. off hoà trộn nghịch sáng nên đổi màu theo nền. Không viền.
- Vào: don_vi: từ; khoảng cách ký tự co lại · huong: tại chỗ · quang_px: 0 · nhoe: khoảng 8-10 px mọi hướng ở khung đầu, hết ở khung thứ 6 · mo_tu: gần 1 ngay khung đầu · co_tu: khoảng 1,06 (cao S 50 px ô ở +133, 47 ở +333) · xoay_tu: theo máy nghiêng · dai_ms: 200 · so_khung_30: 6 · giat: nhanh rồi chậm dần: khe S-h 14 px ô ở +133, 9 ở +167, 6 ở +200, 4 ở +267, 2 ở +333 · le_ms: Show +133; YOU +367; off +467 (theo lời hát) · khac: giãn chữ từ khoảng +0,25 em về -0,03 em
- Giữ: đứng theo màn hình, thu nhỏ và trôi lên êm dần (đo lại 30/12).
- Ra: cach: bị dòng kế đẩy lên, phóng to và tan · huong: lên · quang_px: khoảng 208 px từ -667 tới -367 · dai_ms: khoảng 330-370 · nhoe: dọc khoảng 15-20 px ở -567 tới -500, sau đó rõ lại khi gần hết mờ · thu_tu: cả cụm cùng lúc; độ đục 0,85 ở -600, 0,6 ở -533, 0,35 ở -433, 0,15 ở -367, 0 ở -300; phóng 1 -> 1,25
- Không gian: Lớp SAU người: đầu và tóc che chữ w, nửa chữ U và phần lớn off (30-50% cụm) ở 1,5 giây đầu; khi cô quay đi, máy lộ dần từng chữ. Mặt chữ thẳng góc máy, không nghiêng.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/113-selfie-world-anchored-lyric/`

Luật chung: `../QUY-TAC-CHU.md`.
