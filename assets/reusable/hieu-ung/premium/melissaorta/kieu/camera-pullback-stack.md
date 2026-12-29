# camera-pullback-stack

Máy lùi liên tục, từng dòng to hơn khung trượt vào từ mép rồi co về chỗ, dòng cũ mất nét và tan.

**Họ:** Chuyển động riêng · **Điểm:** 4/5 · **Đã dựng nhại:** rồi, đo từng khung 29/12/2026 (anh Long duyệt)

## Tiếng

**D Quất máy (Whip Whoosh)** · kêu: máy bắt đầu lùi · vì sao: máy lùi, từng dòng co về. Mốc máy: `D@hien+2:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức (đọc mắt, chưa dựng thử)

Camera 3D lùi khoảng 40%/giây, chậm dần về 0 sau khoảng 2 giây, 4 dòng ở z khác nhau. Dòng sans nghiêng 700 cao 120 rồi 190 px; LAND serif HOA cao 191 px difference, trượt từ trái 680 px trong 8 khung (tuyến tính 4 khung rồi phanh); dòng cuối sans nghiêng 600 đặt sẵn dưới đáy, tự trồi 460 px trong 15 khung. Dòng n-1 blur 0->12 và mờ trong 11 khung, dòng n blur 0->10 px nhưng giữ độ đục. Ra: chữ vỡ 4-5 dải ngang lệch 10-20 px, 4 khung.

## Số đo từng khung (29/12/2026, thay phần đọc mắt ở trên khi hai bên lệch nhau)

Mã: `ma/nhom/kien-truc-b.tsx`, component `MayLui`. Cỡ ghi ở lúc máy nghỉ (tỉ lệ 1), khung rộng 1080, 30 hình/giây.

- **Font:** THIS và Is The là Inter nghiêng 580 (`InterXienVN-580`), cỡ 80 và 129; LAND là STIX Two Text đứng 480, cỡ 198, `difference` trắng thuần; Of Opportunity là Plus Jakarta Sans nghiêng 600 (`JakartaXienVN-600`), cỡ 106.
- **Máy lùi:** cỡ chữ 2,47 lần ở khung 0, 1,85 ở khung 20, 1,38 ở khung 40, 1,08 ở khung 60, nghỉ ở khung 68. Cả chồng dâng 657 px và sang phải 238 px trong lúc đó, nghiêng từ -1 độ sang +0,5 độ rồi về 0. Bảng từng khung nằm trong mã.
- **Dòng cuối gần máy hơn** nên có bảng riêng (2,75 về 1): không trượt vào, máy lùi tới đâu nó lộ ra tới đó.
- **Vào:** dòng đầu trượt từ trái, rõ dần 12 khung; dòng hai vào TỪNG TỪ, từ sau trễ 2,5 tới 3,5 khung; từ khoá trượt 680 px trong 8 khung, đậm ngay.
- **Ra:** dòng nghiêng nhoè và mờ 11 khung; từ khoá nhoè dần tới 10 px từ khung 35 tới 60 nhưng vẫn đậm; dòng cuối tắt 4 khung, từ khoá tắt sau đó 3 khung.
- **Không chép:** gốc chớp tắt dòng cuối ở khung 34, 35, 38, 39 (lỗi dựng của gốc).
- **Tiếng Việt:** dòng trên tự nhấc lên theo mực thật khi từ khoá có dấu chồng (Ấ); khe từ nới 0,1 em để «Của Cơ Hội» không dính; dòng nghiêng không rộng quá 0,88 từ khoá.
- **Nền:** từ khoá đảo màu, nền xám trung tính thì chữ chìm. Chọn nền sáng hẳn hoặc tối hẳn; tránh cho chân chữ đè lên da người (da đảo thành xanh).

## Khi nào dùng

Mở đầu câu dài 5-8 từ, người đứng giữa khung.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): ngay trước đó đã có một cú động mạnh khác.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Dòng HOA có mũ+sắc: lùi giờ hiện 4 khung để dòng trên kịp tan; giãn chữ -0,03 em.

## Số đo từng mốc

**040-camera-pullback-stack** · «THIS / Is The / LAND / Of Opportunity» · video `7689535909376625951` giây 0.2 đến 2.9 · độ tin cao
- Chữ: «THIS» chưa rõ, giống Helvetica nghiêng đậm (oblique) 700, cao chữ hoa 120 px, dài 321 px (+200), #FFFFFF; «Is The» cùng font 700, cao chữ hoa 190 px, dài 569 px (+200), #FFFFFF; «LAND» serif đứng, chưa rõ, giống Times / Baskerville hoa (A đỉnh… 400, cao chữ hoa 191 px, dài 685 px (1,14 s), #4F4A50 trên tường xám, #14293A trên váy kem, #F4F1EC trên…; «Of Opportunity» chưa rõ, giống sans hình học nghiêng (O gần tròn, y đuôi… 600, cao chữ hoa 117 px, dài 917 px (1,60 s), #FFFFFF
- Khoá: Dải dọc giữa thân: khe THIS-Is The khoảng 70 px, Is The-LAND khoảng 20-40 px. Cuối cùng LAND và Of Opportunity áp sát: ở 2,06 s đỉnh O cách chân LAND khoảng 10 px, dòng trắng dài gấp 1,46 lần LAND và thò trái 111 px, phải 115 px.
- Chất liệu: LAND nghịch sáng kiểu Difference (cột đen làm chữ trắng, váy trắng làm chữ xanh đen, tay da thành xanh ngọc). Chữ trắng có bóng xám khoảng dx 4, dy 5, nhoè 6 px, đậm 0,35. Độ sâu trường ảnh: LAND nhoè dần khoảng 6 px (1,6 s) tới 10 px (2,06 s) khi dòng sau thành tiêu điểm.
- Vào: don_vi: dòng · huong: Is The và LAND từ ngoài mép trái; Of Opportunity từ dưới đáy · quang_px: LAND: mép phải chữ D ở ô +233: 43, +267: 78, +300: 118, +333: 158, +367: 188, +400: 210, +433: 219, +467: 225, +500: 229 (nhân 3,65: 680 px). Is The:… · nhoe: 0 đo được trên LAND; THIS và Is The chỉ mờ · mo_tu: THIS 0,4 ở +0, 1 ở +167; Is The 0,1 ở +33, 1 ở +267, chữ trái đậm trước chữ phải; LAND 1 ngay · co_tu: to hơn chỗ nghỉ: Of Opportunity rộng hơn cả khung lúc mới ló · xoay_tu: 0 · dai_ms: LAND 270; Is The khoảng 270; Of Opportunity khoảng 500 · so_khung_30: 8 / 8 / 15 · giat: LAND: bước 35, 40, 40, 30, 22, 9, 6,…
- Giữ: Máy lùi liên tục, chữ co cùng cảnh: THIS 93 -> 79 px ô trong 400 ms (-15%); LAND 225 -> 201 -> 185 -> 173 ở +600/+800/+1000/+1167 (-23% trong 567 ms, khoảng -40%/giây), chậm dần tới 2,3 s.
- Ra: cach: THIS và Is The nhoè và mờ khi dòng sau chiếm chỗ; Of Opportunity vỡ thành dải ngang lệch rồi tan; LAND mờ trong cú máy bay vọt lùi · huong: tại chỗ · quang_px: lệch dải khoảng 10-20 px · dai_ms: THIS khoảng 370 (+400 tới +767); Is The khoảng 330 (+567 tới +900); Of Opportunity 130 (-467 tới -333); LAND khoảng 100-130 (-367 tới -267) · nhoe: khoảng 10-15 px · thu_tu: trên trước, dưới sau; Of Opportunity mất trước LAND
- Không gian: Trước người, treo trong không gian ở các độ sâu khác nhau (Of Opportunity gần máy nhất nên co nhanh nhất). Mặt chữ gần vuông góc, dốc xuống phải khoảng 2 độ.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/040-camera-pullback-stack/`

Luật chung: `../QUY-TAC-CHU.md`.
