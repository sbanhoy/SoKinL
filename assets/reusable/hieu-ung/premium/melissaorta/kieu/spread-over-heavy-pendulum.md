# spread-over-heavy-pendulum

Ba từ nhỏ rải đều trên lưng một từ rất to, rơi quá đích rồi nổi lên khoá lại, cả khối đu đưa.

**Họ:** Khoá hai, ba dòng · **Điểm:** 5/5 · **Đã dựng nhại:** mốc 094 khớp 86/100

- **Trong video thật:** cả câu vào một phát, giữ nhịp gốc (`nhipGoc`); khai ở `chu/dung/mot-phat.json` (anh Long 01/01/2027).

## Tiếng

**A Gió sáng, bật gấp + E Đập trầm điện ảnh (Bright Whoosh + Cinematic Impact)** · kêu: gió lúc rơi; đập trầm khi bắt đầu đu · vì sao: rơi 387 px rồi đu. Mốc máy: `A@nhanh:1 E@cham+2:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức đã thử (mốc 094)

Font Inter Tight trắng. Dòng 1 ba từ 400 cỡ 106 giãn -0,03em (isn't -0,068em), trái ở 94 / 340 / 616 trên bề ngang 88-765 của từ to; dòng 2 'numbers' 700 cỡ 178 giãn -0,042em; chân cách khoảng 115-125 px lúc yên. Độ lệch y so với chỗ yên, mỗi khung: numbers -305,-72,+44,+92,+120,+126,+118,+104,+86,+67,+48,+31,+15,+3,-8,-15,-19,-21,-22,-20,-14,-7,-1,+3,+5,0; từ nhỏ -108,-17,+35,+65,+81,+88,+90,+87,+81,+72,+62,+41,+22,+8,-1,-4,-4,-1,+2,+4,0. Hàm gần đúng sau khi chạm: lò xo damping ratio 0,47, chu kỳ 26 khung. Xoay từng từ quanh chân giữa: góc = 5 độ * e^(-k/20) * cos(2*pi*k/28), k tính từ lúc từ vào (numbers: 3,5 độ ở khung 1, 0 ở khung 7, -2,6 ở khung 14, +1,3 ở khung 28); x lắc theo, trễ khoảng 5 khung so với góc, biên độ 9 px (numbers), 10 px (it), 8 px (isn't), the gần 0. Giờ vào (khung): it 4, isn't 6, numbers 10, the 12. Opacity 0,45;0,8;0,96;1. Nhoè DỌC MÀN HÌNH (đặt filter ngoài phép xoay) stdDev = 0,12 * vận tốc px/khung. Bóng 0 3px 5px đen 0,25. Dòng nhỏ nằm trên khi rơi. RA: cắt phụt dòng 1, đúng 1 khung sau cắt numbers.

Còn lệch: y, x, góc là bảng số đo từng khung nội suy (hàm lò xo/con lắc ghi trong công thức là khớp gần đúng, chưa dựng thử riêng). Hai khung đầu của numbers gốc đục và sáng hơn, có vệt nhiều nấc. Góc của 'the' suy theo các từ kia, không đo trực tiếp được. Nền dùng khung sạch 8,10 s và 9,87 s nên dáng người lệch nhẹ; chưa dựng cụm chữ cũ rơi ra cùng lúc.
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/094-spread-small-words-on-heavy-word.png`

## Chuyển động đo lại 29/12/2026 (30 hình/giây, từng khung; thắng số ở trên khi khác nhau)

- **Cả khối nghiêng CHUNG một góc** quanh tâm, như treo lắc: +4,1 độ lúc rơi, -2,2 ở khung 19, +1,7 ở khung 34, rồi lắc tiếp và tắt dần. Không từ nào có góc riêng.
- **Từng từ rơi riêng:** từ đầu vào khung 0, từ giữa khung 1 (từ trên cao 328 px, vệt nhoè dài), từ to khung 5 (từ 420 px), vọt quá đích 100 tới 125 px rồi nổi lên, nhô quá 17 tới 21 px rồi mới yên. Từ nhỏ cuối KHÔNG rơi: hiện tại chỗ thấp nhất ở khung 7 rồi nổi lên cùng hàng.
- Mỗi từ còn trôi ngang vài px theo đường riêng. Bảng số: `DUONG_094`, `GOC_094`, `X_094` trong `ma/kieu-khoi.ts`.
- **Câu chốt sau đầu** («I / Remember / most»): `ChotNoiLen` trong `ma/nhom/bo-tro.tsx`, ba dòng nổi từ dưới lên, vọt quá 55 px rồi hạ; dòng cuối đang giữ thì phình 1,18 lần, mép trái đứng yên; ra mờ đều 5 khung. Đặt trước lớp người.
- Ra: hàng nhỏ cắt trước, từ to cắt sau 1 khung.
- **Dòng nhỏ nằm gọn trong bề dài từ to** (anh Long 29/12): từ đầu thẳng mép trái, từ cuối thẳng mép phải, khoảng trắng dãn cho vừa, từ giữa nằm giữa. Máy không được dời ngang để né dấu; vướng dấu thì hai dòng tự giãn ra theo chiều dọc, nên muốn khít như gốc phải chọn câu.
- Chọn chữ: dòng nhỏ không có chân thò xuống (p, g, y, dấu nặng); từ to và dòng chốt cuối nên không có dấu trên («doanh thu», «xưa nay»), vì dòng đè nhẹ lên nhau thì dấu bị che.
- Mẫu so với gốc: mục "19" trong `so-60.xem.tsx`.

