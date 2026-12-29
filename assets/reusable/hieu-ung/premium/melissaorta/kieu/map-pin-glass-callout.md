# map-pin-glass-callout

Bảng kính tối viền vàng cắm que xuống điểm đất, co theo máy bay lùi.

**Họ:** Phụ kiện và thẻ · **Điểm:** 3/5 · **Đã dựng nhại:** rồi, chuyển động đo từng khung 29/12/2026

## Tiếng

**M Chạm kính (Glass Clink)** · kêu: bảng kính ghim xuống · vì sao: ghim bản đồ. Mốc máy: `M@cham:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức (đọc mắt, chưa dựng thử)

Bảng 598x222 px, bo 32, viền 5 px #F6DF5A, nền rgba(62,82,87,.6) kèm backdrop blur 6-8 px; que 5x320 px; chấm 22 px; chữ giống DM Sans 600 cao hoa 42 px. Vào 10 khung: mờ từ giữa ra hai đầu, blur ngang 26->0. Vị trí theo track, scale 1->0,62 quanh chấm trong 18 khung khi máy lùi. Ra 9 khung: chữ khép từ hai đầu vào giữa, khung theo sau 3-4 khung.

## Chuyển động đo lại 29/12/2026 (30 hình/giây, từng khung)

- Bảng, que và chấm là MỘT khối dính vào điểm đất: trôi ngang chậm dần theo cú lia, còn khoảng 3 px mỗi khung lúc giữ, máy lùi thì co về 0,63 quanh chấm. Không tự bay, không vẽ dần.
- Vào: viền, nền, que rõ dần đều cả bảng trong khoảng 8 khung; chữ rõ từ giữa ra hai đầu, hai đầu trễ hơn, xong ở khoảng khung 14. Nhoè ngang theo tốc độ trôi.
- Ra: chữ tắt từ hai đầu vào giữa trong khoảng 9 khung; viền và que tắt sau, nền kính tan cuối.
- Dùng: `GhimKinh` với `dich` và `tiLe` là hàm theo khung, `lia={0}` khi `dich` đã chứa cú lia; nền phải đi cùng đường với ghim. Phụ đề chạy dưới (`LoiDuoi`) bật từng từ, `*từ*` là chữ đậm. Mẫu so với gốc: mục "83" trong `so-60.xem.tsx`.

## Khi nào dùng

Nêu tiện ích lân cận trên cảnh bay.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): phụ kiện không mang thông tin.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Thoáng, chỉ cần font đủ dấu; tên dài thì nới bảng giữ lề ngang 108 px.

## Số đo từng mốc

**098-map-pin-callout** · «Parkway Plaza (bảng ghim)» · video `7626744749579439391` giây 4.2 đến 7 · độ tin cao
- Chữ: «Parkway Plaza» chưa rõ, giống DM Sans (a hai tầng, y đuôi thẳng, l thẳng… 600, cao chữ hoa 42 px, dài cả dòng 382 px (khung 5,17 s), #FFFFFF
- Khoá: Một dòng, giữa bảng 598x222 px, bo góc khoảng 32 px. Chữ chiếm 64% bề ngang bảng, 19% chiều cao. Tâm chữ lệch lên khoảng 6 px so với tâm bảng. Thân ghim dài 320 px từ giữa cạnh đáy, chấm tròn đường kính 22 px.
- Chất liệu: Bảng kính tối: phủ xám lục khoảng #3E5257 mờ 55-65%, nền sau thấy vệt ảnh bị nhoè ngang (backdrop blur), không thấy bóng đổ. Viền vàng #F6DF5A dày 4-5 px; thân ghim cùng màu dày 5 px; có quầng nâu cam nhạt rộng khoảng 60 px quanh nửa dưới thân ghim.
- Vào: don_vi: cả khối · huong: không tự bay; hiện mờ tại chỗ trong khi máy đang lia ngang chậm lại · quang_px: bảng đi sang trái theo cảnh: mép trái so với ô +133: 128 -> +200: 97 -> +300: 69 -> +400: 59 -> +600: 45 -> +800: 37 -> +1167: 22 (px ô, nhân 2,6:… · nhoe: nhoè ngang theo cú lia: mép trái bảng nhoè rộng khoảng 26 px ở +200, còn khoảng 10 px ở +300, hết ở khoảng +500 · mo_tu: 0 ở +67, thấy mờ ở +133, khoảng 0,5 ở +200, gần 1 ở +400 · co_tu: 1 (bảng luôn 230 px ô = 598 px) · xoay_tu: 0 · dai_ms: khoảng 330 (từ +67 tới +400) · so_khung_30: 10 · giat: bước theo khung: 18, 13, 15, 8, 5, 3, 4, 3 px ô rồi 1-2 px:…
- Giữ: Bám điểm đất (bãi xe). Tới 5,6 s chỉ trôi nhẹ theo máy; 5,6 đến khoảng 6,3 s máy lùi: bảng co 598 -> 385 px (6,13 s) -> 371 px, tức còn 62%, toàn bộ bảng, chữ, viền, thân cùng co một tỉ lệ quanh chấm đất.
- Ra: cach: mờ từ hai đầu vào giữa · huong: không dời, chỉ trôi theo cảnh · quang_px: 0 · dai_ms: khoảng 300: chữ bắt đầu nhạt ở hai đầu từ -300, khung nhạt từ -200, hết ở -67 · nhoe: hai mép trái phải của bảng nhoè dần ở -167 tới -100 · thu_tu: chữ (từ ngoài vào trong) -> viền và thân -> nền bảng tan sau cùng ở -33
- Không gian: Lớp phẳng quay mặt về máy, neo bằng chấm trên đất; không nghiêng. Nằm sau phụ đề chạy (phụ đề đè lên chấm).

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/098-map-pin-callout/`

Luật chung: `../QUY-TAC-CHU.md`.
