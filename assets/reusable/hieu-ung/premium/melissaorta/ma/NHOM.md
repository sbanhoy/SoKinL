# Các kiểu viết theo nhóm (25/12/2026)

Import tệp nhóm một lần (`import "./nhom/<nhóm>"`) rồi gọi như dưới. Sinh từ `work/2026-12-24-chu-melissaorta/ma-89/*.json`, đừng sửa tay.

## rise-behind-head-stack
Gọi qua `ChuMo`, tệp `nhom/khoi-tram.tsx` · minimal: được · cần: tách người (vẽ lớp người sau component), trống phía trên đầu; nền sáng thì khai nen="sang" để có dòng đen
```tsx
<ChuMo kieu="rise-behind-head-stack" cau="À|chào|cả nhà" nen="sang" hop={{ x: 420, y: 300, rong: 560, cao: 440 }} bd={8} kt={62} />
```
Còn lệch bản gốc: Theo mốc 130. Dòng có dấu phải hở hơn bản gốc (cả/chào không chồng 24 px như hey/guys). Nền tối thì dòng đen đổi sang chất bạc, bản gốc không có. Chưa dựng biến thể vọt quá đích 45-55 px (câu dài của 130, số 82 của 085), chữ nghiêng của 064, tia sáng và bóng cứng của 085; dòng *từ khoá* chỉ nở to như số 82.

## serif-sandwich-lock
Gọi qua `ChuMo`, tệp `nhom/khoi-tram.tsx` · minimal: được · cần: không; nền sáng hoặc xám vừa thì nen="sang" (serif đen), nền tối thì serif trắng như mốc 061
```tsx
<ChuMo kieu="serif-sandwich-lock" cau="Một loạt|_căn nhà mới_|đang bán" nen="sang" hop={{ x: 24, y: 1060, rong: 450, cao: 420 }} bd={8} kt={62} />
```
Còn lệch bản gốc: Theo mốc 072. Bước dòng rộng hơn gốc ở chỗ có dấu. Sans gốc là họ hình học chưa rõ tên, dùng PoppinsVN; serif dùng Noto Serif Display nghiêng, nét mảnh thanh hơn gốc một chút. Chưa dựng lối rơi 230 px (061) và lối bắn 400-570 px (086).

## four-voice-staircase
Gọi qua `BonGiong`, tệp `nhom/khoi-tram.tsx` · minimal: được · cần: nền tối cho chữ mảnh dễ đọc; tách người nếu muốn chữ nằm sau người như gốc
```tsx
<BonGiong cau="để tôi|*cho* _bạn_|*_xem_* căn|*nhà này*" hop={{ x: 170, y: 340, rong: 640, cao: 560 }} bd={8} kt={62} />
```
Còn lệch bản gốc: Theo bản êm mốc 030. Chuyển sắc là dải thẳng nghiêng 98 độ co lại rồi trôi, gốc loang như mesh nhiều đốm. Khối không trôi lên theo máy lúc ra (gốc do máy lùi). Chưa dựng bản mạnh 018 (phóng 500 px, dòng cuối serif vàng có quầng); chỉ đổi được hai màu loang qua `mau`. Gọi bằng ChuMo thì màu đứng yên.

## serif-staircase-with-nested-words
Gọi qua `ChuMo`, tệp `nhom/khoi-tram.tsx` · minimal: không · cần: nền có mảng sáng và mảng tối (từ to đảo màu nền); không cần tách người; nền xám giữa thì chìm chữ
```tsx
<ChuMo kieu="serif-staircase-with-nested-words" cau="Bạn đang|*Chọn*|một|*Căn nhà*|_vừa ý_" hop={{ x: 150, y: 930, rong: 780, cao: 520 }} bd={8} kt={62} />
```
Còn lệch bản gốc: Theo mốc 042. Serif đứng gốc giống Times/Source Serif, ở đây là Playfair Display 400 đắp nét 1,6 px nên tương phản nét cao hơn, thấy rõ là font khác. Khe sau chấm i không còn: từ tí hon tự tìm chỗ trũng trên hàng chữ thường. Lúc ra: gốc trượt dòng trên rồi cắt cứng phần còn lại, ở đây phần còn lại cũng trượt mờ trễ 3 khung. Chưa có biến thể nháy 043 và phóng 108.

## two-depth-sentence
Gọi qua `HaiTang`, tệp `nhom/khoi-tram.tsx` · minimal: được · cần: tách người (đưa vào prop nguoi, component tự đặt lớp, đừng vẽ lại ở ngoài); trống trên đầu; mặt không bị che
```tsx
<HaiTang nguoi={<Img src={nguoi} />} sau={{ cau: "*Lịch hẹn*|xem nhà|dời sang", hop: { x: 270, y: 190, rong: 560, cao: 390 } }} truoc={{ cau: "chiều mai|*15:30*", hop: { x: 250, y: 1010, rong: 520, cao: 260 }, bd: 24 }} bd={8} kt={62} mauNhan="#EE100E" />
```
Còn lệch bản gốc: Theo mốc 074. Sans gốc bề ngang rộng, t cụt chân, chưa rõ tên; PoppinsVN 700 hẹp hơn. Cảnh thử cho vế hai vào sau 16 khung vì cảnh ngắn, mặc định trong mã là 39 khung như gốc. Chưa dựng gạch đỏ và ghim vẽ dần của mốc 063.

## pendulum-tilt-word
Gọi qua `ChuMo`, tệp `nhom/khoi-tram.tsx` · minimal: không · cần: tách người nếu muốn chữ sau đầu; máy gần như đứng yên; từ lắc 1-2 tiếng
```tsx
<ChuMo kieu="pendulum-tilt-word" cau="lo gì|*kẹt xe*" nen="sang" hop={{ x: 330, y: 420, rong: 640, cao: 380 }} bd={8} kt={62} />
```
Còn lệch bản gốc: Theo mốc 009. Nhoè lúc lắc là nhoè dọc đều cả từ, gốc nhoè theo cung và chỉ ở mép ngoài. Tâm xoay ở chân giữa từ, gốc cao hơn một chút. Lối ra tự dời và nhoè chéo 4 khung, gốc do cú quật máy cuốn cả khung hình. Chưa gắn tia sáng của mốc 051.

## world-anchored-behind-head
Gọi qua `KhoaPhong`, tệp `nhom/khoi-tram.tsx` · minimal: được · cần: tách người; bám máy quay đưa vào prop bam (mỗi khung một x, y, tiLe, xoay), bỏ trống thì chữ đứng yên trên khung; từ đảo màu cần nền sáng hoặc tối hẳn
```tsx
<KhoaPhong cac={[{ cau: "Xem|*NHÀ* _nào_", bd: 8 }, { cau: "*_tối nay_*", bd: 42 }]} kt={66} hop={{ x: 350, y: 80, rong: 670, cao: 430 }} bam={(f) => ({ x: -(f - 8) * 0.5, y: (f - 8) * 0.15 })} />
```
Còn lệch bản gốc: Theo mốc 113. Từ serif đảo màu không giãn ký tự lúc vào (tách ký tự thì chỗ hai nét chạm nhau bị đảo hai lần), chỉ nhoè và co 1,06 về 1. Dòng HOA có dấu cách dòng trên xa hơn khe 8-9 px của gốc. Cảnh thử là ảnh tĩnh với đường trôi giả lập, chưa thử trên clip bám máy thật.

## difference-lockup-converge
Gọi qua `ChuMo`, tệp `nhom/dao-mau.tsx` · minimal: được · cần: không cần tách người; người dựng tự phủ nền đen khoảng 35% lúc có chữ (nền tối thì màu mới rực như bản gốc)
```tsx
<ChuMo kieu="difference-lockup-converge" cau="_xây_|*Tổ ấm*|_ở_ Long An" hop={{ x: 90, y: 330, rong: 900, cao: 640, can: "giua" }} bd={8} kt={62} />
```
Còn lệch bản gốc: Font serif là Noto Serif Display nghiêng, tương phản nét cao hơn serif của tác giả. Dòng cách nhau rộng hơn vì chừa dấu, nên phần cài khe (đuôi p chui vào L-e) chỉ có khi chữ không dấu. Chưa có vệt quét sáng trên mái nhà (hiệu ứng của cảnh, cần mặt nạ mái). Lối ra trễ theo thứ tự mảnh: chữ serif cạnh dòng cuối tắt sớm hơn bản gốc 2 khung. Trên nền xám giữa thì màu đục.

## difference-pastel-keyword
Gọi qua `ChuMo`, tệp `nhom/dao-mau.tsx` · minimal: không · cần: bản chính và -sans: tách người, chữ nằm sau đầu; -chanh, -hoa, -bac-serif: đặt trước người, không cần tách
```tsx
<ChuMo kieu="difference-pastel-keyword" cau="*Người mua*|mỗi ngày" hop={{ x: 50, y: 610, rong: 980, cao: 420 }} bd={8} kt={62} />  // các mốc khác: kieu="difference-pastel-keyword-sans" (nháy, sau đầu) + "difference-pastel-keyword-chanh" (nháy, trước ngực), "difference-pastel-keyword-hoa" (chữ hoa lục phóng tại chỗ), "difference-pastel-keyword-bac-serif" (hai từ serif so le, từ nhỏ cắm khe)
```
Còn lệch bản gốc: Màu cố định theo biến thể, chưa có tham số màu qua ChuMo. Trên tường ngả vàng màu xanh lật ra nâu, chỉ phần trên nền tối hoặc xám lạnh mới xanh như bản gốc. Bản -hoa: gốc cắt cứng từ to còn từ nhỏ trôi trái, ở đây cả khối mờ trôi trái 3 khung. Bản -sans: gốc thì từ nhỏ mờ dần, ở đây nháy tắt cùng từ to. Serif đứng dùng Playfair, tương phản nét cao hơn gốc. Tắt chớp bằng chop={false}.

## difference-type-behind-head
Gọi qua `ChuMo`, tệp `nhom/dao-mau.tsx` · minimal: được · cần: tách người; chọn từ không dấu ở đoạn đầu người che
```tsx
<ChuMo kieu="difference-type-behind-head" cau="*khoan*" hop={{ x: 40, y: 430, rong: 1000, cao: 480 }} bd={8} kt={62} />  // bản nảy có đĩa số: <ChuDiaSo so="1" cau="*Bấm*" hop={{ x: 330, y: 290, rong: 440, cao: 270, can: "giua", dung: "duoi" }} bd={8} kt={62} />
```
Còn lệch bản gốc: Nét serif Noto đậm nhạt gắt hơn chữ của tác giả. Bản đĩa số: dấu tiếng Việt đội đĩa lên cao nên đĩa chườm vào dấu chứ không chườm vào thân chữ; chưa co theo máy lùi như mốc 046. Bản chính không nảy nên minimal; bản -nay thì không.

## difference-white-behind-head
Gọi qua `ChuMo`, tệp `nhom/dao-mau.tsx` · minimal: không · cần: tách người; đẹp nhất khi ranh sáng tối của nền cắt qua chữ
```tsx
<ChuMo kieu="difference-white-behind-head" cau="Nghĩ|*thật kỹ*" hop={{ x: 60, y: 430, rong: 960, cao: 560, can: "giua" }} bd={8} kt={62} />  // có dòng tay vàng: cau="Dễ hiểu|_cho bạn_"; bản trượt êm: kieu="difference-white-behind-head-em" cau="_Trong lúc còn_|Phân vân"
```
Còn lệch bản gốc: Dựng theo mốc 020, 120, 034. Chưa có hai nét của mốc 122 và 067: từ to xoay 3D về phẳng rồi co theo máy lùi, và phụ đề thay từng từ trước ngực. Chữ tay là Great Vibes, vòng móc khác bản gốc. Chữ tay đè từ to nông hơn vì tránh dấu. Bản -em êm, không chớp; bản chính tắt chớp bằng chop={false}.

## difference-blend-chest-stack
Gọi qua `ChuMo`, tệp `nhom/dao-mau.tsx` · minimal: được · cần: không cần tách người, đặt trước ngực; áo tối có khoảng hở sáng là đẹp nhất
```tsx
<ChuMo kieu="difference-blend-chest-stack" cau="Lưu ý|phụ lục|*cuối trang*" hop={{ x: 130, y: 930, rong: 840, cao: 520 }} bd={8} kt={62} />
```
Còn lệch bản gốc: Các dòng chồng nhau ít hơn gốc vì chừa dấu. Clip thử là áo vest sơ mi trắng cà vạt xanh nên chỗ hở ra sẫm và đỏ, không ra xanh lam như trên da. Chưa làm rung nhẹ 15-20 px lúc giữ và bản đỏ, đen, trắng sau đầu của mốc 074.

## difference-blend-over-scene
Gọi qua `ChuMo`, tệp `nhom/dao-mau.tsx` · minimal: không · cần: không bắt buộc tách người; nền phải có mảng sáng tối rõ (khung cửa, cột) cắt ngang chữ
```tsx
<ChuMo kieu="difference-blend-over-scene" cau="KHÔNG|*THAM RẺ*" hop={{ x: 110, y: 510, rong: 800, cao: 420 }} bd={8} kt={62} />
```
Còn lệch bản gốc: Chỗ chồng hoá đen chỉ còn ở cột không dấu. Bản gốc trôi liên tục từ vào tới ra, ở đây đứng yên giữa chừng nếu giữ lâu. Mốc phụ 102 «Contact Me Today» là serif trắng thường, không đảo màu nên không dựng ở kiểu này. Tắt chớp bằng chop={false}.

