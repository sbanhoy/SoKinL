# side-whip-stair-stack

Khối quét ngang từ trái vào thành vệt nhoè. Hai biến thể: phanh êm (mặc định, mốc 010), hoặc vọt quá đích rồi lắc về (mốc 008).

**Lưu ý:** Bản lắc (008, đã nhại): vọt +99 px, lùi -42 px, yên ở khung 62; chỉ dùng khi muốn vui. Bản êm (010): số đo ở mục ngay dưới phần Tiếng.

**Họ:** Khối chữ sau đầu · **Điểm:** 4/5 · **Đã dựng nhại:** mốc 010 đo lại từng khung, anh Long duyệt 29/12/2026; mốc 008 khớp 85/100

## Tiếng

**D Quất máy (Whip Whoosh)** · kêu: khung quét ngang nhanh nhất · vì sao: quét ngang 354 px. Mốc máy: `D@nhanh:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Số đo từng khung (mốc 010, đo lại 29/12/2026, bản anh Long duyệt)

Gốc: «The Lehigh Acres / you see today / isn't gonna be / the Lehigh Acres / you see tomorrow», clip gốc 59,94 hình/giây. Khác với các mục dưới thì lấy số ở đây.

- **Font:** Khối Thỏ (`khoiThoSit`, `khoiTho`), cỡ 142 / 185,5 / 120,5; giãn -0,077 / -0,075 / -0,043.
- **Xếp:** bước chân 107,6 rồi 56,9 px. Dòng đầu thụt 0,05, dòng cuối thò phải 0,146 bề ngang từ to. Từ to đen tuyền trên nền sáng, trắng trên nền tối; các dòng khác trắng.
- **Vào:** cả khối cùng lúc từ bên trái, 595 px, hãm dần, đứng yên sau 34 khung (nhịp 60). Bảng `QUET_Y` trong `dong.ts`. Acres KHÔNG trễ 33 ms như ghi ở dưới.
- **Ra:** tăng tốc sang phải, mỗi khung nhanh gấp 1,67, hết sau 14 khung (`QUET_RA`).
- **Nhoè:** 16 bản chữ rải đều, vệt dài 1,75 lần quãng đi mỗi khung, trộn theo ánh sáng tuyến tính (`VetHop` trong `ChuMo.tsx`).
- **Bóng:** 4, 4, nhoè 11,5, đậm 0,27, kể cả chữ đen.
- **Cụm nối trước ngực:** kiểu `side-whip-chest-lines`, cùng font cỡ 120,5, bước 79,5 (hai dòng) hoặc 70 và 66 (ba dòng), dòng hai cho nền thấm 0,15. Có trong mã, chưa đưa vào kho nên máy không tự chọn; phải đặt trước lớp người.
- **Câu Việt đã duyệt:** «Khu / Cam Lâm / này», «anh thấy / hôm nay», «sẽ không / còn là», «anh thấy / ngày mai».
- **Lệch còn lại:** từ to dao động trung bình 2,1 px; vài khung nhoè nặng của cụm trước ngực lệch 40 tới 63 px. Gốc nháy lại khối hai khung sau khi đã bay ra: lỗi dựng, không chép.
- **Dấu nặng:** nền tối thì mọi dòng cùng trắng; dấu nặng dòng trên rơi đúng trên chữ dòng dưới («hộ» trên «Genesis») trông như dấu của dòng dưới. Tránh thì đổi chỗ ngắt dòng.
- **Đã thử khung tĩnh 29/12:** sáu câu trên clip TT Genesis khung ngang (máy lia, nền tối và sáng), kể cả hộp nhỏ: đủ dấu, đúng lớp người. Chưa xem dạng chuyển động trên clip này.
- **Chưa đo lại:** bản lắc `side-whip-stair-swing` (mốc 008) và mốc 073.

## Công thức đã thử (mốc 008)

Poppins Bold letter-spacing -0.03em, bề ngang mực ép: million 322, recreational 710, trail 225 px. $ và 1: Montserrat 800 cỡ 190; số 0: Jost 800 cỡ 193 ép ngang 102 px. Đích x/chân (hộp 1080x520, gốc 0,560): $ 313, 1 421, 0 508 chân 248; a 618 chân 160 trắng đục 0,72; million 568 chân 247; recreational 212 chân 319; trail 650 chân 395. Lớp: từ sau đè từ trước, sau người. Khung đầu (30fps từ t=2,2s): $10+a+million 1; recreational 10,2; trail 18,15. Độ lệch ngang chung f(k): 0:-150, 1:-71, 2:-19, 3:14, 4:40, 5:59, 6:74, 8:92, 10:99, 13:94, 16:76, 19:51, 22:23, 25:-2, 28:-22, 31:-35, 37:-42, 43:-31, 49:-15, 55:-4, 62:0. Nhoè ngang stdDev=0,3*vận tốc, tối thiểu 1,4; mờ 0,8 lên 1 trong 2 khung. Bóng 0 0 9px rgba(40,50,60,.26). Bạc: gradient ngang #d4d3d5 0, #c4c3c5 26%, #b8b7ba 43%, #f0eff1 45,5%, #f6f6f6 53%, #bdbcbf 58%, #b0aeb1 61-95%, #8d8b8e 96,3%, #fff 97,8%, #d5d4d6 99,4%; vệt tối nhỏ ở chấm i.

Còn lệch: Font gốc khác: số 1 gốc có mũ xiên nhọn, số 0 lòng hẹp cạnh thẳng, chữ l cuối gốc hơi mảnh; phải ghép 3 font cho $10. Chữ a bản nhại nhạt hơn gốc một chút. Khung +67 bản nhại nhoè hơn gốc. Bạc phẳng hơn: gốc có chuyển sáng dọc nhẹ và mép mềm. Không có khung nền sạch: nền ghép từ 3 khung (t=2,20; 2,267; 4,30 s) căn lại, người lấy từ khung gốc. Lối ra (cắt thẳng khoảng 4,28 đến 4,30 s) chưa có cột nhại.
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/008-stair-step-build.png`

