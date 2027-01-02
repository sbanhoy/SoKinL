# difference-surface-label

Chữ không có màu riêng: tối trên nền sáng, hoá trắng khi đè lên tay nắm hay vòi nước đen.

**Lưu ý:** Mốc 027 đã nhại đủ; mốc 035 mới thử phần đảo màu trên tường; mốc 069 chưa nhại.

**Họ:** Đảo màu nền · **Điểm:** 5/5 · **Đã dựng nhại:** rồi, đo lại theo gốc 027 ngày 02/01/2027, anh Long duyệt 02/01/2027

## Đo lại 02/01/2027 theo 027 (thắng mọi số ở dưới)

- **Hai kiểu:** `difference-surface-label` («With dual / Sinks»: từ đậm đảo màu theo mặt vật, máy tự chọn được) và `difference-surface-label-vang` («primary / bath»: từ đậm vàng; gọi tay, máy không tự chọn).
- **Nhịp:** gốc 29,97 hình/giây, bảng đọc thẳng ở `k`. Cả cụm vào một phát (`nhipGoc`, `mot-phat.json`), ra trong bốn khung.
  - Kiểu thường: từ đậm hiện cứng, dòng mảnh hiện sau 2 khung; ra thì từ đậm tan từ chân lên, dòng mảnh đứng yên rồi cả hai tắt.
  - Kiểu vàng: từng chữ cái rõ dần từ trái sang phải trong 10 khung; ra bằng nháy (tắt, chỉ từ đậm, tắt, cả hai). Không dùng cho video minimal vì có chớp.
- **Font:** Khối Mặt (`KhoiMatVN`, từ Inter, OFL): dòng mảnh nét 300 nghiêng 10°, từ đậm nét 600 đứng, giãn -0,055.
- **Màu từ đậm:** kiểu thường tối nhất là 46, nền càng tối chữ càng sáng, đã khử màu (`ruc.dot`, `ruc.xam`). Kiểu vàng dùng `nhuom`.
- **Chữ Việt:** kiểu thường chừa khe 6 px khi dòng trên có đuôi g p q y, dấu nặng, hoặc dòng dưới có dấu; đè lên nhau thì chỗ đè bị đảo thành vết đen trên nền tối. Câu không dấu, không đuôi giữ số đo gốc. Kiểu vàng vẫn cho đè như gốc.
- **Còn khác gốc:** gốc đảo trên bản nền bám lệch tới 55 px (lỗi bám của tác giả); ở đây chữ đảo đúng nền nằm dưới nó.

## Tiếng

