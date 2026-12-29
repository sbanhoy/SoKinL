# fixed-line-swap-letter-wave

Dòng trên đứng yên, dòng dưới đổi lựa chọn bằng sóng ký tự dâng lên.

**Họ:** Chuyển động riêng · **Điểm:** 5/5 · **Đã dựng nhại:** chưa, số đo đọc bằng mắt

## Tiếng

**O Tích đếm (UI Tick)** · kêu: mỗi lần đổi lựa chọn · vì sao: đổi chữ tại chỗ. Mốc máy: `O@dot2+5:1 O@dot3+5:1`. Anh Long duyệt 28/12/2026; cách ghép: `../tieng/README.md`.

## Công thức (đọc mắt, chưa dựng thử)

Dòng 1 grotesk nghiêng 12 độ, 700, trắng #EDEDEF, cao hoa 93 px. Dòng 2 serif nghiêng vàng #FBF52A, cao hoa 86 px, chân cách chân 72 px, đè lên dòng 1 khoảng 16 px. Ký tự translateY 54 px về 0, opacity 0 lên 1 trong 16-18 khung ease-out-expo, trễ 1 khung mỗi ký tự. Dòng cũ bay -50 px, mờ 0.8/0.5/0.2/0.07, nhoè dọc 10-15 px, bắt đầu sau dòng mới 1-2 khung. Khoá màn hình.

## Chuyển động đo lại 29/12/2026 (thắng các số cũ ở mục Công thức và Số đo)

Đo từng khung trên video gốc (gốc 30 hình/giây), đã đưa vào `DoiDong`, cỡ chữ vàng 140 px. Đo lại bản nhái cùng thước: đường bay lệch trung bình 0,26 px, độ rõ lệch trung bình 4%.
- Đường lên: từ trắng và ký tự vàng đi chung một bảng `SONG_Y`: 51, 41, 34, 29, 24, 20, 17... px, về 0 sau 19 khung. Độ rõ `SONG_RO`: 19%, 37%, 50%, 58%, 64%... (bản cũ 14%, 21%, 27%, chậm hơn hẳn).
- Sóng: mỗi ký tự trễ 0,7 khung, dấu cách cũng tính (bản cũ 1 khung). Từ trắng cách nhau 3 khung. Dòng vàng đầu vào sau dòng trắng 10 khung.
- Ra: dòng cũ nhấc 1, 2, 4 px trong ba khung đầu rồi mới vọt 8, 15, 24, 38, 55 px, mờ dần theo; bắt đầu trước dòng mới 2-3,5 khung (dùng 2,7). Bóng chữ giữ đến hết.
- Giữ: đứng yên trên màn hình.
- **Câu chốt** (gốc «All without / Disrupting» rồi «The main / Home», giây 18,85 đến 20,85): khai `chot` cho `DoiDong`, ví dụ `chot={[{ tren: "Mà không", duoi: "đi qua", moc: 81, dao: true }, { tren: "Căn nhà", duoi: "chính", moc: 106, roi: true }]}`.
  - Cụm một: trồi lên như trên; dòng dưới **đảo màu theo nền** (`dao`, nhân sáng 1,6), vào sau dòng trên 3 khung. Nên nằm trên nền có mảng be, gỗ hoặc tối; nền trắng thì chữ ra đen.
  - Cụm hai rơi từ trên xuống (`roi`, lật chiều cùng bảng), đẩy cụm một tụt xuống 3, 8, 16, 29, 50, 70 px và mờ; dòng dưới vàng.
  - Hết: cụm cuối đứng yên mờ dần 11 khung kể từ `kt`.
  - Dòng dưới câu chốt chọn chữ ít dấu trên đầu, vì dấu đè lên chữ trắng thì thành đen.

## Khi nào dùng

Liệt kê 3 khả năng, đổi công năng phòng, trước và sau.

**Cân nhắc lại khi** (gợi ý của người chép, không phải luật): ngay trước đó đã có một cú động mạnh khác.

## Việt hoá

Gợi ý đọc mắt; bước dòng và giãn chữ theo mục 11 của `../QUY-TAC-CHU.md`.

Tách theo grapheme. Khoảng dòng 0.7. Serif nghiêng phải đủ dấu.

## Số đo từng mốc

**032-fixed-line-swap-second-line** · «Potential for / A studio / A guest suite / or a rental» · video `7657911068160740638` giây 16.1 đến 18.9 · độ tin cao
- Chữ: «Potential for» chưa rõ, grotesk nghiêng a hai tầng, giống Helvetica Neue /… 700 nghiêng ~12 độ, cao chữ hoa ~93, cao chữ x ~70, #EDEDEF; «A studio / A guest suite / or a rental» chưa rõ, serif nghiêng, g hai tầng, giống Source Serif 4… 400-500, cao chữ hoa ~86, cao chữ x ~60, #FBF52A
- Khoá: Chân hai dòng cách 72 px trên cỡ ~125-130 px: khoảng dòng ~0.56. Dòng vàng đè lên dòng trắng ~16 px (đỉnh A, d, chấm i, l chọc vào chân chữ trắng). Canh giữa: trắng rộng ~635, vàng 375 / 555 / 455.
- Chất liệu: Bóng mềm tối dy ~4, nhoè ~14, đậm ~0.35 cho cả hai dòng. Không viền.
- Vào: don_vi: dòng trên: từ; dòng dưới: ký tự · huong: lên · quang_px: ~54 mỗi dòng · nhoe: dọc rất nhẹ (<6 px) ở 2 khung đầu · mo_tu: 0 · co_tu: 1 · xoay_tu: · dai_ms: mỗi ký tự ~500-600; cả dòng ~800 · so_khung_30: 16-18 mỗi ký tự · giat: nhanh rồi chậm dần, đuôi rất dài. Chân Potential theo khung (px): -9, -9, -3, -5, -7, -3, -3, -2, -2, -2 rồi ~-1. Mờ ~0.2 khung đầu, ~0.6 sau 5… · le_ms: ký tự cách nhau ~33 (1 khung): A +367, s +400, t +433, u +467, d +500, i-o +533; Potential +33, for +133 · khac: vì trễ theo ký tự nên giữa chừng cả từ xếp thành dốc: chữ cuối thấp hơn chữ đầu ~31 px và mờ hơn, trông như sóng dâng
- Giữ: Đứng yên theo màn hình ở y ~1130-1270 suốt cảnh gara biến thành căn hộ. Dòng trên không đổi ~2.7 giây.
- Ra: cach: dòng dưới cũ bay lên và mờ, chui sau dòng trên · huong: lên · quang_px: ~50 · dai_ms: ~150 · nhoe: dọc ~10-15 px · thu_tu: dòng mới bắt đầu trước dòng cũ 1 khung (mới +1067, cũ bắt đầu mờ +1133); mờ cũ 0.8, 0.5, 0.2, 0.07
- Không gian: Phẳng, lớp trên cùng, không có người.

Ảnh gốc cắt dày: `work/2026-12-24-chu-melissaorta/day/032-fixed-line-swap-second-line/`

Luật chung: `../QUY-TAC-CHU.md`.