## Công thức gốc (đọc mắt)

Phần của mốc đã thử ở trên: bỏ, dùng bản đã thử. Phần của mốc khác: biến thể chưa thử, dựng một khung so với bản gốc trước khi dùng.

x(khung) = -700 * 0,75^khung (12 đến 13 khung tới 98%), quãng thấy được 140 đến 350 px, nhoè ngang bằng khoảng nửa vận tốc, khung đầu 90 đến 150 px. Bậc thang: từ sau bắt đầu lệch phải 28 đến 330 px, bước chân 59 đến 108 px, dòng sau đè dòng trước 23 đến 27 px. Ra (010): dịch 9, 33, 70, 150, 400 px rồi mất, tổng 200 ms. 008 còn lắc ngang từng dòng biên 25 đến 50 px sau khi vào. 010 tách thành hai cụm cùng font: một sau đầu, một trước ngực.

## Khi nào dùng

Con số hoặc tên riêng dài; đổi ý nhanh trong một cảnh máy đứng yên.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): chưa có mặt nạ người sát mép; đầu che mất chữ có dấu; phía trên đầu không còn chỗ.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Nhoè ngang không ảnh hưởng dấu. Số tiền Việt: số to đen, đơn vị nhỏ lấp góc.

## Số đo từng mốc