## Công thức gốc (đọc mắt)

Phần của mốc đã thử ở trên: bỏ, dùng bản đã thử. Phần của mốc khác: biến thể chưa thử, dựng một khung so với bản gốc trước khi dùng.

Dòng 1 sans 400 cỡ 110, justify-between rộng 652 px; dòng 2 sans 800 cỡ 183, giãn -0.05 em, chân cách 106 px (0.58), thân b đâm lên 22 px. Mỗi từ rơi từ ít nhất -300 px, nhoè dọc 140→0 trong 3 khung, vọt quá đích 97-115 px rồi về sau khoảng 500 ms. Khối xoay -1.6 đến +1.3 độ, chu kỳ khoảng 1.7 s. Ra: dòng nhỏ mất trước 1 khung.

## Khi nào dùng

Câu phủ định hoặc bật lại, một từ chốt dài 6-8 chữ, người ngồi nói.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): nền rối mà chữ không có bóng.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Khoảng trống 120-190 px giữa các từ nhỏ là chỗ đặt dấu của từ to; tránh dấu nặng ngay trên thân b/h.

## Số đo từng mốc

**094-spread-small-words-on-heavy-word** · «it isn't the / numbers» · video `7672388435298094366` giây 8.1 đến 10 · độ tin cao
- Chữ: «it / isn't / the» chưa rõ, giống Helvetica/Neue Haas (t cắt vát, e và s cắt… 400, cao thân h 79 px (cỡ khoảng 110 px), #FFFFFF; «numbers» như trên 800, cao chữ x 100 px, cao thân b 131 px (cỡ khoảng 183 px),…, #FFFFFF
- Khoá: Khoảng chân lúc yên 104-108 px = 0.58 lần cỡ dòng to. Ba từ nhỏ rải đều theo bề ngang từ to: x 75-121, 311-466, 586-727 trên nền 62-740 (thụt vào mỗi bên 13 px; khoảng trống 190 và 120 px). Thân b của numbers nhô 30 px qua chữ x, đâm vào chân 'n't' 22 px; đỉnh r, s chạm chân 'the'.
- Chất liệu: Trắng đặc, bóng rất nhẹ (chỉ thấy trên vai áo phải) khoảng 3 px xuống, nhoè 8 px, đậm 0.25
- Vào: don_vi: từ · huong: rơi từ trên xuống, vọt quá đích rồi nổi lên lại · quang_px: ít nhất 290 px cho numbers (khung đầu bị mép hộp cắt) · nhoe: trục dọc rất dài khoảng 130-150 px ở hai khung đầu, thấy vệt nhiều nấc · mo_tu: 0.3, 0.7, 1 · co_tu: 1.0 · xoay_tu: 0 · dai_ms: khoảng 100 để rơi tới, khoảng 500 để nổi về chỗ · so_khung_30: 3 + 15 · giat: lò xo mềm: 'it' ở -94, -10, +40, +71, +90, +97 (quá đích thấp nhất, +333 ms), rồi về 85, 64, 47, 24, 14, 2, 0 px ở +833; numbers quá đích khoảng +115… · le_ms: it +133, isn't +200, numbers +333, the khoảng +367 (từ nhỏ cuối vào sau từ to) · khac: Lúc quá đích hai dòng…
- Giữ: Cả khối đu đưa như treo lắc: numbers nghiêng khoảng -1.6 độ ở 8.80 s, 0 ở 9.10 s, +1.3 độ ở 9.40 s, về khoảng 0 rồi hơi âm ở 9.8 s; chu kỳ khoảng 1.6-1.9 s; ba từ nhỏ xoay theo cùng gốc nên 'it' cao hơn 'the' 31 px lúc…
- Ra: cach: cắt phụt lần lượt · quang_px: 0 · dai_ms: 67 · thu_tu: ba từ nhỏ mất ở -167, numbers mất ở -133, 'it's' vào ở -100
- Không gian: Trước ngực; cùng lúc có cụm thứ hai 'I / Remember / most' nằm sau đầu người ở trên, tạo hai lớp trước và sau

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/094-spread-small-words-on-heavy-word/`

Luật chung: `../QUY-TAC-CHU.md`.