**H Bật tròn (UI Pop)** · kêu: khung nhãn hiện cứng · vì sao: nhãn dán lên mặt vật. Mốc máy: `H@dau:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức đã thử (mốc 035)

Hai div cùng perspective:1500px, perspective-origin = tâm khung (540,960), transform-origin tại góc tường (670,300 trong khung). Trái rotateY(-42.9deg) rotateX(.96deg) rotateZ(2.85deg); phải rotateY(8.3deg). Poppins 800 đứng: What 139 (x -428, chân -97), do 131 (-460,-3), you 132 (-286,-3), know 144 (-444,95), about 200/89 (-280,161), that 113 (19,-102), house 115 (15,-6), coming up in 200/57.6 (18,40), Lehigh? 106.6 (13,132); toạ độ so bản lề. know, house, Lehigh? tô #efefef mix-blend-mode:difference; dòng khác trắng, bóng 4px 6px 6px .28. Vào: translateY 217 về 0 trong mặt phẳng, 571ms cubic-bezier(.15,.72,.26,.985), gọi p là tiến độ: độ đục dòng tối = .96p, dòng trắng = 1-(1-p)^2, nhoè dọc .17 x vận tốc. Giờ vào: What 114, do 167, you 243, about 267, know 288, that 364, house 427, coming 440, Lehigh 766 ms. Tường loé brightness 1.2 (+300) về 1 lúc +600. Ra: translateY 0 về -250/-280 (dòng tối -335/-400), 1006ms cubic-bezier(.65,.02,.78,.34), mờ cùng đường cong, bắt đầu What 1414, do 1442, you 1474, that 1495, know 1517, house 1559, about 1571, Lehigh 1654.

Còn lệch: Nền sạch lấy khung +2667 dịch ngang bù máy quay trôi (khoảng 28px), nên vân tường không trùng từng hạt; +300 chữ know và you nhạt hơn gốc (công thức difference trên nền loé); coming up in: gốc hiện dần theo ký tự lúc +533, bản nhại hiện cả dòng, giờ ra và quãng ra của nó ước lượng; vài dòng lúc ra lệch 5-15px. Chưa nhại đoạn loé trắng kín +100 đến +267. Giờ vào của What, do ngoại suy vì bị loé che.
Ảnh so: `work/2026-12-24-chu-melissaorta/thu/035-wall-corner-perspective.png`

## Công thức gốc (đọc mắt)

Phần của mốc đã thử ở trên: bỏ, dùng bản đã thử. Phần của mốc khác: biến thể chưa thử, dựng một khung so với bản gốc trước khi dùng.

Tô chữ gần trắng, mix-blend-mode difference; 027 và 035 khớp với difference đủ, 069 nhạt hơn nên thử độ đục 0.75-0.9. Dán mặt phẳng bằng matrix3d: 027 chân dốc 8.5-12 độ, đỉnh 2 độ, cao phải/trái 0.65. Khoá hai dòng: dòng nhẹ 300 nghiêng trắng cao 158 px ở trên, dòng đậm 700 cao 147 px thụt phải 75 px, chồng 25 px. Biến thể 069: số cao 209 px cạnh chữ hoa 58 px, bản sao nằm bàn scaleY 0.35, skewX khoảng 40 độ, đen 0.18. Vào: mờ trái sang phải 9 khung, hoặc nháy 3 khung. Đổi cụm: tắt 1 khung, hiện 1, tắt 1, hiện 1, thay chữ. Ra: tắt cứng hoặc 3 khung nhoè dọc.

## Khi nào dùng

Nhãn vật có mặt phẳng rõ và chi tiết tối tương phản: tủ bếp, bàn đá, cửa.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): nền sáng 45-55% hoặc nhiều mảng màu vụn; công cụ dựng không trộn lớp được.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Chồng tối đa 0-5 px nếu dòng dưới có dấu trên. Tránh để dấu rơi đúng ranh hai chất liệu.

## Số đo từng mốc

**027-cabinet-face-perspective** · «primary / bath rồi With dual / Sinks» · video `7663104830570827038` giây 11.7 đến 14 · độ tin cao
- Chữ: «primary» chưa rõ, giống Helvetica Light Oblique (a hai tầng, y đuôi… 300, cao chữ x khoảng 85 bên trái, 60 bên phải (đọc từ ô vao), #ffffff; «bath» chưa rõ, giống Helvetica Bold Oblique (a hai tầng, t cắt… 700, cao b khoảng 145, #f5d52e, thành #ffff00 ở chỗ đè tay nắm đen; «With dual» như primary 300, cao chữ hoa W 158 ở mép trái, chữ l cuối khoảng 103, #ffffff; «Sinks» như bath 700, cao chữ hoa S 147, #2f2f2f trên tủ xám, #ffffff trên tay nắm đen
- Khoá: Dòng nhẹ trên, dòng đậm dưới. Chân W chồng lên đỉnh S khoảng 25 px; dòng dưới thụt phải 75 px so với dòng trên. With dual rộng 530 px, Sinks rộng 345 px. W trắng nằm trên S.
- Chất liệu: Bóng mềm rất nhẹ dưới chữ, lệch khoảng 3-5 px, nhoè khoảng 8 px, độ đậm khoảng 0.2. Sinks đảo màu theo nền: tủ xám sáng cho xám đậm, tay nắm đen cho trắng, đúng như chữ gần trắng trộn difference. bath vàng cũng đổi sắc trên tay nắm nhưng công thức trộn chưa rõ.
- Vào: don_vi: ký tự trái sang phải trong từng dòng, hai dòng cùng lúc · huong: tại chỗ · quang_px: · nhoe: không thấy · mo_tu: 0.1 ở +133, 0.3 ở +167, 0.5 ở +233, 0.8 ở +333, 1 ở +433 · co_tu: 1 · xoay_tu: 0 · dai_ms: 300 · so_khung_30: 9 · giat: gần tuyến tính; chữ bên trái luôn đậm hơn bên phải ở +133 tới +200 · le_ms: khoảng 20 mỗi ký tự · khac: Đổi cụm bằng nháy khung: +667 mất hết, +700 chỉ bath, +733 mất, +767 cả hai, +800 thay bằng Sinks, +867 With dual bật vào. Mỗi trạng thái đúng 1…
- Giữ: Dán mặt tủ. Máy gần như đứng: mép trái With dual dịch khoảng 10 px trong 0.38 s.
- Ra: cach: Sinks mờ còn khoảng 0.6 kèm bóng chồng nhoè dọc trong 3 khung (-567 tới -500), With dual còn nguyên, rồi cả hai mất ở -467 trước khi máy hất sang… · huong: gần tại chỗ, hơi lên · quang_px: khoảng 5-10 · dai_ms: 100 · nhoe: dọc khoảng 10-15 px · thu_tu: dòng đậm trước, dòng nhẹ sau 1-2 khung
- Không gian: Mặt tủ quay phải. Chân With dual dốc lên phải 8.5 độ, đỉnh dốc lên 2 độ, chân Sinks dốc lên 12 độ. Chữ cuối cao bằng 0.65 chữ đầu. Tường tiền cảnh bên trái che chữ ở 0-167 ms. Không có người.

**069-object-perched-reflection** · «3 Bathrooms» · video `7711347471389150494` giây 19.4 đến 21.6 · độ tin cao
- Chữ: «3» chưa rõ, sans rất đậm, số 3 đỉnh phẳng có nét chéo 900, cao chữ số 209 (20,55 s), #777777 trên tường xám, #4a4a4a ở phần đè mặt bàn sáng; «Bathrooms» giống Poppins (a một tầng, t thân thẳng) 600, cao chữ hoa B 58, #3c4644 trên tường sáng, #7a8a8a trên đá hồng, gần #ffffff…
- Khoá: Một hàng: khe giữa số và chữ khoảng 28 px. Bathrooms rộng 447 px. Chân B cao hơn chân số 3 khoảng 52 px, nên chữ nằm ngang tầm giữa thân số.
- Chất liệu: Không có màu riêng, chữ đảo sáng tối theo nền từng điểm (kiểu difference). Đường ranh đá và tường cắt ngang chữ. Trên mặt bàn có một bản sao xám #b5b0ae, bẹp còn khoảng 0.35 chiều cao, xô phải khoảng 60-100 px, tối hơn nền khoảng 15-20%, không viền mờ rõ.
- Vào: don_vi: số trước, từ sau · huong: tại chỗ · quang_px: · nhoe: có bóng đôi lệch 5-8 px ở +500 và +567 · mo_tu: số 3: 0.15 ở +500, 1 ở +533, tụt còn 0.6 có bóng đôi ở +567, 1 ở +600; Bathrooms 0.6 ở +567, 1 ở +600 · co_tu: 1 · xoay_tu: 0 · dai_ms: 100 · so_khung_30: 3 · giat: nháy, không trượt · le_ms: Bathrooms sau số 3: 67 · khac: Bản sao trên bàn hiện cùng khung với chữ của nó.
- Giữ: Bám mặt bàn; máy trôi chậm: giữa 20,19 và 20,91 số 3 lệch dưới 10 px.
- Ra: cach: tắt cứng, chạy ngược lúc vào khi máy lùi · quang_px: · dai_ms: 33 · thu_tu: Bathrooms mất ở -467, số 3 mất ở -400
- Không gian: Dựng đứng trên mặt bàn, song song tường sau, chân chữ dốc xuống phải khoảng 5 độ. Vòi nước không che chữ, mà làm chữ đảo sang trắng.

**035-wall-corner-perspective** · «What / do you / know / about / that / house / coming up in / Lehigh?» · video `7693159412562791710` giây 1.3 đến 4 · độ tin cao
- Chữ: «What» Poppins nghiêng (a một tầng, t gạch ngang thẳng, W nhọn) 800, cao chữ hoa W khoảng 80, #ffffff; «do you» Poppins nghiêng 800, cao chữ x khoảng 62, #ffffff; «know» Poppins nghiêng 800, cao k 92, #322d2c; «about» Poppins nghiêng 200-300, cao b khoảng 62, #ffffff; «that» Poppins 800, cao h khoảng 85, #ffffff; «house» Poppins 800, cao h 85 (cỡ chữ khoảng 115), #322d2c; «coming up in» Poppins 200-300, cao chữ x 32 (cỡ chữ khoảng 58), #ffffff; «Lehigh?» Poppins (g một tầng, ? chấm vuông) 800, cao chữ hoa L 77 (cỡ chữ khoảng 110), #322d2c
- Khoá: Khoảng chân dòng mép trái cột phải: that tới house 88 px (0.77 cỡ chữ), house tới coming 57, coming tới Lehigh 92. Chân house cách đỉnh coming khoảng 5 px. Đuôi g của coming chạm chấm i của Lehigh. Đuôi y của do you đâm vào know khoảng 20 px. about canh phải với cột trái, thụt 95 px. Hai cột cách nhau 40 px, kẹp góc tường ở giữa.
- Chất liệu: Trắng có bóng mềm (khoảng 5,6, nhoè 12, đậm 0.25). Chữ tối không bóng, thấy vân tường. Chỗ chấm i và đỉnh k giao với chữ trắng thì thành đen tuyền: đúng như chữ gần trắng trộn difference trên tường xám sáng.
- Vào: don_vi: dòng (từ trong cột trái: do rồi you) · huong: từ dưới lên · quang_px: Lehigh khoảng 100 từ +833 tới lúc yên, khoảng 170 nếu tính ô +800; that khoảng 100 · nhoe: dọc, khoảng 20 px ở khung đầu, hết ở khung thứ 4-5 · mo_tu: 0.15 rồi 0.5, 0.7, 0.85, 1 · co_tu: 1 · xoay_tu: 0 · dai_ms: 330 · so_khung_30: 10 · giat: Nhanh rồi chậm dần: đỉnh L ở toạ độ ô 178, 168, 158, 152, 148, 146 rồi 138 ở +1167; đuôi trượt rất dài, không nảy. · le_ms: What +200, do +233, you +250, know +300, about +367, that +400, house +433, coming +533, Lehigh +800 · khac: Loé trắng +100 tới +167 giấu lúc chữ cũ Hey biến mất, tan dần tới…
- Giữ: Đứng yên khoảng 2 s; khung 2,70 và 3,16 lệch dưới 5 px.
- Ra: cach: trượt lên và mờ dần · huong: lên · quang_px: khoảng 245 (dòng know) · dai_ms: 500 · nhoe: dọc, tăng dần tới khoảng 25 px · thu_tu: trên xuống dưới, lệch 33-67 ms mỗi dòng nên khe giữa house và coming toác ra; tăng tốc dần
- Không gian: Hai mặt tường gặp nhau. Cột trái dốc lên phải 20 độ, cột phải dốc xuống phải 4-5 độ. Sau người: lúc +800 tới +833 Lehigh chui lên từ sau đầu cô gái.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/027-cabinet-face-perspective/`, `work/2026-12-24-chu-melissaorta/day/069-object-perched-reflection/`, `work/2026-12-24-chu-melissaorta/day/035-wall-corner-perspective/`

Luật chung: `../QUY-TAC-CHU.md`.