## light-switch-alternate-lines
Gọi qua `BatDen`, tệp `nhom/dao-mau.tsx` · minimal: không · cần: bốn góc mặt tường (dan), tách người nếu người đi qua chữ; cảnh đổi sáng thật thì đặt toi={1} và chỉ dùng phần chữ; máy động thì dan là mảng mỗi khung một bộ
```tsx
<BatDen nenCanh={<Img src={staticFile("canh.jpg")} />} nguoi={<Img src={staticFile("nguoi.png")} />} denLuc={40} toi={0.14} sangSan="polygon(86% 0, 100% 0, 100% 72%, 86% 72%)" cau="Có khi|mình để quên|Ở TRONG|PHÒNG TẮM" hop={{ x: 80, y: 80, rong: 530, cao: 480 }} dan={[[80, 112], [610, 47], [610, 532], [80, 550]]} bd={8} kt={62} />
```
Còn lệch bản gốc: Đèn bật giả bằng cách làm tối cả nền rồi sáng lại trong 1-2 khung, nên bóng đổ và hướng sáng không đổi như phòng thật. Dòng mảnh dùng Poppins 300 thay 200-250 để giữ dấu. Dòng 1 và 2 hở hơn gốc khi có dấu. Dòng cuối chớp 3 lần, tắt bằng chop={false}.

## corner-tumble-in
Gọi qua `LaoGoc`, tệp `nhom/vat-dong.tsx` · minimal: được · cần: không bắt buộc; hợp nhất khi máy lia nhoè cùng lúc. Chữ đứng trước người
```tsx
<LaoGoc cau="_bồn_ và|*vòi sen*" hop={{ x: 70, y: 760, rong: 480, cao: 360 }} bd={8} kt={62} />
```
Còn lệch bản gốc: Ánh bạc và ánh cam là chuyển sắc cố định theo chữ, bản gốc đổi theo mảng nền phía sau. Chưa có cú lia nhoè của nền. Không có «Plus a separate» đảo màu trước đó. Gọi qua ChuMo chỉ ra bố cục, không có cú lao

## fixed-line-swap-letter-wave
Gọi qua `DoiDong`, tệp `nhom/vat-dong.tsx` · minimal: được · cần: không
```tsx
<DoiDong tren="Đủ chỗ cho" duoi={["hai xe con", "ba xe hơi"]} moc={[8, 30]} hop={{ x: 140, y: 1180, rong: 800, cao: 300, can: "giua" }} bd={8} kt={62} />
```
Còn lệch bản gốc: Lựa chọn có dấu trên (ộ, ấ) thì bước dòng phải nới, mất chỗ vàng đè lên trắng. Serif là Noto Serif Display, tương phản nét cao hơn gốc. Lối ra cuối tự đặt (cả hai dòng bay lên mờ), gốc bị cú lia cuốn đi

## cutout-dim-ground-type
Gọi qua `KhoetSang`, tệp `nhom/vat-dong.tsx` · minimal: được · cần: mặt phẳng rộng ít chi tiết; máy bay thì truyền dan theo từng khung; đường mòn cắt trước chữ truyền bằng path; tách người nếu người đứng trên chữ
```tsx
<KhoetSang cau="Mặt sàn|*trống*" hop={{ x: 40, y: 1360, rong: 560, cao: 420 }} duong={{ d: "M-20 1665 C60 1685 180 1735 404 1781", rong: 30 }} bd={8} kt={62} />
```
Còn lệch bản gốc: Tối 60% (gốc 50%) để dấu còn đọc được. Mới thử trên sàn bê tông xám ở ảnh tĩnh, chưa thử cảnh bay có bám đất. Mép đường là nét đều, gốc theo mép đá thật. Chữ l không có đuôi cong

## number-plus-italic-label-flythrough
Gọi qua `ChuMo`, tệp `nhom/vat-dong.tsx` · minimal: được · cần: nền sáng thì khai nen="sang" (số đen); mỗi số một cảnh, số kế bắt đầu 1 khung sau cắt
```tsx
<ChuMo kieu="number-plus-italic-label-flythrough" cau="*4*|phòng ngủ" nen="sang" hop={{ x: 90, y: 420, rong: 440, cao: 420, can: "giua" }} bd={8} kt={26} />
```
Còn lệch bản gốc: Lúc ra nhãn mờ cùng nhịp với số, gốc nhãn mờ sớm hơn (0,15 khi số còn 0,5). Số PoppinsVN 800, dáng số 4 rộng hơn gốc một chút. Nền tối thì tự đổi số trắng, nhãn vàng nhạt: phần này tự thêm, gốc chỉ có nền sáng

## magnifier-word-swap
Gọi qua `KinhLup`, tệp `nhom/vat-dong.tsx` · minimal: được · cần: truyền lại lớp hình nền qua nen để kính phóng cả nền; bỏ trống thì chỉ phóng chữ
```tsx
<KinhLup cau="Đây là" tu={["cơ hội", "kế hoạch"]} y={1130} moc={[12, 23]} roi={39} nen={<Img src={staticFile("melissaorta/nen/t-ngoai.jpg")} style={{ position: "absolute", width: 1080, height: 1920 }} />} bd={8} kt={62} />
```
Còn lệch bản gốc: Lòng kính to hơn gốc 12-19% để không cắt dấu, nên vòng kính lấn vào chữ trắng liền trước. Kính tự hiện ở dưới rồi mới bay, gốc kính có sẵn từ câu trước. Kính hoá thành biểu tượng: chỉ có chỗ cắm sauKinh, chưa thử

## scanline-tile-card
Gọi qua `TheSoc`, tệp `nhom/vat-dong.tsx` · minimal: không · cần: tách người để đầu che nhẹ đáy chữ; ảnh hoặc hình SVG của người dùng (anh, ve); bản đồ thì truyền đường bao vung
```tsx
<TheSoc cau="Căn *góc*|hướng sông" x={270} y={270} rong={484} cao={272} anh="duong-dan/anh-duoc-phep.png" bd={8} kt={62} />
```
Còn lệch bản gốc: Dạng thẻ đủ nét gốc. Dạng bản đồ thiếu: chữ nhỏ đè lên nửa dưới từ đen (gốc in / the đè heart), trái tim ở góc, cụm lắc nhẹ dưới 1,5 độ. Nét dày nhất là PoppinsVN 800 đắp viền cho gần 900

## palm-tracked-pair
Gọi qua `HaiLongTay`, tệp `nhom/vat-dong.tsx` · minimal: được · cần: đường đi của hai lòng bàn tay, mỗi khung một điểm; tay đứng yên thì một điểm, chữ tự làm cú nâng
```tsx
<HaiLongTay cap={[{ tren: "Giá theo", duoi: "Dữ liệu", tay: [400, 1400], lech: [-120, 0] }, { tren: "Hiểu đúng", duoi: "Nhu cầu", tay: [640, 1400], lech: [150, 0], moc: 22, xoay: 2 }]} bd={8} kt={62} />
```
Còn lệch bản gốc: Mới thử tay đứng yên trên ảnh và đường tay giả có rung, chưa thử video bám tay thật. Ảnh thử chắp tay chứ không ngửa tay nên chưa thấy cảm giác nâng trên lòng bàn tay. Dấu tiếng Việt làm dòng vàng ít đè lên dòng trắng hơn gốc

## Độ sáng của cặp chữ (25/12/2026, anh Long hỏi ở cảnh 37)
Gốc nhìn sáng hơn không phải vì màu chữ (ruột vàng hai bên gần bằng nhau) mà vì vùng quanh chữ. Hai tham số của `Mieng`:
- `dam: 0.6` cho từ đảo màu: nâng nền sáng vừa lên trước khi đảo, chữ ra gần đen (đo 32, gốc 28) thay vì xám nâu (61). Nền tối gần như không đổi. Từ đảo có màu kem thì đừng bật, mất màu ô liu.
- `bong: [0, 1, 2.6, 0.5]` cho chữ neon: vành tối mỏng sát mép để chữ bật khỏi nền.

## loose-to-tight-type-mix
Gọi qua `ChuMo`, tệp `nhom/khoa-dong-a.tsx` · minimal: không · cần: không cần tách người; nền sáng thì tựa bóng hoặc nền tối; cháy sáng cuối cảnh là hiệu ứng cảnh (cảnh thử tự phủ trắng), không nằm trong kiểu
```tsx
<ChuMo kieu="loose-to-tight-type-mix" cau="Căn nhà mới|vừa xinh|nhé" hop={{ x: 70, y: 88, rong: 810, cao: 432 }} bd={8} kt={62} />
```
Còn lệch bản gốc: Đã phóng to: khối chiếm 75,0% bề ngang khung (810/1080 px; gốc ~80%) bằng cách nâng cỡ gốc ×1,25 và nhân các khoảng px trong kiểu ×1,25 (vì xep.ts vuaHop trần 1,35). Việt hoá: mượn PoppinsVN 200/800, Inter Tight 500, Noto Serif Display nghiêng 500 thay Montserrat/Helvetica/Neue Haas. Bộ kiểm dấu buộc dòng hở ~0,9-1,1 em thay vì chồng nét 0,65-0,75 em như gốc. Vào D=294, r=0,82, nhoè dọc 56 px khung đầu; lối ra trôi trái 6 px×g tan 3 khung; cháy sáng 3 khung lên/5 xuống đặt ở cảnh thử.