**008-stair-step-build** · «$10 / million / recreational / trail» · video `7719512846584876318` giây 2.2 đến 4.5 · độ tin cao
- Chữ: «$10» chưa rõ (số 1 không chân, số 0 lòng hẹp hai cạnh thẳng),… 900, cao số 140, ngang 295, #000000; «a» như trên 900, cao chữ x khoảng 60, #ffffff gần chìm vào trời; «million» như trên 900, cao chữ x 60, nét lên 80, ngang 322, #ffffff; «recreational» như trên 900, cao chữ x 67, nét lên 84, ngang 710, trên trời #a9a7aa, trên cây #cfcfcf; «trail» như trên 900, cao chữ x 63, ngang 225, #ffffff
- Khoá: Đo ở 3,40 s: chân $10 708, million 705, recreational 777, trail 853 (bước 72 và 76 px, khoảng 0,62 đến 0,66 cỡ chữ). million bắt đầu lấn vào số 0 khoảng 40 px và nằm trên. Đỉnh l, t của recreational chạm đáy million. a nhỏ lấp góc trống phía trên million, sát phải số 0. Mép trái: recreational 80, $10 153, million 410, trail 595.
- Chất liệu: Chữ trắng có bóng xám mềm nhoè khoảng 12 px, độ đậm khoảng 0,25, gần như không lệch. recreational đổi độ xám theo nền: sáng trên cây tối, xám trên trời sáng, tức đảo màu một phần. Chữ l cuối có vệt nhoè ngang còn sót.
- Vào: don_vi: từ · huong: ngang, từ trái sang phải · quang_px: $10 thấy 59 ô = 137 px; recreational 123 px; trail 140 px · nhoe: ngang, khung đầu khoảng 90 đến 100 px, chữ thành vệt · mo_tu: 0,3 đến 1 trong khoảng 130 ms · co_tu: 1 · xoay_tu: 0 · dai_ms: 270 tới gần đứng · so_khung_30: 8 · giat: nhanh rồi chậm dần. Mép trái $10 theo ô: 62, 81, 92, 101, 110, 116, 120, 121 · le_ms: $10 và million +67, a +133, recreational +367, trail +633: theo lời nói, khoảng 270 đến 300 · khac: cụm trước quét ra phải trong 67 ms ngay trước đó
- Giữ: mỗi dòng còn lắc ngang riêng, biên lớn và chậm: từ 3,02 đến 3,78 s mép trái $10 203, 153, 175; recreational 175, 80, 52; trail 617, 595, 512. Lệch pha nhau nên bậc thang co giãn liên tục
- Ra: cach: cắt thẳng giữa -233 và -200, Well đen trồi từ dưới thế chỗ · quang_px: · dai_ms: 33 · thu_tu: cả khối
- Không gian: sau người, đầu che chữ ea giữa recreational (khoảng 100 px). Song song khung.

**010-front-back-double-stack** · «The / Lehigh / Acres, cùng lúc you see / ? (vệt nhoè)» · video `7719512846584876318` giây 31.1 đến 32.9 · độ tin cao
- Chữ: «The» chưa rõ, giống Gilroy/Montserrat Alternates đậm nhất 900, cao chữ hoa T 102, #ffffff; «Lehigh» như trên (e cắt chéo, g một tầng, chấm i tròn) 900, cao chữ hoa L 131, ngang 557, #000000; «Acres» như trên 900, cao chữ hoa A 86, ngang khoảng 315, #ffffff; «you see / tomorrow» như trên 900, cao chữ x 68, #ffffff, phần trên da ngả #d8cfcb
- Khoá: Đổi ra px gốc: chân The, Lehigh, Acres cách nhau 108 và 59. Lehigh đè lên đáy The 23 px; Acres đè lên đáy Lehigh 27 px, lệch phải 326 px so với mép trái Lehigh; The lệch phải 28 px. Cụm trước: hai dòng cách chân 75 px, khoảng trắng you see chỉ khoảng 12 px.
- Chất liệu: Bóng đen mềm quanh cả khối, lệch khoảng (4,6), nhoè khoảng 18, đậm khoảng 0,25; thấy rõ quanh Lehigh trên trời.
- Vào: don_vi: cụm sau: cả khối; cụm trước: từng dòng · huong: từ trái sang phải, từ ngoài mép khung · quang_px: từ +33 đến đứng còn 95 ô = 347 px, trước đó ở ngoài khung · nhoe: ngang, khoảng 150 px ở khung đầu · mo_tu: 0,5 đến 1 trong 100 ms · co_tu: 1 · xoay_tu: 0 · dai_ms: 400 (tới 98%) · so_khung_30: 12 · giat: nhanh rồi chậm dần, quãng còn lại mỗi khung bằng khoảng 0,75 khung trước. Mép phải Lehigh theo ô: 155, 181, 200, 213, 223, 230, 234, 237, 240, 242,… · le_ms: Acres trễ khoảng 33 so với Lehigh; you see +667, tomorrow +800 · khac: cụm trước vào cùng hướng cùng luật
- Giữ: đứng yên tuyệt đối khoảng 0,7 s
- Ra: cach: tăng tốc quét sang phải ra khỏi khung · huong: trái sang phải · quang_px: theo khung, mép trái dịch 9, 33, khoảng 70, 150, 400 rồi mất · dai_ms: 200 · nhoe: ngang, tăng tới hơn 200 px · thu_tu: hai cụm ra cùng lúc
- Không gian: một cụm SAU đầu (đầu che g và chữ A), một cụm TRƯỚC ngực, cùng font. Hai lớp kẹp người ở giữa tạo chiều sâu.