## number-with-raised-light-unit
Gọi qua `ChuMo`, tệp `nhom/khoa-dong-a.tsx` · minimal: không · cần: không cần tách người; nền có mảng sáng/tối rõ để từ đảo màu nổi (cảnh thử dùng t-kinh); từ đảo màu lấy từ khoá nếu có đánh dấu, không thì từ đầu dòng giữa; đơn vị là từ cuối dòng cuối, dòng cuối cần từ 2 từ (số + đơn vị)
```tsx
<ChuMo kieu="number-with-raised-light-unit" cau="và|hơn|1500 m²" hop={{ x: 90, y: 440, rong: 720, cao: 620 }} bd={8} kt={62} />
```
Còn lệch bản gốc: Đã phóng to: khối 720x515 px, ~1,9 lần bề ngang và ~1,7 lần bề cao so cũ (cỡ gốc 100→180, các khoảng px ×1,8). Chuyển cảnh thử sang t-kinh, đặt khối thấp để dòng «hơn» vắt qua ranh tường sáng/cửa kính tối; «hơn» thêm dam 0,6 (difference + phủ trắng 40%) nên trên tường sáng ra xám đậm (~#6f6f6f) chứ chưa đen hẳn. Đơn vị m² dùng PoppinsVN nghiêng giả, cỡ 0,96, giãn ngang 1,2, khe chữ 0,06 em, nâng 0,45 em: rộng ~67% số, x-height gần chữ thường của số. Chữ trắng «và», «1500 m²» có bóng 5/7/14/0,35. Khối nghiêng 2° (+9° lúc vào) và trôi ±6 px; ra quất chéo 3 khung.

## light-lead-in-then-bold-lockup
Gọi qua `ChuMo`, tệp `nhom/khoa-dong-a.tsx` · một phần · minimal: được · cần: không cần tách người; nền tối để dòng mảnh trắng nổi (cảnh thử dùng b2-alone); dòng đầu mảnh trắng vào chậm, dòng cuối đậm nghiêng vàng vào sau và ép dòng mảnh co còn 0,70; cần 2 dòng trở lên (1 dòng thì thành chữ đậm vàng)
```tsx
<ChuMo kieu="light-lead-in-then-bold-lockup" cau="thật đấy|chuẩn luôn" hop={{ x: 90, y: 150, rong: 900, cao: 380, can: "giua" }} bd={8} kt={62} />
```
Còn lệch bản gốc: Đã dời lên vùng tối trên cùng của b2-alone (không đè cà vạt/tay) và phóng to: dòng vàng 910 px = 84,3% khung (cũ 845 px). Dòng vàng cách chân dòng trắng còn 1-2 px ở cột không dấu (đã lệch ngang 70 px), chưa chồng 17 px như gốc: dấu nặng dưới ậ của dòng trắng nằm trên dòng vàng rộng buộc khoaHang giữ khe cho cả hàng (mọi khoảng lệch ngang thử được đều ≥167 px gốc). Dòng trắng rộng 470 px (43,5%), gốc ~68%, vì câu mẫu tiếng Việt ngắn hơn. Dấu Việt buộc dòng hở hơn 0,66 em. Chuyển sắc vàng là dải tĩnh, chưa có vệt sáng trôi trong chữ. Dùng Inter Tight 350/800 nghiêng thay Helvetica. Lối ra cắt cứng ở kt; không dựng vật che ống kính của gốc.

## in-place-font-swap
Gọi qua `DoiFont`, tệp `nhom/khoa-dong-a.tsx` · minimal: được · cần: tách người nếu muốn chữ nằm sau người; bám khung qua prop bam (mỗi khung trả x, y); 2-4 cụm ngăn bằng «|», mỗi cụm một dòng; cụm cuối bị cắt ở kt; hộp can: "giua" để canh giữa
```tsx
<DoiFont cau="Nhà|căn nhà|căn nhà" hop={{ x: 115, y: 160, rong: 910, cao: 360, can: "giua" }} bd={8} kt={62} bam={(f) => ({ x: -(f - 8) * 0.35, y: (f - 8) * 0.15 })} />
```
Còn lệch bản gốc: Đã phóng to: DoiFont tự phóng theo hộp (giữ nguyên tỉ lệ ba cỡ gốc 174/137/158), ba cụm rộng lần lượt 45%/66%/84% khung (cụm serif 910/1080); đổi nền thử sang b2-alone tối để chữ trắng nổi, chữ vẫn vẽ sau lớp người và không bị đầu che. Ba cụm dùng Inter Tight 800, Inter Tight 700 giãn -0.07 em, Noto Serif Display nghiêng 420 thay Helvetica Heavy/Bold/serif gốc. Mỗi cụm 18 khung (0,6 s) trong cảnh thử 54 khung, gốc ~0,85 s; trượt vào -148→0 px (8 khung, nhoè ngang 25 px×tiLe), ra 0→32 px/khung, mờ 1→0,2, nghỉ 2 khung; cụm cuối cắt cứng ở kt.

## themed-three-font-stack
Gọi qua `ChuMo`, tệp `nhom/khoa-dong-b.tsx` · một phần · minimal: không · cần: tách người nếu muốn chữ nằm sau đầu; cảnh thử đặt khối trên tường phía trên đầu (t-ngoai, y 45-553) để đầu không che từ hay dấu; nền sáng hoặc có bóng; câu 2-4 dòng: dòng đầu sans trắng, dòng giữa đậm xen trắng/đen, dòng cuối serif tím; nên có 7 từ như gốc để bám lệch giờ
```tsx
<ChuMo kieu="themed-three-font-stack" cau="Đó chỉ là|CẢ MỘT LŨ|PHÙ THUỶ" hop={{ x: 85, y: 45, rong: 920, cao: 520, can: "giua" }} bd={8} kt={62} />
```
Còn lệch bản gốc: Thiếu hai nét chính của gốc: (1) chữ sáp chảy có giọt ở chân dòng 2 — thay bằng Oswald 700 HOA đắp nét 2,2 px, không có giọt; (2) serif HOCUS POCUS có O xoắn ốc và đuôi vẩy — thay bằng Playfair Display 800 đứng, không xoắn ốc. Dòng 1 PoppinsVN 700 thay Poppins 700-800. Đo trên khung 0040 trừ nền 0002: 3 dòng, canh giữa; bề rộng 53,1% / 63,6% / 85,2% khung (gốc 53,4% / 61,1% / 84,7%), tỉ lệ 0,62 / 0,75 / 1; khối y 47-523 (đầu bắt đầu y 560, cách 37 px); cỡ chữ 155 / 150 / 199 trước khi tự co, dòng 1 cap ~108 px, dòng 2 cap ~110, dòng 3 cap ~139 so với gốc 91 / 108 / 111. Vào từ dưới D 185 px trong 9 khung (bang 185,144,106,71,47,29,20,8,5,0), nhoè dọc 20 px sigma khung đầu, mờ 0,2→1 trong 6 khung; lệch giờ theo từ 0,3,3,4,7,13,17 khung như gốc. Gốc lớn dần 1,25 lần từ +500 đến +700 ms theo cú đẩy máy; mình dùng tỉ lệ 0,8→1 trong khung 15-21 (đúng 1,25 lần so đầu) để cỡ chữ lúc yên khớp số đo; nền cảnh thử đứng yên. Ra trôi lên 55 px, mờ dần, nhoè dọc tăng tới 18 px trong 9 khung, dòng trên ra trước dòng dưới (trên cùng bắt đầu sớm hơn ~2-3 khung). Màu: trắng #FFFFFF, đen #0A0D08, tím #8A0A92; bóng 3/4/4/0,35. Cảnh thử đặt trên tường trên đầu (t-ngoai) nên không có đầu che mép dòng 3 và không có ám xanh khi đũa sáng như gốc.

## still-quote-anchor
Gọi qua `ChuMo`, tệp `nhom/khoa-dong-b.tsx` · minimal: được · cần: không cần tách người; đặt phẳng trên cùng (cảnh thử dùng t-ngoai/t-troi, chữ trước người); nền sáng hoặc tối đều được nếu có bóng mềm; câu 3 dòng: 2 dòng đậm trắng + dòng cuối mảnh là nguồn; câu 2 dòng thì cả hai đậm, 1 dòng thì 1 dòng đậm; muốn giữ lâu thì nới kt (gốc giữ 4,87 s), muốn bị cắt cảnh xuyên qua thì đặt cố định, không bám máy
```tsx
<ChuMo kieu="still-quote-anchor" cau="Học thầy không tày|học bạn.|Tục ngữ Việt Nam" hop={{ x: 115, y: 1360, rong: 850, cao: 305, can: "giua" }} bd={8} kt={62} />
```
Còn lệch bản gốc: Đo trên khung 0130 trừ nền 0092: 3 dòng, canh giữa x ~537; dòng đậm rộng 79,0% khung (gốc 75,7% = 818 px), dòng nguồn rộng 59,6% (gốc ~40%; chữ mẫu «Tục ngữ Việt Nam» dài hơn «Proverbs 21:5»). Khối y 1360-1653; chân dòng 1 ~1450 (gốc 1450), chân dòng 2 ~1523 (gốc 1516), chân nguồn ~1635 (gốc 1625): bước đậm ~73 px (gốc 66), xuống nguồn ~112 px (gốc 109). Cỡ đậm hiệu dụng ~89 px (gốc ~76), nguồn ~75 px (gốc ~74). Dùng PoppinsVN 700 cho đậm (gốc 600-700, Sofia/League) và PoppinsVN 300 cho nguồn (gốc 100-200, theo mục 11 tăng 250-300 để dấu không mất). Bóng đậm 0/2/9/0,35 (gốc toả 10-12 px, đậm 0,35), nguồn 0/1/4/0,16. Bật/tắt thẳng ở bd/kt đúng 1 khung, đứng yên tuyệt đối; cảnh thử chỉ giữ 1,8 s nên chưa chứng minh được 4,87 s xuyên 8 cắt cảnh; không trôi, không zoom. Chữ nguồn trên tường be sáng yếu hơn trên lưng áo tối, giống gốc khi gốc nằm trên nền trắng.

## one-word-running-caption
Gọi qua `PhuDeMotTu`, tệp `nhom/khoa-dong-b.tsx` · minimal: được · cần: không cần tách người; đặt phẳng trên cùng hoặc dưới lớp người tuỳ cảnh; bắt đầu phần dưới khung, chân chữ y ~1567/1920 (hop dung="duoi", y+cao thấp hơn ~1600); nền tối hoặc có bóng mềm; chia cụm bằng «|", mỗi cụm 1-3 âm tiết, 1-12 cụm; truyền moc (khung 30/giây tính từ bd) nếu muốn bám lời; prop tat để tắt khi có cụm chữ lớn
```tsx
<PhuDeMotTu cau="Mình|đang|đi tìm|ngôi nhà|mới|xinh" hop={{ x: 0, y: 1320, rong: 1080, cao: 280, can: "giua", dung: "duoi" }} bd={8} kt={62} />
```
Còn lệch bản gốc: Component riêng vì chữ đổi theo thời gian. Đo trên khung 0220: một cụm duy nhất «mới» canh giữa x 537 (gốc ~550), chân y ~1563 (gốc ~1567); cỡ 115 như gốc (cao chữ x ~64), trắng #FFFFFF, bóng 0/2/9/0,5 (gốc 0/2/10/0,5). Bộ font không có PoppinsVN 600 nên dùng PoppinsVN 700 giãn -0,02 em (gốc Poppins 600, giãn 0) → nét hơi đậm. Đổi cứng, không khung trống, không nảy/phóng. Chia thời gian mặc định: mỗi cụm ≥3 khung, cụm cuối giữ tới 26 khung = 870 ms nếu đủ chỗ; cảnh thử kt-bd 54 khung, 6 cụm → cụm cuối giữ 26 khung, các cụm trước ~5,6 khung (gốc theo lời 500/200/200/100/100 ms; truyền moc để bám lời). Cụm dài hơn hộp sẽ tràn vì không tự co cỡ (đúng gốc không đổi cỡ); quá 12 cụm hoặc thiếu khung thì ném lỗi nói cách sửa. Cảnh thử: «Mình/đang/đi tìm/ngôi nhà/mới/xinh» rộng 20-42% khung tuỳ cụm (từ ngắn như «mới» 20,4%).

## tight-two-line-caption
Gọi qua `ChuMo`, tệp `nhom/khoa-dong-b.tsx` · minimal: được · cần: không cần tách người; đặt phẳng trên cùng hoặc dưới lớp người tuỳ cảnh, phần dưới khung; nền tối hoặc có bóng mềm; câu 2 dòng cùng cỡ (dòng 2 trễ 6 khung), câu nhiều dòng thì dòng 2 trở đi cùng trễ 6 khung; ra cắt phụt ở kt, cụm sau vào cùng khung nếu đặt sát nhau
```tsx
<ChuMo kieu="tight-two-line-caption" cau="căn nhà mới|xinh lung linh" hop={{ x: 195, y: 1457, rong: 690, cao: 240, can: "giua" }} bd={8} kt={62} />
```
Còn lệch bản gốc: Đo trên khung 0310 trừ nền 0272: 2 dòng cùng cỡ 112 px (gốc ~105), PoppinsVN 700 (gốc 600-700, Sofia/League), trắng #FFFFFF, canh giữa x ~535 (gốc 536); dòng 1 rộng 63,9% khung (mục gốc không ghi bề rộng dòng 1; «courts» gốc 27% khung), khối y 1453-1670, chân dòng 1 ~1560 (gốc 1561); bước dòng ~87 px = 0,78 em (gốc 0,55 em; mục 11 Việt hoá cho 0,80-0,85 em, mẫu này dòng 2 không dấu nên sát 0,78); bóng 0/3/8/0,3 (gốc 0/3/10/0,3). Vào từ dưới đúng đường gốc: còn 170,164,112,82,66,50,40,32,24,20,16,12,8,4,0 px trong 15 khung, mờ 0,2/0,5/0,7/0,8/0,88/0,93→1 trong ~8 khung, nhoè dọc 35/20/8/0 px, dòng 2 trễ 6 khung; ra cắt phụt ở kt. Thứ tự vào lệch giờ giữa các dòng/cụm trong câu nhiều dòng chỉ cả dòng trễ 6 khung, không có mốc theo từng từ. Đứng yên theo khung, không zoom, không nảy. Cảnh thử đặt thấp trên lưng áo tối t-troi, một phần chữ trái nằm trên tường be sáng; gốc nằm trên B-roll trời cây.

## script-headline-behind-person
Gọi qua `ChuScriptSauDau`, tệp `nhom/neon-ruot-a.tsx` · minimal: không · cần: cần lớp người đã tách (prop nguoi) để chữ thư pháp nằm sau đầu; bản đỏ vẽ cả hai dòng sau người, bản trắng vẽ thư pháp sau người và dòng sans nhỏ trước thân; câu tối đa 2 dòng ngăn bằng «|» (bản đỏ: sans 800 rồi thư pháp; bản trắng: thư pháp rồi sans mảnh); nền tối cho bản đỏ (t-ngoai sáng sẽ mất quầng)
```tsx
<ChuScriptSauDau cau="Những|ngôi nhà" hop={{ x: 120, y: 140, rong: 840, cao: 560, can: "giua" }} bd={8} kt={62} nguoi={nguoi} /> (biến thể trắng: thêm bienThe="trang", cau="Cảm ơn nhiều|tới mọi người")
```
Còn lệch bản gốc: Gốc 017: Some sans 800 cap 145 rộng 505, Homes thư pháp cao 235 rộng 820, thò trái 298, mép phải hơn 17 px, chân cách 162; thân #FF9DB6, viền #C2203F, quầng 12 px #D01038 + 65-80 px #5A0015; vào phải 552 px/15 khung, trái 750 px/16 khung, nhoè ngang 60-80; khép giãn 0,15em→0 và sáng dần; ra mờ 200 ms. Dùng GreatVibes thay copperplate (kéo ngang 1,18) và PoppinsVN ExtraBold thay sans 800; thân đổi #FFA7C0 cho khớp đo. RGB (mặt nạ thân): gốc (236.8,142.5,165.0) HSV(345.7; 39.8; 92.9), mình (246.5,141.9,167.6) HSV(345.3; 42.4; 96.7): no màu +6,5%, sáng +4,1% (<8%). Quầng 10-14 px: gốc (74.8,40.4,44.9) HSV(352.2; 46.0; 29.3), mình (91.9,52.4,61.8) HSV(345.7; 43.0; 36.0) — no màu -6,5%, sáng hơn vì nền b2-alone sáng hơn (xám 34 vs 79); quầng 27-31 px: gốc S17,3 V30,9, mình S15,2 V30,7 (hơi yếu no màu ~12% ở vòng xa). Gốc 096: Thank you cao T 172 rộng 810 sau đầu, sans mảnh 300 x-height 57 rộng 673 trước thân, chân cách 175; vào trượt phải/xoay -6→+4→0/nhoè ngang 100, dòng nhỏ trồi dưới 145-330 px/330-400 ms, ra cắt cứng; bản mình giữ đủ, đo ruột trắng (248.6,248.3,241.8) vs gốc (248.9,248.2,244.3); thiếu vầng sáng ngà quanh chữ «you» (hiệu ứng nền, không nằm trong kiểu). Cảnh thử b2-alone cho bản đỏ (tối hơn gốc), t-san tối 0,2 cho bản trắng (xám ~94 vs gốc 98).

## rgb-converge-script-wipe
Gọi qua `ChuRgbQuet`, tệp `nhom/neon-ruot-a.tsx` · minimal: được · cần: không cần tách người nếu đặt chữ trên nền trống; muốn sau đầu thì để component giữa nền và lớp người; câu tối đa 2 dòng ngăn bằng «|» (dòng trên thư pháp lớn, dòng dưới sans nghiêng nhỏ canh phải trong lòng chữ); 1 dòng thì chỉ có thư pháp; nền trung tính ngang độ sáng gốc (t-san)
```tsx
<ChuRgbQuet cau="Cộng đồng|Khu phố" hop={{ x: 110, y: 140, rong: 860, cao: 560, can: "giua" }} bd={8} kt={62} />
```
Còn lệch bản gốc: Gốc 107: script trắng #FAFAF7→#E2E7E1 rộng 843, cao E 220, chân y 845; từ phụ sans nghiêng 600 cap 39 rộng 291 chân cách 43, canh phải trong lòng chữ 57 px; bóng 0/5/8 đen 0,35; ba kênh đỏ/lục/lam blend screen, lệch ±13 px trong 250 ms mỗi ký tự, mặt nạ mềm 100 px, cả từ 370 ms; từ phụ mờ 170 ms; ra đảo cú vào 430 ms lệch tới ±15 px, từ phụ ra trước. Dùng GreatVibes thay bút lông, Inter Tight 600 nghiêng thay Montserrat SemiBold Italic; tách kênh làm theo cả dòng (mặt nạ mềm 130 px) chứ không theo từng ký tự 18 ms; nền t-san xám 117 vs gốc 126. Đo ruột trắng: gốc (233.7,237.8,234.2) HSV V93.3, mình (238.1,242.3,235.0) HSV V95.0 (lệch sáng ~1,8%, thấp hơn 8%); bóng/vòng ngoài: gốc ring 10-13 px V44,4 S8,4, mình ring 10-14 px V46,2 S14,2 (nền bê tông ấm hơn nền cây xanh gốc). Cảnh thử t-san: khối rộng ~75% ngang khung (gốc 843/1080=78%), cao hơn gốc do dấu Việt hai tầng (chữ g, ộ, ồ).

## quote-soft-wipe-halo
Gọi qua `QuoteQuangQuet`, tệp `nhom/neon-ruot-a.tsx` · minimal: không · cần: không cần tách người (chữ đặt trên khoảng tường trống trên đầu); component tự phủ tối nền 45% trong 1300 ms nên đặt sau nền và trước lớp người nếu muốn người không bị tối; câu tối đa 4 dòng ngăn bằng «|»: 1-2 dòng là trích, từ 3 dòng trở lên dòng cuối là nguồn in nghiêng; dùng toi prop (0 nếu nền tối sẵn)
```tsx
<QuoteQuangQuet cau="Gieo hành động, gặt thói quen|gieo thói quen, gặt tính cách|Tục ngữ" hop={{ x: 130, y: 100, rong: 820, cao: 420, can: "giua", dung: "giua" }} bd={8} kt={62} />
```
Còn lệch bản gốc: Gốc 095: sans 400 cỡ ~53 (cao hoa 38), giãn -0,04em, canh giữa, dòng cách 63 px (1,2), nguồn nghiêng 500 cách 77 px; trắng; quầng 7 px 0,7 + 50 px lên 0,5 (đỉnh +1100..1300 ms) lắng còn 0,2 trong 700 ms; nền tối 45% trong 1300 ms; mặt nạ mềm 130 px, dòng 1 400 ms (+33..433), dòng 2 400 ms (+433..833), nguồn 870 ms (+100..967) chạy song song; giữ 2,4 s; ra lia nhoè 200 ms xoay -5° kéo xuống >150 px. Mình dùng Inter Tight 400/500 nghiêng thay grotesque gốc, line-height 1,3 (theo mục 11) thay 1,2, và fit khối vào hộp 820×420 nên cỡ chữ thực ~59 (cao hoa ~43) so với gốc 38; nền t-ngoai tối 0,45, nét chữ ở khung giữ ~73% ngang khung (gốc 800/1080=74%). Đo RGB ruột trắng: gốc (246.9,248.9,246.5) HSV(110.0; 1.0; 97.6), mình (251.1,252.0,252.3) HSV(195.0; 0.5; 98.9) — sáng +1,3% (<8%). Quầng 10 px: gốc (149.0,152.3,148.0) HSV(106.0; 2.8; 59.7), mình (134.7,138.9,142.1) HSV(205.9; 5.2; 55.7) — sáng -6,7% (trong ngưỡng 8%), no màu nền xám xanh cao hơn gốc. Vòng 30 px: gốc V44,6, mình V44,2 (-0,9%). Khối đứng yên có nền tối 45% ~(104,112,119) so với vùng tường gốc ~(128,133,127) do nền thử t-ngoai khác vân tường. Thời lượng giữ 2,4 s của gốc không chứa hết trong cảnh thử 1,8 s (giữ ~0,9 s rồi ra); ra lia xoè đều hai trục thay vì vệt một trục.

## neon-world-pixel-return
Gọi qua `TheGioiNeon`, tệp `nhom/neon-ruot-b.tsx` · minimal: không · cần: tách người; nền nhiều đường thẳng (cửa, gạch, cây) thì nét neon mới đẹp; bám tường qua dan (bốn góc, một bộ hoặc mỗi khung một bộ), bỏ trống thì tự dựng nghiêng nhẹ. Component tự vẽ nền và người
```tsx
<TheGioiNeon nen={<Img src={nen} />} nguoi={<Img src={nguoi} />} chu="Khách" mien={0} hopChu={{ x: 20, y: 640, rong: 1040, cao: 560 }} bd={8} kt={76} phuDe={{ cau: "Mình _không muốn_|Bạn *đợi lâu*", hop: { x: 150, y: 1440, rong: 800, cao: 260, can: "giua" } }} doi={{ cau: "Mình _không muốn_|Bạn *trả hớ*", luc: 34 }} />
```
Còn lệch bản gốc: RGB gốc / mình: ruột (252,255,54) / (253,255,47); quầng dưới chữ cách mép 8 px V 0,60 / 0,64, 30 px 0,53 / 0,56, 60 px 0,46 / 0,45; trên chữ 80 px 0,42 / 0,42, 150 px 0,25 / 0,24. Font gốc không rõ tên, thay bằng Oswald 700 đắp nét, chữ cao và vuông hơn. Vương miện vẽ hình trung tính, không chép hình gốc. Chuyển động co 0,77 và trôi phải là giả lập, chưa bám máy quay thật. Chưa có nét viền hiện trước ruột ở từ phụ đề.

## caption-word-glow-fade
Gọi qua `ChuMo`, tệp `nhom/neon-ruot-b.tsx` · minimal: được · cần: không; nền sáng vừa hoặc tối
```tsx
<ChuMo kieu="caption-word-glow-fade" cau="nhà cho nhiều thế hệ" hop={{ x: 60, y: 330, rong: 800, cao: 130, can: "giua" }} bd={8} kt={62} />
```
Còn lệch bản gốc: Ruột đặt đúng mã gốc #FFF42A. Ruột đo: gốc (250,238,56), mình (252,237,52). Vành 4 px: gốc (212,167,152), mình (207,149,152); 10 px: gốc (202,180,168), mình (191,170,173); 30 px: gốc (187,182,168), mình (176,180,185), nền thử xanh lạnh hơn nền gốc. Quầng trộn thường, không cộng sáng, và không lệch xuống 3-4 px như gốc. Dùng Inter Tight nghiêng, gốc là sans hình học khác.

## black-sheen-serif-lockup
Gọi qua `ChuMo`, tệp `nhom/neon-ruot-b.tsx` · minimal: được · cần: nền sáng; tách người nếu muốn chữ trồi từ sau đầu. Từ to nên có hai thân cao và không dấu ở giữa, không thì dòng nhỏ không lọt xuống được
```tsx
<ChuMo kieu="black-sheen-serif-lockup" cau="Kinh|*doanh*" nen="sang" hop={{ x: 90, y: 300, rong: 760, cao: 420, can: "giua" }} bd={8} kt={62} />
```
Còn lệch bản gốc: Dùng Noto Serif Display 900 nghiêng vì bộ font chung không có Playfair nghiêng; nét mảnh hơn gốc. Hai vệt xám đặt theo số đo gốc nên rơi vào chữ khác nhau tuỳ từ. Cú rơi lúc ra không kèm máy hất như gốc.

## image-fill-light-rays
Gọi qua `ChuAnhTia`, tệp `nhom/neon-ruot-b.tsx` · minimal: được · cần: trời hoặc nền trống, tách người; nên truyền anh (ảnh chủ đề) và mauTia, bỏ trống thì dùng hoạ tiết đỏ vẽ sẵn
```tsx
<ChuAnhTia cau="Mùa|*Giáng sinh*" hop={{ x: 40, y: 380, rong: 1000, cao: 420, can: "giua" }} bd={8} kt={62} />
```
Còn lệch bản gốc: RGB gốc / mình: dòng trên (249,214,217) / (250,218,223); ruột chỗ rực (214,41,67) / (211,41,67); tia sát chữ (225,120,157) / (207,123,159); tia cao (212,138,168) / (198,146,176). Trời thử sáng hơn gốc nên tia hai bên nhạt hơn. Ruột mặc định là hoạ tiết vẽ, không phải ảnh thật. Không kèm máy đẩy vào 15%.

## occluded-ground-word-with-followers
Gọi qua `ChuSauNguoi`, tệp `nhom/kien-truc-b.tsx` · minimal: được · cần: Lớp người đã tách nền và quỹ đạo điểm bám của từng nhãn (hàm theo khung 30 hình/giây).
```tsx
<ChuSauNguoi to="Khắp nơi" hop={{ x: 80, y: 1000, rong: 920, cao: 330, can: "giua" }} lopNguoi={nguoiDaTach} nhan={[{ s: "cùng bạn", bam: (k) => [920 - 9 * k, 700] }, { s: "mình đi", bam: (k) => [730 - 11.5 * k, 960], tu: 3 }]} bd={8} kt={62} />
```
Còn lệch bản gốc: Bản lật đậm 0,20 thay vì 0,12 vì sàn thử là bê tông xám, gốc là vỉa hè trắng. Người trong cảnh thử là ảnh cắt trượt ngang, không phải người đang bước. Chữ to dùng Inter Tight 890, gốc là sans hình học rộng hơn.

## film-subtitle-on-wall
Gọi qua `PhuDeTuong`, tệp `nhom/kien-truc-b.tsx` · minimal: được · cần: Mốc từng từ theo lời (bỏ trống thì 5 khung một từ).
```tsx
<PhuDeTuong cau={["Buổi sáng ở đây,", "nắng vào tới bếp"]} x={60} y={262} rong={900} moc={[[0,3,6,9],[22,25,28,31]]} bd={8} kt={62} />
```
Còn lệch bản gốc: Vàng, trung vị: gốc (244,227,25), mình (253,223,2). Dòng rộng khoảng 70-78% khung, gốc khoảng 54%, vì khung dọc không có hai dải đen. Dốc 3,8 độ và cuối dòng nhỏ còn 0,77 đúng số gốc.

## camera-pullback-stack
Gọi qua `MayLui`, tệp `nhom/kien-truc-b.tsx` · minimal: không · cần: Nền nên phóng cùng hàm coMayLui (ví dụ 1 + 0.3 * (coMayLui(k) - 1)). Không bọc trong thẻ có transform vì từ khoá đảo màu.
```tsx
<MayLui cau="Đây|là một|*căn nhà*|để ở lâu dài" tiLe={0.82} tam={[500, 1470]} bd={8} kt={62} />
```
Còn lệch bản gốc: Từ khoá 7 chữ dài hơn LAND nên lúc mới vào chạm mép khung, đã thu cả chồng còn 0,82. Trên tường be, từ khoá ra xanh xám thay vì gần đen. Đoạn cuối gốc nối bằng cú máy bay vọt lùi, ở đây chỉ có vỡ dải và mờ. Serif là Playfair, gốc giống Times/Baskerville.

## icon-line-draw-underline
Gọi qua `GhimGach`, tệp `nhom/the-ket-a.tsx` · minimal: được, đặt `chop={false}` · cần: tách người khi dùng `tren` (gọi hai lần, `lop="sau"` rồi người rồi `lop="truoc"`). Bỏ `tren` thì chỉ còn từ chốt, ghim, gạch và `bd` là lúc ghim vào. Biểu tượng khác thì truyền `hinh` (đường vẽ có pathLength={1}).
```tsx
<><GhimGach tren="anh em|đi xem|nhà toàn" chu="nhầm địa chỉ" hop={{ x: 240, y: 850, rong: 640, cao: 120, can: "giua" }} bd={8} kt={90} lop="sau" />{nguoi}<GhimGach tren="anh em|đi xem|nhà toàn" chu="nhầm địa chỉ" hop={{ x: 240, y: 850, rong: 640, cao: 120, can: "giua" }} bd={8} kt={90} lop="truoc" /></> và <OTich x={110} y={560} so={3} bd={22} kt={62} />
```
Còn lệch bản gốc: cuối cảnh gốc loé cháy sáng của cảnh sau, ở đây không có.

## column-glow-price-grid
Gọi qua `LuoiGia`, tệp `nhom/the-ket-a.tsx` · minimal: được · cần: Chín ảnh hoặc clip; giá thật do người dùng đưa.
```tsx
<LuoiGia cot={[{ dau: "Mẫu A|2,6 tỷ", anh: [a1,a2,a3] }, { dau: "Mẫu B|2,75 tỷ", anh: [b1,b2,b3] }, { dau: "Mẫu C|2,9 tỷ", anh: [c1,c2,c3] }]} phuDe={[{ cau: "còn|ba căn|*cho anh*", moc: [9,13,18], het: 35 }, { cau: "dưới|3 tỷ", moc: [35,40], het: 71 }, { cau: "cả ba|*căn trên*", moc: [71,74], het: 93 }]} bd={7} kt={89} />
```
`moc`, `het` của phụ đề là số khung video tính từ `bd`, đặt theo tiếng nói. Hàng tách ra ở 0,7 giây sau `bd`; `kt` là lúc ảnh bắt đầu mờ, nhãn nhạt trước đó nửa giây.
Còn lệch bản gốc: Font gốc là font thương mại chưa nhận ra tên; `LexendGiaVN-600` ghép từ Lexend Exa và Manrope, sát dáng nhưng nét e, s, r chưa trùng khít. Chữ Việt có dấu thì dòng hở hơn gốc vài px.

## product-page-parallax
Gọi qua `TrangSanPham`, tệp `nhom/the-ket-a.tsx` · minimal: được · cần: Clip hoặc ảnh cho từng món. Mỗi món nên giữ khoảng 56 khung.
```tsx
<TrangSanPham moc={[0,30]} mon={[{ chu: "Phòng khách|cửa kính lớn|đón nắng sáng", anh: clip1, mau: "#F59A0A" }, { chu: "Ban công|nhìn ra|vườn cây", anh: clip2, mau: "#EC0C08" }]} bd={8} kt={62} />
```
Còn lệch bản gốc: Cảnh thử cho mỗi món 30 khung, ngắn hơn gốc, nên hai chữ chồng nhau thấy rõ lúc đổi món (gốc cũng tan chồng). Màu khối đặt đúng mã gốc. Dòng phụ là Poppins 300 do trình duyệt xô nghiêng, không phải bản nghiêng thật. Ra bằng loé trắng rồi dịu về.

## brand-logo-caption
Gọi qua `CumLogo`, tệp `nhom/the-ket-a.tsx` · minimal: được · cần: Logo có quyền dùng. Nhiều nơi thì đặt nhiều CumLogo nối nhau, cách 29 khung.
```tsx
<CumLogo logo={logo} ten="Công viên|cây xanh" tam={[540,1080]} coLogo={[330,330]} rongTen={760} bd={8} kt={36} />
```
Còn lệch bản gốc: Logo thử là hình trung tính. Vệt sáng rọi xuống đường yếu hơn gốc. Độ nghiêng và trôi theo máy là giả lập, chưa bám cảnh bay. Không có sọc nền trong logo và không có thẻ tan theo ô của mốc 053. Logo và chữ to hơn gốc khoảng 1,45 lần cho khung dọc.

## brick-block-spring
Gọi qua `ChuMo`, tệp `nhom/khoi-dau-a.tsx` · minimal: không · cần: không cần tách người; nền tối hoặc có bóng cứng; đặt khối trên nền tối / vùng không đè mặt, tay, cà vạt; 4 dòng ghép đậm-đổi-bên tự động theo số dòng (dòng 5 trở đi lặp lại nhịp 4)
```tsx
<ChuMo kieu="brick-block-spring" cau="Vậy là|bạn sẽ|mua một|căn này" hop={{ x: 60, y: 300, rong: 620, cao: 440 }} bd={8} kt={62} />
```
Còn lệch bản gốc: Đã nới hộp: khối đo được 620×443 px = 57,4% bề ngang khung (gốc ~695 px ≈ 64%); cảnh thử dùng b2-alone phòng tối thay cảnh ngoài trời để chữ không đè người. Chữ «Vậy» dùng Libre Bodoni Italic 700 thay Didone 900 gốc nên nét hơi mảnh hơn; sans mượn Inter Tight 550 / nghiêng 800 và PoppinsVN 300 thay Montserrat (chưa có Montserrat/Poppins nghiêng trong phong.ts). Bước dòng hở hơn gốc vì dấu tiếng Việt (gốc chồng chân 66-74 px, cỡ 117). Có đủ bóng cứng (4,4,3,0.6), lò xo vọt -17 px theo bảng 150,63,22,2,-6,-17,-13,-7,2,4,1,0, nhoè dọc 34→16→5→0, cả khối vào cùng lúc, ra cắt phụt 1 khung. Chưa dựng vệt sáng cam 6 khung ở chỗ nối (hiệu ứng cảnh) và bóng ma nhiều nấc chỉ giả bằng nhoè dọc.

## scene-pinned-weight-drop
Gọi qua `ChuMo`, tệp `nhom/khoi-dau-a.tsx` · một phần · minimal: được · cần: không cần tách người nếu đặt trên trời; nền sáng có bóng; bám máy lùi thì nhân tiLe/x,y của cả khối theo chuyển động máy (đoạn mã hiện đặt khối tĩnh trên khung; muốn bám máy phải bọc/viết component riêng vì ChuMo không nhận tham số bám máy); đặt sau đầu nếu muốn đầu che lúc rơi
```tsx
<ChuMo kieu="scene-pinned-weight-drop" cau="Khu|vui chơi|này" hop={{ x: 210, y: 280, rong: 700, cao: 410 }} bd={8} kt={62} />
```
Còn lệch bản gốc: Thiếu nét bám máy lùi của gốc: khi máy lùi, gốc co chữ 1→0,71→0,63 cùng nền; bản này để khối đứng yên trong khung (cảnh thử là ảnh tĩnh). Khối đo được 707×396 px = 65,5% bề ngang khung (gốc ~698 px ≈ 65%) nhưng cao hơn 396 so với 328 do dấu Việt và câu mẫu. Dùng Inter Tight 200/900/900 nghiêng thay Helvetica Now; «Khu» mảnh, «vui chơi» rất đậm, «này» đậm nghiêng lệch phải 0,646 bề ngang dòng đậm (gốc 441 px). Bóng (4,6) nhoè 4 đậm 0,35; vào từ trên: rơi 100/316/200 px trong 11 khung, nhoè dọc tới 40 px giảm dần, mờ 0,15→1 trong 10 khung, dòng mảnh trễ 2 khung (67 ms); ra rơi xuống 8 khung (270 ms) mờ dần, dòng đậm nghiêng và dòng đậm đi trước, dòng mảnh chậm hơn 3 khung. Trong cảnh thử chữ rơi trên trời chưa bị đầu che; clip thật đặt sau đầu sẽ bị tóc/đầu che như gốc.

## thin-heavy-letter-pop-swing
Gọi qua `ChuMo`, tệp `nhom/khoi-dau-a.tsx` · minimal: không · cần: không cần tách người nếu đặt trên tường trống phía trên đầu; nền sáng hơi tối hoặc có bóng; câu 3 dòng mới ra đúng nhịp gốc (đậm-mảnh / mảnh-đậm-vàng / thường-đậm); câu 4 dòng trở đi lặp nhịp 3
```tsx
<ChuMo kieu="thin-heavy-letter-pop-swing" cau="Sao họ|cứ khen|mình vậy?" hop={{ x: 80, y: 120, rong: 450, cao: 430 }} bd={8} kt={62} />
```
Còn lệch bản gốc: Đã thu hộp: khối đo được 433×317 px = 40,1% bề ngang khung (gốc ~413 px ≈ 38%) và đặt vùng tường trống trên đầu (gốc nằm giữa ngực). Dùng Inter Tight 300/400/800/800 nghiêng thay Helvetica; nét t của Inter Tight khác bản gốc. Từ mảnh «cứ» trong câu mẫu chỉ 2 ký tự nên hiệu ứng giãn chữ khép lại ít thấy hơn «they» 4 ký tự (373→172 px); vẫn giữ phóng 0,2→1, xoay từng ký tự 35-60°→0 trong 4 khung, trễ 33-100 ms, «khen» vào ngược từ phải, «mình vậy?» từ dưới trễ dần 18-30 khung; trắng #FFFFFF + vàng chanh #F5F21C, bóng (3,5) nhoè 6 đậm 0,3; ra mờ tại chỗ 6 khung. Cảnh thử thêm toi 0,15 cho chữ trắng/vàng nổi trên tường sáng.

## three-clusters-around-head
Gọi qua `BaCum`, tệp `nhom/khoi-dau-a.tsx` · minimal: được · cần: tách người nếu muốn đầu/hair che nhẹ chân chữ (vẽ BaCum trước lớp người); bám mặt đất/máy quay qua prop bam (mỗi khung trả x, y, xoay, tiLe; bỏ trống thì đứng yên); vùng hộp quanh đầu, tránh đè mặt; cú lia máy cuối cảnh phải làm ở cảnh (nhoè/xoay cả nền + người), BaCum chỉ đẩy nhoè chữ theo hướng; mỗi cụm tối đa 3 dòng ngăn «|», «tren» một dòng; chữ quá dài sẽ ném lỗi chỉ cách rút gọn/nới hộp
```tsx
<BaCum trai="vì sao|nên|mua" tren="Căn nhà" phai="ở|khu|này?" hop={{ x: 60, y: 340, rong: 940, cao: 480 }} bd={8} kt={62} bam={(f) => ({ x: (f - 8) * 0.45, y: (f - 8) * 0.22 })} />
```
Còn lệch bản gốc: Ba cụm đo được ~923 px bề ngang = 85,5% khung (gốc ~902 px ≈ 83,5%) và cao ~470 px (gốc 411 px); câu mẫu ngắn hơn nên cụm trái 260 px (gốc 263), cụm phải 347 px (gốc 305). Cụm trái/phải dùng PoppinsVN 300/800, cụm trên và dòng serif dùng Noto Serif Display Italic 400 (gốc Times/Noto Serif Display Italic) nên tương phản nét hơi khác; màu trắng #FFFFFF + kem #FAF7F0, bóng (3,3) nhoè 6 đậm 0,3. Có đủ gõ từng ký tự 1 khung/ký tự (~33 ms), con trỏ 6×122 px nháy chu kỳ 15 khung (sáng 8/tắt 7), trái vào từ trái 82 px trong 5 khung nhoè ngang, nghiêng -3°→0, trễ 200/400 ms; trên rơi 66 px nhoè chéo, trễ 500 ms; phải vào từ phải 70/98/80 px trong 5 khung, trễ 800-1000 ms. Cảnh thử chỉ cho chữ trôi nhẹ 0,45/0,22 px mỗi khung (nền t-ngoai tĩnh), chưa thử trên clip bám máy thật; ra bằng cú quất chéo xuống phải 5 khung nhoè tới 120 px, chỉ chữ bị nhoè còn cú lia cả nền phải làm ở cảnh.

## map-pin-glass-callout
Gọi qua `GhimKinh`, tệp `nhom/the-ket-b.tsx` · minimal: được · cần: Điểm đất theo từng khung (bám máy) và hàm co khi máy lùi. Không bọc trong thẻ có filter, opacity vì kính nhoè nền sẽ mất.
```tsx
<GhimKinh chu="Chợ gần nhà" dich={[310,1120]} tiLe={coTheoMay} bd={8} kt={62} />
```
Còn lệch bản gốc: Viền, que, chấm đặt đúng mã #F6DF5A. Nền thử là cảnh phố có người, không phải cảnh bay; lia và lùi máy là giả lập. Bảng rộng khoảng 545 px vì chữ ngắn hơn, gốc 598. Chữ dùng Inter 600, gốc giống DM Sans.

## gold-shard-logo-reveal
Gọi qua `LogoVoTroi`, tệp `nhom/the-ket-b.tsx` · minimal: được · cần: Đường vẽ biểu tượng trong khung 462x213. Đặt trên nền trời.
```tsx
<LogoVoTroi hinh={bieuTuong} hinhDe={netDe} ten="Nhà An Cư" hang="Vườn Xanh" hangPhu="tư vấn nhà ở" bd={8} voTu={14} />
```
Còn lệch bản gốc: Ruột: gốc (251,237,62), mình (252,224,48). Vành 10 px: gốc (123,108,83), mình (127,115,88); 30 px: gốc (88,90,86), mình (92,100,101). Biểu tượng thử là năm cánh lá trung tính. Cảnh sau đứng yên, gốc trôi 75-80 px mỗi giây. Dòng viền mảnh hơn gốc, và chữ có dấu thấy nét viền chồng nhau ở chỗ dấu.

## neon-logo-endcard
Gọi qua `LogoNeon`, tệp `nhom/the-ket-b.tsx` · minimal: được · cần: Đường vẽ biểu tượng; phần đè nên màu trắng để cháy sáng như mái của gốc.
```tsx
<LogoNeon hinh={bieuTuong} hinhDe={netDe} ten="Nhà An Cư" hang="Vườn Xanh" hangPhu="tư vấn nhà ở" bd={8} kt={62} />
```
Còn lệch bản gốc: Ruột: gốc (244,244,93), mình (244,236,86). Vành 10 px: gốc (61,55,17), mình (82,73,19); 30 px: gốc (44,41,22), mình (39,34,5); 44 px: gốc (41,40,30), mình (26,22,3), tức quầng rất xa còn yếu hơn gốc và vàng hơn. Khung loé đầu yếu hơn gốc vì phần trắng của biểu tượng thử nhỏ hơn mái nhà. Mờ ra nhanh hơn gốc một chút.

## shard-assemble-logo
Gọi qua `LogoVoNha`, tệp `nhom/the-ket-b.tsx` · minimal: được · cần: Đường vẽ biểu tượng. Đặt trên cảnh nhà thật.
```tsx
<LogoVoNha hinh={bieuTuong} hinhDe={netDe} ten="Nhà An Cư" hang="Vườn Xanh" hangPhu="tư vấn nhà ở" bd={8} voTu={14} />
```
Còn lệch bản gốc: Ruột: gốc (250,241,65), mình (252,227,57). Vành 10 px: gốc (136,115,84), mình (124,100,63); 30 px: gốc (105,96,83), mình (87,78,62); nền thử tối hơn nền gốc khoảng 20 mức, phần sáng cộng thêm thì ngang nhau. Vết nứt là đường thẳng, gốc là đường gãy cong. Nền thử là nhà thô.

## rolling-word-slots
Gọi qua `TruotO`, tệp `nhom/dong-rieng-a.tsx` · minimal: được · cần: tách người để Now+ô tích nằm sau (lop="sau"), chữ trước ngực nằm trên người (lop="truoc"); nền có mảng tối cho chữ trắng và tường sáng trên đầu cho Now đen; truyền cau/sau/cuoi (tối đa 3 dòng mỗi cụm), mau, chuSau, otich; từ cuối cụm 1 nên trùng từ đầu cụm 2 để có nhịp cuộn; câu quá dài tự ném lỗi nói cách sửa.
```tsx
<><TruotO {...m} cau="mới|toanh|đủ" sau="đủ|mọi|thứ" cuoi="Anh|xem|thử chưa?" chuSau="Nhà" hop={{ x: 350, y: 1290, rong: 470, cao: 540 }} otich={{ x: 820, y: 420, so: 3 }} lop="sau" /><TruotO {...m} cau="mới|toanh|đủ" sau="đủ|mọi|thứ" cuoi="Anh|xem|thử chưa?" chuSau="Nhà" hop={{ x: 350, y: 1290, rong: 470, cao: 540 }} otich={{ x: 820, y: 420, so: 3 }} lop="truoc" /></>
```
Còn lệch bản gốc: Quan sát gốc 025: Now đen sau đầu (cao chữ hoa ~344 px, rộng ~884 px) trồi 280 px/9 khung; khối trước ngực 3 dòng this/home/checks cỡ 0,44/1/0,69 (home #3DB9E1, rộng ~385 px = 35,6% khung), khe dòng 63/82 px, this cưỡi vai h, checks chồng đáy home 14 px; cụm 2 checks/every/box canh phải x~655, every/box trượt trái 410/420 px trong 9 khung (đục 0,4→1), trễ 1033/1100 ms; 3 ô tích cạnh 114, nét 8, cách nhau 149, mép trái x~777, mờ dần 300 ms lúc ra; lối ra thay từng từ checks→Are, every→you, box→going, thêm to, cách 100 ms. Đã dựng: Now rộng ~884 px (82%) trồi đúng 9 khung, tắt ở khung 33 khi cụm 2 vào; cỡ 3 dòng 110/250/150 (0,44/1/0,60, hơi nhỏ hơn tỉ lệ 0,69 của gốc vì chữ Việt có dấu), dòng to màu #3DB9E1; chữ trắng/cam bóng mềm (0,4,8,0,35); cụm 1 bật cứng +14/+18/+24 khung, cụm 2 vào +33/+33/+35 (lệch +2 khung so gốc +31 để dải khung bắt lúc cụm 1 đứng yên đủ câu), từ cuối cụm 1 «kiểm» thành dòng đầu cụm 2 «kiểm» (cùng từ, như checks gốc); từng từ thay vào dòng cũ từ kt, mỗi bước 3 khung: kiểm→Bạn, từng→muốn, ô→thử?; 3 ô tích vẽ theo prop otich (cạnh 114, nét 8, cách 149, hiện dần từ khung 31, mờ 9 khung từ kt). Khối chữ rộng ~462 px = 42,8% khung (hơi to hơn gốc 35,6%), cao ~470 px = 24,5% khung; dùng Inter Tight 500/700 thay Helvetica/Neue Haas, doc giữ khe dấu Việt nên checks không chồng đáy home 14 px mà hở ~8 px; câu mẫu «căn|nhà|kiểm → kiểm|từng|ô → Bạn|muốn|thử?» không phải câu gốc; Now bị đầu người che phần chữ w (gốc mặt che gần hết chữ o). Màu đo net gốc: ruột home gốc (60,195,231) HSV 192,6°/74,0/90,6; mình (61,184,225) HSV 195,0°/72,9/88,2 → S lệch 1,5%, V lệch 2,6% (<8%). Sát mép gốc (80,189,219) HSV 192,9/63,5/85,9; mình (81,178,208) HSV 194,2/61,1/81,6. Không quầng (vòng cách mép 10 px: gốc (61,29,29), mình (15,19,23); 30 px: gốc (168,126,103), mình (16,22,25) — là nền, không phải quầng). Cảnh thử t-troi: nền trời sáng + lưng áo tối; gốc tường sáng + váy tối.

## serif-italic-cascade-in-drop-out
Gọi qua `ChuMo`, tệp `nhom/dong-rieng-a.tsx` · minimal: được · cần: không cần tách người; nền tối hoặc chữ có bóng (cảnh thử b2-alone); một dòng chữ serif nghiêng, tối đa ~5 từ; câu dài tự co theo hộp, quá nhỏ thì ném lỗi nói cách sửa.
```tsx
<ChuMo kieu="serif-italic-cascade-in-drop-out" cau="Nhắn em ngay" hop={{ x: 220, y: 280, rong: 640, cao: 240, can: "giua" }} bd={8} kt={62} />
```
Còn lệch bản gốc: Quan sát gốc 102: 1 dòng serif nghiêng trắng 3 từ cùng cỡ Contact Me Today (tỉ lệ 1:1:1), cao hoa ~70 px, rộng ~637 px (~59% khung), khe từ ~0,26 em, bóng mềm dx2/dy4/nhoè5/đậm0,4, không xoay; vào rơi từ trên D155/r0,55 (ease-out-expo) trong 20 khung, rõ 0,15→1 trong 11 khung, trễ 3 khung mỗi từ, giữ ~20 khung; ra rơi xuống +125 px trong 9 khung ease-in, mờ 6 khung cuối, trễ 2 khung mỗi từ. Đã dựng đúng các số vào/ra/trễ/bóng; một dòng, 3 từ «Nhắn em ngay», cỡ khối 640 px = 59,3% khung, cao hoa ~70 px (khớp gốc); font Noto Serif Display Italic 560 thay Source Serif 4 Italic 500-600 (chưa có font gốc trong bộ); tiếng Việt doc giữ khe 6 px (dấu dòng trên không đè dấu dòng dưới; gốc tiếng Anh không dấu); cảnh thử b2-alone đặt chữ vùng tối trên đầu (~y 300-500) thay ngang bụng y~1155 vì nền thử không có thân người; cảnh tĩnh nên không có máy lia giữ chữ như gốc.

## italic-typewriter-caret
Gọi qua `GoMay`, tệp `nhom/dong-rieng-a.tsx` · minimal: không · cần: không cần tách người (chữ trước người, lớp trên cùng); nền tối hoặc chữ có bóng mạnh; một dòng, gõ theo grapheme đã có dấu; bám ngực/đầu người bằng prop bam (mỗi khung trả [dx,dy]) nếu muốn theo người; câu quá dài tự ném lỗi nói cách sửa.
```tsx
<GoMay cau="Câu trả lời là" hop={{ x: 500, y: 1400, rong: 560, cao: 260, can: "giua", dung: "giua" }} bd={8} kt={62} bam={(k) => [Math.round(-0.5 * k), Math.round(0.15 * k)]} />
```
Còn lệch bản gốc: Quan sát gốc 090: 1 dòng serif nghiêng trắng hẹp, mép nhám, cao hoa ~85, chữ x ~55, rộng ~556 (~51% khung), giãn -0,05 em; gõ 1 grapheme/khung (33 ms) không mờ dần; canh giữa động (dòng nở hai bên); con trỏ 6x116, nhô trên chữ hoa ~6 px, dưới chân ~25 px, sáng tới +700 ms, tắt +733..933 (7 khung), sáng +967..1200; bóng dx2/dy3/nhoè5/đậm0,4; mép gợn 1-2 px đổi theo khung; ra mờ tại chỗ 2 khung (1, 0,6, 0), con trỏ mất trước 1 khung. Đã dựng: gõ grapheme 1 khung/ký tự, canh giữa theo mực, con trỏ 6 x 0,96 cỡ (≈108 px), nhô 0,75 cỡ trên chân và kéo xuống 0,21 cỡ, nháy sáng 22 khung rồi off 7/on 7 (sau +1200 tự lặp nhịp 7/7), tắt cùng lúc chữ; mép nhám bằng feTurbulence + feDisplacementMap scale 2,4 px, seed đổi mỗi 2 khung; bóng (2,3,5,0,4); ra mờ 1/0,6/0 trong 2 khung (khung 64,68 của dải trống vì ra ở +62); một dòng «Câu trả lời là», khối rộng ~543 px (50,3% khung, khớp ~51%), cao hoa ~72 px (gốc ~85 px — font Noto rộng hơn nên phải nhỏ hơn để giữ bề ngang); font Noto Serif Display Italic 600 thay chữ gốc chưa rõ tên; cảnh thử t-troi đặt chữ trên lưng áo tối (y ~1400-1660) + bam dịch -0,5/+0,15 px mỗi khung (≈ -26/+8 px sau 52 khung) thay bám ngực gốc; chưa làm ghost/shutter của gốc.

## meaning-color-side-slide-tracked
Gọi qua `ChuMo`, tệp `nhom/dong-rieng-a.tsx` · một phần · minimal: được · cần: đặt sau người (mặc định khối chữ ở dưới lớp người); tối đa 4 dòng; nền sáng/tối có mảng tương phản cho chữ trắng (cảnh thử t-troi); dòng 2 tự lấy màu cam, dòng cuối màu xanh, các dòng giữa trắng; cảnh cần máy lia/đẩy để khối trôi cùng phông (kiểu tự trôi 3,2 px/khung, nhỏ 0,44%/khung); lối ra đi cùng cú quật máy là việc của cảnh, kiểu cắt cứng tại kt.
```tsx
<ChuMo kieu="meaning-color-side-slide-tracked" cau="Khoảng|nắng|riêng|trời" hop={{ x: 60, y: 250, rong: 720, cao: 1100 }} bd={8} kt={62} />
```
Còn lệch bản gốc: Quan sát gốc 005: 4 dòng mỗi dòng 1 từ, Poppins 800, cỡ 184/184/184/205 (tỉ lệ 1:1:1:1,11), đường chân 119/122/130 px (khe dòng ~0,64 cỡ — Việt hoá 0,85-0,95), màu trắng/#F7931E/trắng/#4FF4FF; vào trượt từ trái ≥390 px/8 khung (mỗi bước ~0,65-0,8 bước trước), nhoè ngang 40-60 px tắt sau 4 khung, đục ngay, trễ 300/500/667/1000 ms; giữ bám phông trôi phải ~280 px/s + nhỏ ~12% trong 0,9 s, người che 20-25%; dòng trắng có quầng xám nhạt nhoè ~20 px; dòng màu hoà trộn với nền (cột đen làm own sáng #FFB52E); ra đi cùng cú quật máy xuống trái, xoay chéo, nhoè chéo >150 px/4 khung. Đã dựng: 4 dòng cỡ 205/205/205/228 (tỉ lệ 1:1:1:1,11), khe dòng theo doc tiếng Việt (~0,85-0,95), lề trái 2 dòng đầu, dòng 3 thò trái 0,68 cỡ, dòng 4 thụt phải 0,18 cỡ; trượt trái 470→0 px/8 khung, nhoè 56→0/4 khung, trễ 9/15/20/30 khung (300/500/667/1000 ms); khối rộng ~632 px = 58,5% khung (gốc ~61-66%), 3 dòng trắng/cam/xanh/cuối xanh; font PoppinsVN ExtraBold 800 thay Poppins; màu ruột lấy theo số đo gốc: cam gốc (244,162,35) HSV 36,5°/85,7/95,7 → mình #F4A223 đo (244,162,36) HSV 36,3°/85,2/95,7 (S lệch 0,6%, V 0%); xanh gốc (136,255,252) HSV 178,5°/46,7/100 → mình #88FFFB đo (136,255,251) HSV 178,0°/46,7/100 (S 0%, V 0%) — đều <8%; sát mép: cam gốc (220,165,95) HSV 33,6/56,8/86,3, mình (218,172,72) HSV 41,1/67,0/85,5; xanh gốc (155,254,242) HSV 172,7/39,0/99,6, mình đo trên nền trời (168,214,242) HSV 202,7/30,6/94,9; trắng «Your» gốc ruột (254,254,254), vòng 10 px (188,198,198), 30 px (205,211,204); mình «Khoảng» ruột (255,255,254), 10 px (155,190,213), 30 px (175,212,235) — quầng 10 px đậm hơn nền trời ~10%, 30 px gần nền. Còn lệch: màu là màu đặc lấy đúng ruột đo, chưa hoà trộn với nền như gốc (#FFB52E trên cột đen không có); ra cắt cứng tại kt nên khung 334/338 trống, chưa có cú quật máy; trôi 3,2 px/khung + nhỏ 0,44%/khung (≈96 px/s, nhỏ 16% cả dải) thay 280 px/s + 12%/0,9 s vì cảnh thử tĩnh và KiểuMo.khoi chưa nhận tham số bám máy; dấu Việt không chồng như gốc (chấm i đè chữ o, đuôi p vào khe pool) do doc giữ khe; câu mẫu «Khoảng/nắng/riêng/trời» thay Your/own/private/pool; cảnh thử t-troi (trời sáng, áo tối) thay bể bơi nắng; người không che khối (gốc che 20-25%).

## numeral-with-drawn-arrow
Gọi qua `SoMuiTen`, tệp `nhom/dong-rieng-b.tsx` · minimal: được · cần: không cần tách người; nền bay/đường có vùng tối hoặc chữ trắng có bóng để nổi; prop mui đặt đầu mũi tên đúng vật được chỉ (bỏ trống tự tính từ số)
```tsx
<SoMuiTen ten="State Road" so="82" sau="và định giá" hop={{ x: 80, y: 230, rong: 560, cao: 520 }} bd={8} kt={62} />
```
Còn lệch bản gốc: nền thử b2-alone phòng tối thay cảnh bay trên không ban ngày; không dựng cú zoom nhoè cảnh và vệt loé dọc mặt đường; mũi tên là nét thon SVG 2 nhánh thay cọ thật; nền không có người nhưng chọn vùng chữ/kia tránh tay chân; số 82 dùng Bodoni Italic 600 thay serif chưa rõ họ, trồi 43 px/10 khung, chìm sau State Road; câu đổi cứng ở +1033 ms, mũi tên giữ thêm ~700 ms rồi mờ 7 khung; chữ State Road/và định giá rộng 554 px (51,3% khung, gốc ~480); chữ 82 rộng ~200 px; bóng 0 4 12 0.5; chưa có vệt loé mặt đường.

## wavy-whisper-tail
Gọi qua `DuoiGion`, tệp `nhom/dong-rieng-b.tsx` · minimal: được · cần: tách người (đặt lớp người SAU component), vùng tường sáng sau lưng/trên đầu; câu dạng âm kéo dài (S + phụ âm + ...) để bám sóng, từ quá dài sẽ ném lỗi nói rõ cách sửa
```tsx
<DuoiGion cau="Suỵttttttt..." hop={{ x: 250, y: 110, rong: 700, cao: 330 }} bd={8} kt={62} />
```
Còn lệch bản gốc: Poppins 700 thay SemiBold 600 vì bộ font MoPoppins chưa nạp 600; chữ đặt trên tường sáng trên đầu (t-ngoai) thay vì sau lưng người như gốc, không bị đầu/tay/vạt che; nền t-ngoai thay kính/đá gốc; chân dốc 11,5°, xoay xen kẽ -9 đến -27° ngược chiều kim đồng hồ, bóng 4 4 8 0.30, mờ vào 18 khung, scaleX 0,85→1 gốc phải, mờ ra 11 khung; giữ: trái phình/trôi trái +18% bề ngang, phải dịch trái 6,5%, giãn ~11%/3,1s (gốc ~6-11%/s), thêm sóng xoay 2,2° không đo được trên gốc; câu thử Suỵttttttt... rộng 763/1080 (70,6%, gốc 693=64%) sau giãn; chân dốc 11,5°, chữ nhỏ dần về phải, chấm cuối nhỏ; không có khối 3D dày.

## type-holds-through-cut-video-fill
Gọi qua `HaiDongPhim`, tệp `nhom/dong-rieng-b.tsx` · một phần · minimal: không · cần: tách người đưa vào prop nguoi + cat để chèn lên trước chữ từ khung cắt; clip có phim/ảnh ruột thật truyền qua ruot (hiện mặc định là dải lụa xanh chạy 410 px/s); cắt cảnh thật giữa đời chữ
```tsx
<HaiDongPhim cau="Xem|phim" hop={{ x: 215, y: 110, rong: 650, cao: 400 }} bd={8} kt={62} cat={20} nguoi={nguoi} />
```
Còn lệch bản gốc: cảnh thử đổi nền b2-alone (tối) sang t-ngoai (sáng) tại khung bd+cat=28, lớp t-ngoai-nguoi vẽ trên chữ từ khung cắt (chữ đặt trên đầu nên không bị người che); ruột dòng dưới là chuyển sắc lụa xanh chạy 410 px/s thay đoạn phim thật; mẫu Xem|phim tiếng Việt không dấu dòng dưới nên khe dòng 0.55 như gốc; câu có dấu dưới thì khoaHang tự nới khe giữ dấu không bị đè; màu ruột dòng dưới khung đứng yên (đo trên pixels xanh): gốc RGB (130,167,184) HSV 198,9°/29,3/72,2, mình RGB (131,166,184) HSV 200,4°/28,8/72,2 (S lệch 1,7%, V lệch 0%, hue lệch 1,5°, đạt <8%); gốc không có quầng; độ rộng dòng dưới 617/1080 (57,1%, gốc 645=60%), dòng trên 480 (44,4%, gốc 450=42%); nháy vào khung 2,4,7,9; ra nháy đổi phiên 7 khung (cả hai → chỉ trên → chỉ dưới ...); bóng 0 5 8 0.35.

## search-bar-list
Gọi qua `ThanhTimKiem`, tệp `nhom/dong-rieng-b.tsx` · minimal: không · cần: tách người nếu muốn thanh nằm sau đỉnh đầu (component vẽ trên người khi scene đặt lớp nguoi trước); nền tối/sáng trung tính; mỗi mục ngắn (tối đa 4 thanh), quá dài ném lỗi nói rõ cách sửa
```tsx
<ThanhTimKiem cau="NHÀ TÀI TRỢ|TÌNH NGUYỆN|ỦNG HỘ" hop={{ x: 80, y: 140, rong: 600, cao: 380 }} moc={[0,16,28]} bd={8} kt={62} />
```
Còn lệch bản gốc: nền thử t-ngoai tường beige thay trời xanh gốc; thanh tối rgba(34,42,48,0.30) thay đen 0.25 để đủ tương phản trên tường sáng; mục tiếng Việt HOA có dấu thay bảng Tây Ban Nha; nút/kính lúp/thanh trồi/mặt nạ chữ 140 px đúng số đo; cảnh thử nén mốc [0,16,28] khung cho 90 khung (mặc định mã [0,30,45] theo nhịp gốc 1000/500 ms); thanh 597/1080 (55,3%) do scale 1.141 từ 523x89 để chữ đủ to (36 px, hoa ~26 px; gốc 32 px/hoa 23, 523=48%); lối ra loé sáng hồng đỏ từ giữa trên 4 khung bằng radial gradient rồi cắt, không có cú nhoè phim thật; không có nảy/rung/viền nhưng có loé sáng kết nên đặt minimal=false; đặt phía trên đầu, không che tay/vạt/mặt.

## giant-word-behind-small-front
Gọi qua `GiantSau`, tệp `nhom/khoi-dau-b.tsx` · minimal: được · cần: tách người (đưa lớp người đã tách vào prop nguoi, component tự đặt giữa lớp từ lớn và lớp chữ chốt); tường sáng phía trên đầu cho từ lớn và vùng áo tối cho chữ chốt trắng có quầng; lon/noi/chot là chữ thật, chot 1-3 dòng ngăn bằng |, thiếu chỗ thì ném lỗi nói cách nới hộp
```tsx
<GiantSau lon="triệu" noi="đồng" chot="thẻ|giá." hopLon={{ x: 130, y: 60, rong: 855, cao: 465 }} hopChot={{ x: 120, y: 980, rong: 250, cao: 190 }} nguoi={<Img src={nguoi} />} bd={8} kt={62} />
```
Còn lệch bản gốc: Từ lớn chiếm 720/1080 px = 66,7% bề ngang (gốc 855/1080 ≈ 79%) vì dấu tiếng Việt (ệ có dấu trên và dấu nặng dưới) làm khối cao 465 px, hộp t-ngoai chỉ tới y 525 trước đầu người; vẫn trong khoảng 45-85% của góp ý. Font PoppinsVN 700 (siết -0,05) thay grotesk tròn 600 của gốc («triệu» có dấu nặng nên chừa dưới). Từ nối đen canh mép phải trùng từ lớn, chồng ~20 px như gốc. Cụm chốt serif nghiêng Noto Serif Display 500 trắng có quầng 2 lớp bằng text-shadow (gốc quầng nhoè 8-12 px); hai dòng lệch phải ~1,1 cỡ, chân dưới ~0,58 cỡ; biểu tượng thẻ giá vẽ nét trắng đơn giản (thẻ, lỗ tròn, ký hiệu $) chưa giống nét tay gốc. Vào: từ lớn/nối từ dưới D=120/150 r=0,74; chốt từ trái D=300, từ phải D=400 r=0,7; ra: lớp sau mờ 6 khung, lớp trước cắt cứng ở kt. Ảnh so dùng t-ngoai thay phòng bếp trắng gốc; chữ chốt đặt trên vạt áo trái, không đè cà vạt/tay/mặt.

## backdrop-flip-lockup-behind-head
Gọi qua `DoiNen`, tệp `nhom/khoi-dau-b.tsx` · một phần · minimal: được · cần: tách người (đưa lớp người đã tách vào prop nguoi, đặt sau chữ); truyền nenAnh là ảnh nền (đường dẫn trong public/) để bộ lọc SVG lấy độ sáng nền và đổi hai tông vàng/navy-mint; câu 2-4 dòng ngăn bằng |; đặt chữ sau đầu người (trong cảnh thử chữ nằm trên đầu nên không bị che); chữ quá dài hoặc hộp quá nhỏ sẽ ném lỗi nói cách sửa
```tsx
<DoiNen cau="Chỉ một|khách|Giọng|ghi chú" hop={{ x: 70, y: 420, rong: 820, cao: 420 }} nenAnh="melissaorta/nen/t-kinh.jpg" nguoi={<Img src={nguoi} />} bd={8} kt={62} />  // nền tối hơn thì cũng truyền ảnh nền tương ứng; bỏ nenAnh thì chữ về một tông nhạt cố định
```
Còn lệch bản gốc: Lật màu theo độ sáng đạt đúng hai tông gốc khi có ảnh nền: đo trên nền t-kinh được «khách» #B89820 (gốc #B99C22) và «Giọng» #21407A (gốc #21427A), phần chữ trên kính tối ra #98E8E0 ~ mint gốc #A0F5E8. Nhưng đây là ảnh nền tĩnh truyền qua prop nenAnh, chưa bám trực tiếp video động từng khung; trên clip thật phải truyền ảnh nền từng khung hoặc dùng fallback một tông. Font: PoppinsVN 700 thay Poppins 600 (nặng hơn chút), Noto Serif Display Italic 400/500 thay serif nghiêng của cô, Inter Tight 300 nghiêng thay Helvetica Light Oblique; dòng 1 «Chỉ một» tách từng từ trễ 0/+8 khung, dòng 2 +6, dòng 3 từ trái +16, dòng 4 từ phải +21; đủ 4 dòng theo bố cục x 92/232/0/669 và chân 145/238/341/319 như số đo, nhưng bề rộng tiếng Việt làm khối rộng ~820 px (76%, gốc 782 px ≈ 72%). Cảnh thử đặt chữ trên đầu (không bị đầu che như gốc che nửa dưới mem/ice); ra mờ từng cụm 6 khung lệch 0/4/8/8 khung (gốc 170-230 ms lệch 130-200 ms).

## difference-on-chest-two-step-pop
Gọi qua `ChuMo`, tệp `nhom/khoi-dau-b.tsx` · minimal: không · cần: không cần tách người, đặt trước người (truoc: true) trên vùng nền sáng hẳn hoặc tối hẳn (tránh tường xám giữa); dòng đầu bọc _..._ để đi lối serif nghiêng 900 của mốc 071, không có _ thì đi lối sans Poppins của mốc 076; từ khoá *...* là chữ trắng đảo màu; đã thêm dam 0,6 theo góp ý cho nền sáng vừa
```tsx
<ChuMo kieu="difference-on-chest-two-step-pop" cau="_căn_|*nhà*" hop={{ x: 250, y: 1280, rong: 620, cao: 460 }} bd={8} kt={62} />  // lối sans mốc 076: cau="And the|*REPORTED*|*lineup*"
```
Còn lệch bản gốc: Dựng theo mốc 071 + 076. Lối serif: Noto Serif Display Italic 900 thay serif nghiêng 900 của gốc, cỡ 140/236 (gốc ~my 130/land 205), dòng trên canh lệch trái 40 px so với tâm từ lớn, vào từ trái/phải 75/45 px trong 4 khung rồi phóng 0,76→1 trong 4 khung bắt đầu ngay (nhịp 2). Lối sans: «And the» PoppinsVN 300, «REPORTED» PoppinsVN 700 nghiêng giả, «lineup» PoppinsVN 700; chưa có hiện từng ký tự của REPORTED (076), chưa có quầng sáng nền bán kính ~200 px của 071, chưa có lineup bay theo cú quất máy và cụm And the/REPORTED tách nhịp riêng. Lối ra: ChuMo chỉ có một kiểu ra cho cả khối nên cả hai dòng cắt cứng ở kt, gốc «land» cắt cứng còn «my» mờ 3 khung. Ảnh so đặt trước lưng áo trên nền t-troi thay ngực người; thêm dam 0,6 nên chữ đảo trên nền beige ra xanh xám đậm (~#52607B) thay vì teal trên da gốc. Quét 60 câu ngẫu nhiên: dấu bị đè 0, tràn hộp 0, ném lỗi 0.

## metal-number-lockup
Gọi qua `KimLoai`, tệp `nhom/khoi-dau-b.tsx` · minimal: được · cần: tách người nếu muốn đầu che mép dưới khối như gốc (đưa lớp người vào prop nguoi, component vẽ sau chữ); đặt trên vùng trời/tường sáng, chừa chỗ cho số cao ~420 px và hai dòng trắng; cau đúng 3 dòng «số|dòng trên|dòng dưới» ngăn bằng |, thiếu/sai số dòng hoặc quá dài sẽ ném lỗi nói cách sửa
```tsx
<KimLoai cau="2|mùa hè|qua" hop={{ x: 160, y: 60, rong: 800, cao: 470 }} nguoi={<Img src={nguoi} />} bd={8} kt={62} />
```
Còn lệch bản gốc: Dải kim loại là chuyển sắc CSS thẳng nghiêng 96° (nền #949494, dải sáng #FDFDFD 44-57%, dải phụ #C0C0C0 35-63%), chưa lượn sóng quanh lỗ số và mép dải chưa nhoè ~15 px như gốc. Số dùng PoppinsVN 800 thay Montserrat Black/Poppins 900; hai dòng cũng PoppinsVN 800, cỡ x-height ~108/128 và chân cách 121-~145 px (khoaHang nới theo dấu tiếng Việt), dòng trên ăn vào số ~95 px và đè lên trên, dòng dưới thụt phải 30 px như gốc. Khối mẫu chiếm ~67% bề ngang (gốc 72%) vì chữ «mùa hè/qua» ngắn hơn years/ago; số cao ~430 px (gốc 420). Vào: số từ (-290,+230), chữ từ (+300,+230), r=0,68 trong 15 khung, nhoè theo hướng bay và mờ 0,3→1 trong 2 khung; giữ có co nhẹ 1,5% trong 5 khung cuối; ra cắt cứng 1 khung ở kt. Bóng chữ trắng dùng text-shadow 0 6px 26px rgba(70,80,100,0,28) (gốc lan ~25-30 px).

## floor-glossy-pyramid
Gọi qua `ChuMo`, tệp `nhom/kien-truc-a.tsx` · minimal: được · cần: Bốn góc mảng sàn trống; clip bám máy thật thì bỏ laoSan, đưa bốn góc theo khung.
```tsx
<ChuMo kieu="floor-glossy-pyramid" cau="và thêm nhiều|quà|*tặng kèm*" hop={{ x: 0, y: 0, rong: 1000, cao: 900, can: "giua", dung: "giua" }} dan={laoSan([[225,1000],[855,1000],[1035,1540],[45,1540]])} bd={8} kt={62} />
```
Còn lệch bản gốc: Màu mica, phân vị 10/50/90: gốc (132,139,0)/(182,186,38)/(219,238,59), mình (144,141,0)/(167,169,0)/(226,233,6). Trung vị tối hơn gốc 7% và rực hơn. Đốm phản chiếu nâu đứng yên theo chữ, gốc trôi khi máy đi. Sàn thử là bê tông nên không có bóng phản chiếu như sàn bóng.

## island-face-slide
Gọi qua `VachTruot`, tệp `nhom/kien-truc-a.tsx` · minimal: được · cần: Bốn góc chỗ đặt chữ và đa giác vách để xén.
```tsx
<VachTruot truoc="đang|*mở bán*" sau="cho|*người mua*" doi={24} hop={{ x: 0, y: 0, rong: 1000, cao: 400, dung: "giua" }} dan={[[70,5],[905,200],[905,440],[70,560]]} vach={[[0,0],[925,0],[925,450],[0,600]]} bd={8} kt={62} />
```
Còn lệch bản gốc: Vàng chanh, trung vị: gốc (222,228,40), mình (234,237,28); hai đầu tối gốc (89,97,40), mình (79,80,10). Nền thử là tường xa dần về phải nên chữ nhỏ dần về phải; gốc lớn dần về phải (đổi bốn góc là được). Khe dòng nới thêm 30 px cho dấu tiếng Việt, gốc hai dòng gần chạm. Máy đứng yên, gốc máy trôi.

## giant-3d-landmark
Gọi qua `BienKhoi`, tệp `nhom/kien-truc-a.tsx` · một phần · minimal: được · cần: Hàng chữ LUÔN song song và bám mép đường hoặc mép lan can (anh Long chốt 25/12). Đo hai mép trên khung: chan = chân trước chữ đầu và chữ cuối, đặt giữa hai mép. quay: âm khi đầu phải xa máy, dương khi đầu phải gần máy; độ lớn chỉnh cho độ thu nhỏ của chữ bằng độ thu nhỏ của thành lan can hay mặt đường. goc3 để cố định khi vật đỡ không xoay. matTroi đọc từ bóng có sẵn. gio = 1 (anh chốt: đúng như gốc).
```tsx
Cảnh có đường và chân trời: <BienKhoi chu="Công viên" may={{ f: 2881, chanTroi: 337 }} chan={[[146,620],[826,697]]} bd kt />. Lan can, mái, vỉa hè: <BienKhoi chu="Công viên" chan={[[22,1351],[878,1390]]} goc3={{ quay: -18, cui: 16, lech: -0.25 }} matDat={LAN_CAN} matTroi={{ huong: -130, cao: 48 }} bd kt />
```
Còn lệch bản gốc: Góc từng chữ giải từ khung gốc, khít 71 góc chữ với sai số trung bình 0,6 px; LEE BLVD dựng lại đè khít gốc. Font Oswald nét 370 nên B, D, C, O cong hơn font gốc (góc vuông hơn). Tiêu cự gốc không chốt được từ một khung (1700 đến 3500 px đều khít như nhau); góc xoay từng chữ gần như không đổi. Hướng nắng đọc từ ba bóng lệch nhau -103 đến -151 độ, lấy giữa. Cột đỡ ở bản trước là đọc nhầm thân cây ven đường, đã bỏ. Kim loại dùng màu đo từ gốc, không phản chiếu cảnh. Chưa thử trên cảnh bay thật có bám máy; khung ghép chữ Việt là ảnh tĩnh.

## wall-tracked-number-noun
Gọi qua `ChuMo`, tệp `nhom/kien-truc-a.tsx` · minimal: được · cần: Mặt tường thật của clip: bốn góc bám theo máy từng khung, mọi cạnh ngang của chữ chạy về cùng điểm tụ với mép tường, mép cửa. Đặt trong một mảng tường phẳng, đừng vắt qua cửa sổ hay cột. Tường nằm trên tầm mắt thì chữ dốc xuống, khó đọc: chọn mảng ngang hoặc thấp hơn tầm mắt.
```tsx
<ChuMo kieu="wall-tracked-number-noun" cau="*3*|phòng ngủ" hop={{ x: 0, y: 0, rong: 1000, cao: 440, can: "giua", dung: "duoi" }} dan={theoMay((m) => matDung(m, { x, y, z, quay: 58, rong: 1.55, cao: 0.682 }), may, 90)} bd={8} kt={62} />
```
Còn lệch bản gốc: Tường thử là ảnh mặt đá thật ghép thành mặt nhà dài theo máy tính toán, chưa thử trên clip bám máy thật. Hàng chữ dốc hơn gốc (gốc 8,4 độ). Chữ để độ đục 0,95 và bóng sát 2-3 px để dính tường, gốc đục hẳn, bóng nhoè hơn.

## walk-through-planes
Gọi qua `DiQuaMat`, tệp `nhom/kien-truc-b.tsx` (máy quay và chữ gương: `nhom/kien-truc-b.guong.tsx`) · minimal: được · cần: Máy quay của clip: tiêu cự, góc cúi, quãng đi (đơn vị = độ cao máy). Chữ sàn dùng matSan, chữ đứng dùng matDung với CÙNG một máy thì mới vuông góc; quay = hướng chân nhà. Chữ gương soi nền phía sau, nên nền phải có chỗ sáng chỗ tối hoặc vật đi qua thì mới thấy đổi màu; nền phẳng một màu thì chữ một màu.
```tsx
const may = (k) => ({ ...MAY_112, z: 0.54 * (k - 40) / 30 }); <DiQuaMat treo={{ cau: "Nhà bên hồ|mở cửa", rong: 960, cao: 489, dan: theoMay((m) => matDung(m, { x: -0.655, y: 0.755, z: 1.5, quay: 22, rong: 1.1, cao: 0.56 }), may, 90), moc: [0,3,6,10,13] }} dat={{ cau: "12 Ngõ Xanh|Khu Vườn", rong: 1000, cao: 485, dan: theoMay((m) => matSan(m, { x: -0.5, z: 0.09, quay: 22, rong: 1.36, cao: 0.6596 }), may, 90), moc: [12,15,18,21,24] }} them={{ cau: "mời anh chị vào", rong: 900, cao: 130, dan: THEM, moc: [26,28,30,32] }} bd={8} kt={62} />
```
Còn lệch bản gốc: Một máy quay giải chung cho 28 điểm chữ gốc: lệch trung bình khoảng 10 px, tối đa 26 px, do Inter Tight rộng hơn font gốc. Màu gương = màu chữ - 1,6 lần màu nền, đo bằng mẫu cạnh mép chữ gốc; trên sàn sáng 135 gốc sáng hơn mình khoảng 10 mức. Lúc mờ vào và mờ ra chữ ngả xám hơn gốc. Nền thử ghép từ ảnh clip thật theo máy tính toán, chưa thử trên clip đi bộ thật.

## neon-bubble-sandwich
Gọi qua `NeonBongBong`, tệp `nhom/neon-ruot-a.ong.tsx` · minimal: không · cần: không cần tách người nếu đặt trên tường trên đầu; muốn chữ sau người thì để component giữa nền và lớp người; nền nên sáng như gốc (tường/trần) hoặc nền tối hơn thì đo lại màu; câu tối đa 4 dòng ngăn bằng «|» (dòng đầu neon hồng, dòng kế serif to + chữ nhỏ, dòng giữa nghiêng đậm, dòng cuối chữ nhẹ + _cụm neon xanh_ hoặc từ cuối neon xanh); 1 dòng tự chia
```tsx
<NeonBongBong cau="Ở đâu|Còn căn nào|thế|như _ở đây?_" hop={{ x: 70, y: 50, rong: 940, cao: 520, can: "giua" }} bd={8} kt={62} />
```
Còn lệch bản gốc: Font đúng của gốc, tìm bằng cách khớp điểm ảnh toàn bộ Google Fonts (26/12): neon DynaPuff 500 (tương quan 0,83 và 0,80; font kế 0,56), «Else» Castoro nghiêng (0,994), «can you get» Inter bản Display 600 (0,95), «That» Inter 750 bẻ nghiêng 9 độ (0,90). Gốc bóp ngang 0,91-0,94. DynaPuff và Castoro thiếu dấu Việt nên mình tự thêm (fonts/dynapuff-castoro-vn). Ống 14 px như gốc nhưng không có gờ sáng tối giả khối ở mép ống; nhoè lúc vào xoè đều hai trục thay vì dọc. Câu có dấu nặng hoặc đuôi g, y, p thì dòng dưới tự hạ thêm, khối cao hơn gốc. Đã thử 7 câu Việt.