**073-brick-stack-behind-person** · «esta es / una / de las / propiedades más / hermosas» · video `7716569817007918366` giây 46.5 đến 48.8 · độ tin cao
- Chữ: «esta» chưa rõ, giống Gilroy/Montserrat Alternates đậm nhất (e cắt… 900, cao chữ x 82, ngang 303, #000000; «es» như trên 900, cao chữ x 75, #ffffff; «una» như trên 900, cao chữ x 46, #ffffff; «de las» như trên 900, cao chữ x 77, nét lên 101, #ffffff; «propiedades» như trên 900, cao chữ x 44, ngang 481, #ffffff; «más» như trên 900, cao chữ x 78, #ffffff; «hermosas» như trên 900, cao chữ x 78, nét lên 100, ngang 710, đảo nền: #2b272c trên tường trắng, #4f7ba8 trên gỗ cam,…
- Khoá: Đo ở 48,08 s (trừ gốc ô): chân es 184, una 234, esta 248, de las 331, propiedades 376, más 379, hermosas 464. Bước es đến una 50, esta đến de las 83, de las đến propiedades 45, đến hermosas 88. una nhỏ lấp chỗ trống dưới es và trên las; propiedades nhỏ ghép cạnh más to cùng một chân. d của de chọc lên đáy esta 18 px; dấu sắc của más nằm trong khe bên phải las. Mép trái: esta 195, de 305, propiedades 162, hermosas…
- Chất liệu: Trắng có quầng mềm; las bị nhoè sáng khoảng 6 px cả lúc đứng yên, trong khi de nét. hermosas là chữ trắng hoà trộn difference (gỗ cam thành xanh lam là bằng chứng). Viền trắng mảnh quanh tóc do tách nền.
- Vào: don_vi: cả khối · huong: từ trái sang phải, từ ngoài khung · quang_px: mép phải hermosas từ 236 đến khoảng 312 ô = 212 px thấy được, trước đó ngoài khung · nhoe: ngang, khoảng 150 px ở +200, hết khoảng +630 · mo_tu: 0,2 đến 1 trong khoảng 300 ms · co_tu: co nhẹ theo máy lùi, khoảng 1,05 về 1 · xoay_tu: 0 · dai_ms: 430 · so_khung_30: 13 · giat: nhanh rồi chậm dần: 236, 255, 272, 285, 291, 293, 296, 300, 303, 307, 312, 318 · le_ms: 0 giữa các dòng (dòng dưới sớm hơn khoảng 33)
- Giữ: trôi sang phải rất chậm khoảng 25 px/giây cùng máy lùi
- Ra: cach: hút về đỉnh đầu thành tia toả tròn rồi loé trắng · huong: về tâm là đỉnh đầu · quang_px: cả khối về một điểm · dai_ms: 100 (hai khung tia ở -533 và -500, sạch ở -467) · nhoe: phóng xạ · thu_tu: cả khối
- Không gian: sau người, đầu che chữ m của hermosas. Song song khung.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/008-stair-step-build/`, `work/2026-12-24-chu-melissaorta/day/010-front-back-double-stack/`, `work/2026-12-24-chu-melissaorta/day/073-brick-stack-behind-person/`

Luật chung: `../QUY-TAC-CHU.md`.
