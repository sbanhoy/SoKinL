# PHIEU-GEM-20: sinh hình cho 3 nhóm cảnh thiếu mẫu (bieu-do, duong-minh-hoa, minh-hoa-ben)

- Giao: chỉ huy, 10/12/2026. Anh Long: giao Gem sinh hình cho 3 nhóm thiếu mẫu. Prompt và phép thử do Opus viết (phần gu); **Gem chỉ chạy prompt, không tự sửa gu, không thêm thắt ý tưởng**.
- Bậc **R0-R1**. Mốc cha `M2412-4X4`.
- write_scope: `work/2026-12-10-gem/hinh-nhom-thieu/`, `tmp/gem-20/` (script đo tạm), `work/2026-12-10-gem/BAO-CAO-GEM-20.md`, `.agents/inbox/claude/TU-GEM-2026-12-10-20.md`. Không ghi chỗ khác.
- **Cấm:** gọi `gflow`, Flow, Veo hay tiêu credit Flow; đụng `work/2026-12-01-minimal-nang-cao/` (sổ, vong/, vong2/, huong-dan/); sửa script, skill; commit; đăng/gửi ảnh ra ngoài. Không đọc khoá, `.env`, `skills/minimal-talking-head/`.
- **Ảnh sinh ra chỉ là vật liệu dựng thử. KHÔNG nhập vào sổ mẫu thật** (`so-phu.json`), không dùng làm mẫu để đếm luật phong cách.
- Số phiếu: dùng 20 vì `PHIEU-GEM-19` đã là việc nghe 3 bản MTH.

## Công cụ
Sinh ảnh bằng model ảnh của Gemini trong phiên Gem (không qua Flow). Mỗi prompt sinh 1 ảnh. Trượt phép thử → **sinh lại tối đa 2 lần với đúng prompt đó** (tổng ≤ 3 lần/ảnh). Vẫn trượt → giữ ảnh tốt nhất, ghi `truot` và phép thử nào trượt. Không tự viết lại prompt.

## Đầu ra
- `work/2026-12-10-gem/hinh-nhom-thieu/<nhom>/NN.png` (`<nhom>` = `bieu-do`, `duong-minh-hoa`, `minh-hoa-ben`; `NN` = số prompt 01-05). Ảnh trượt cũng lưu, đặt tên `NN.truot.png`.
- `work/2026-12-10-gem/hinh-nhom-thieu/lo-hinh.jpg`: lưới tổng 15 ảnh (3 hàng × 5), dưới mỗi ô ghi `nhom/NN` + `DAT`/`TRUOT`.
- Báo cáo `BAO-CAO-GEM-20.md`: bảng `| nhom/NN | lần sinh | T1 | T2 | T3 | T4 | T5 | kết quả |`, mỗi ô ghi số đo thật; 1 dòng ở `TU-GEM-2026-12-10-20.md`.

## Phép thử chung (đo máy, script Python/PIL trong `tmp/gem-20/`, áp cho mọi ảnh)
- **T1 khổ:** tỉ lệ rộng/cao = 0,5625 ± 0,01; cạnh ngắn ≥ 1024 px.
- **T2 chữ:** đọc ảnh phóng 2× vùng chữ; chữ trên ảnh **trùng từng ký tự** với danh sách "Chữ" của prompt (hoa/thường, dấu chấm). Không có chữ nào khác (kể cả chữ rác, chữ ký, watermark).
- **T3 màu nền:** trung vị điểm ảnh vùng nền (bỏ hình và chữ) lệch ≤ 25 mỗi kênh RGB so với mã nền của prompt.
- **T4 nét:** đo bề dày nét chính tại 3 điểm (cắt ngang nét, đếm px) ÷ chiều rộng ảnh. Nét mảnh: ≤ 0,4 %. Nét dày: ≥ 2 %. Mỗi prompt ghi nét nào.
- **T5 vùng trống:** vùng ghi trong prompt (để đè phụ đề sau) có độ lệch chuẩn độ sáng ≤ 6 (thang 0-255) và không có nét/chữ.
- Thêm (mắt, ghi có/không): không logo, không thương hiệu, không mặt người thật nhận ra được; không đổ bóng mềm 3D, không gradient nhiều màu.

Bảng màu (LUAT-PHONG-CACH): xanh `#136BFA` / xanh đậm `#0730E5`, trắng giấy `#FBF9FC`, đen `#0A0A0A`. Một màu nhấn duy nhất là xanh.

## Nhóm 1: bieu-do (biểu đồ số liệu, giữ lâu 4-7 s trong video)
Tham chiếu Opus soi: ma trận 2×2 ô xanh đặc giữa nền trắng giấy, nhãn trục serif đen; vòng tròn chia 4 sắc xanh có vân giấy, vòng quỹ đạo nét mảnh có chấm xanh. Nhãn số liệu nhỏ, gọn, một màu xanh nhiều sắc độ.

**01** (nền `#FBF9FC`, nét mảnh, vùng trống: 0-18 % và 78-100 % chiều cao)
```
Vertical 9:16 minimalist editorial chart, 1080x1920. Flat warm paper-white background #FBF9FC with very subtle paper grain. In the exact center, a square 2x2 matrix about 40% of the frame width, four solid royal-blue cells (#136BFA) separated by thin white gaps. Above the matrix, the axis label "Effort" in a classic black serif font; to the left of the matrix, the axis label "Meaning" in the same black serif font, rotated horizontally (not vertical). Inside each cell, tiny white uppercase sans-serif text: top-left "LOW", top-right "HIGH", bottom-left "LOW", bottom-right "HIGH". No other text. No gradients, no shadows, no 3D, no icons, no logos, no people. Top 18% and bottom 22% of the frame completely empty background.
```
Chữ: `Effort`, `Meaning`, `LOW`, `HIGH`, `LOW`, `HIGH`.

**02** (nền `#FBF9FC`, nét mảnh, vùng trống: 0-20 % và 75-100 %)
```
Vertical 9:16 minimalist infographic, 1080x1920, flat paper-white background #FBF9FC with subtle paper grain. Centered: a circle about 45% of frame width divided into four equal quarter segments in four shades of blue (light #7C9BFA top-left, #4A7BF7 top-right, #0B3BF5 bottom-left, #0730E5 bottom-right), each segment with faint paper texture. Inside each segment a short white thin sans-serif label: "Learn", "Build", "Teach", "Rest" (clockwise from top-left). Around the circle, a thin dark-blue orbit ring (1-2 px) with four small solid blue dots placed on the ring. No other text, no shadows, no gradients across segments, no logos, no people. Top 20% and bottom 25% empty background.
```
Chữ: `Learn`, `Build`, `Teach`, `Rest`.

**03** (nền `#136BFA`, nét mảnh, vùng trống: 0-20 % và 80-100 %)
```
Vertical 9:16 minimalist line chart, 1080x1920. Flat saturated royal-blue background #136BFA with subtle paper grain. A thin white L-shaped axis (1-2 px lines) occupying the middle 60% of the frame. Faint thin horizontal white grid lines at 20% opacity. A single smooth white curve shaped like a gentle U: starts high on the left, dips in the middle, rises on the right; a small solid white ball sits at the right end of the curve. Axis labels in small white uppercase sans-serif: "AGE" under the horizontal axis, "HAPPINESS" beside the vertical axis (horizontal text). No numbers, no other text, no shadows, no logos, no people. Top 20% and bottom 20% empty.
```
Chữ: `AGE`, `HAPPINESS`.

**04** (nền `#0A0A0A`, nét mảnh, vùng trống: 0-18 % và 80-100 %)
```
Vertical 9:16 minimalist scatter chart, 1080x1920. Flat near-black background #0A0A0A with fine film grain. Thin white axis lines (1-2 px) forming an L in the middle 60% of the frame. About twelve small solid blue dots (#136BFA) rising from lower-left to upper-right, then flattening out near the top right (diminishing returns). Small white uppercase sans-serif axis labels: "INCOME" under the horizontal axis, "JOY" beside the vertical axis. No other text, no numbers, no glow, no gradients, no logos, no people. Top 18% and bottom 20% empty.
```
Chữ: `INCOME`, `JOY`.

**05** (nền `#FBF9FC`, nét mảnh, vùng trống: 0-20 % và 78-100 %)
```
Vertical 9:16 minimalist bar scale, 1080x1920, paper-white background #FBF9FC with subtle grain. In the center, five vertical bars of increasing height from left to right, each a solid blue, from very light #DCE6FE to deep #0730E5 (five-step blue scale), thin white gaps between bars. A thin dark baseline under the bars. Above the tallest bar, the word "Habits" in a black classic serif font; under the baseline, small black sans-serif "week 1" at the left end and "week 5" at the right end. No other text, no shadows, no 3D, no logos, no people. Top 20% and bottom 22% empty.
```
Chữ: `Habits`, `week 1`, `week 5`.

## Nhóm 2: duong-minh-hoa (đường kẻ dẫn tới hình minh hoạ)
Tham chiếu Opus soi: nền trắng ngả xanh có quầng xanh mềm, chấm tâm tím than toả tia nét mảnh có chấm xanh ở đầu tia, chữ sans thường trên cùng + từ khoá sans đậm trắng trong ô xanh. Mẫu chữ viết tay trên nền kem (video đã gỡ khỏi sổ) là **ví dụ cấm**, không bắt chước. Minh hoạ = khối bitmap 2 tông mép hạt hoặc nét vẽ mảnh, không ảnh chụp.

**01** (nền `#F2F6FD` có quầng xanh mềm, nét mảnh, vùng trống: 75-100 %)
```
Vertical 9:16 minimalist network illustration, 1080x1920. Very light blue-white background #F2F6FD with a soft pale-blue radial glow in the center (soft gradient glow allowed, single hue only). In the middle, one dark navy dot (#2E2F6B) with eight thin straight blue lines (1-2 px) radiating outward like a star, each line ending in a small solid light-blue dot. At about 20% from the top, the text "Connect your" in thin dark-navy sans-serif, and directly below it the word "ideas." in bold white sans-serif inside a solid blue rectangle (#1E88E5). No other text, no shadows, no 3D, no logos, no people. Bottom 25% empty.
```
Chữ: `Connect your`, `ideas.`

**02** (nền `#FBF9FC`, nét dày, vùng trống: 0-15 %)
```
Vertical 9:16 minimalist illustration, 1080x1920, paper-white background #FBF9FC with subtle paper grain. A thick solid royal-blue line (#136BFA, about 3% of frame width, flat round caps) starts at the lower-left corner and curves in one large smooth arc up to the upper-right area, ending at a small lighthouse illustration rendered as a two-tone black-and-white bitmap with grainy, rough edges (no outlines, no color). Two small white dots with thin blue outline mark points along the line. Near the end of the line, the word "Direction" in large black bold serif, with small black sans-serif "find your" just above its left edge. No other text, no shadows, no logos, no people. Top 15% empty.
```
Chữ: `find your`, `Direction`.

**03** (nền `#136BFA`, nét mảnh, vùng trống: 0-18 % và 82-100 %)
```
Vertical 9:16 minimalist timeline illustration, 1080x1920. Flat royal-blue background #136BFA with subtle paper grain. A thin white horizontal line (1-2 px) across the middle of the frame with three small white tick marks. Above the middle tick, a small antique pocket watch illustrated as a white two-tone grainy bitmap (no photo realism, no color), about 25% of the frame width, connected to the tick by a thin white vertical line. Under the ticks, small white sans-serif labels "1900", "1950", "2000". At about 25% from the top, the word "Time" in large white serif italic. No other text, no shadows, no logos, no people. Top 18% and bottom 18% empty.
```
Chữ: `Time`, `1900`, `1950`, `2000`.

**04** (nền `#0A0A0A`, nét dày, vùng trống: 0-15 %)
```
Vertical 9:16 minimalist illustration, 1080x1920, near-black background #0A0A0A with fine grain. A thick royal-blue zigzag line (#136BFA, about 2.5% of frame width) climbs from the bottom-left corner upward in four sharp zigzags and ends at the base of a mountain peak illustrated as a white two-tone grainy bitmap silhouette, centered in the upper half. A small white dot sits at the very end of the line. Beside the peak, the word "Climb" in large white bold serif, with small white sans-serif "keep" just above it. No other text, no gradients, no logos, no people. Top 15% empty.
```
Chữ: `keep`, `Climb`.

**05** (nền `#FBF9FC`, nét mảnh, vùng trống: 0-18 % và 80-100 %)
```
Vertical 9:16 minimalist illustration, 1080x1920, paper-white background #FBF9FC with subtle grain. A thin dashed blue line (#136BFA, 1-2 px) winds in a gentle S-curve from a tiny seed drawing at lower-left to a small tree drawing at upper-right; both seed and tree drawn as fine single-weight blue line art (technical-drawing style, no fill). Three small white dots with thin blue outline sit on the path. In the middle-left empty area, the words "Small steps" in black serif, the word "grow" larger in blue serif italic below it. No other text, no shadows, no logos, no people. Top 18% and bottom 20% empty.
```
Chữ: `Small steps`, `grow`.

## Nhóm 3: minh-hoa-ben (minh hoạ chiếm một bên, chữ bên kia)
Định nghĩa (hướng dẫn DSH 3.2 §1): tâm hình lệch hẳn sang trái/phải, chừa ≥ 1/3 khung bên kia cho chữ. Kiểu nét theo luật minh hoạ Brooks: nét mảnh 1-2 px kiểu bản vẽ kỹ thuật hoặc khối bitmap 2 tông mép hạt; từ khoá serif đậm lớn kèm cụm nhỏ. **T6 riêng nhóm này:** tâm khối hình (tâm vùng không phải nền, bỏ chữ) cách mép gần nhất ≤ 30 % chiều rộng; nửa bên kia ≥ 1/3 khung không có hình.

**01** (nền `#136BFA`, nét dày khối, vùng trống: 0-15 % và 82-100 %)
```
Vertical 9:16 minimalist editorial graphic, 1080x1920. Flat royal-blue background #136BFA with subtle paper grain. A large white half circle cut off by the left edge of the frame, its flat side flush with the left edge, occupying the left 40% of the frame at mid-height, with rough grainy edges. On the right side, vertically centered: small white sans-serif "the" above a very large white bold serif word "Half", and small white sans-serif "of the story" below. No other text, no shadows, no logos, no people. Top 15% and bottom 18% empty.
```
Chữ: `the`, `Half`, `of the story`.

**02** (nền `#FBF9FC`, khối bitmap, vùng trống: 0-15 % và 85-100 %)
```
Vertical 9:16 minimalist editorial graphic, 1080x1920, paper-white background #FBF9FC with subtle paper grain. On the right 45% of the frame, a generic anonymous person silhouette seen from behind (head and shoulders, no face visible), rendered as a two-tone threshold bitmap in royal blue #0730E5 with coarse grainy edges, partly cut off by the right edge. On the left side, vertically centered: small black sans-serif "who you" above a large black bold serif word "Become". No other text, no shadows, no logos, no real or recognizable face. Top 15% and bottom 15% empty.
```
Chữ: `who you`, `Become`.

**03** (nền `#0A0A0A`, nét mảnh, vùng trống: 0-15 % và 85-100 %)
```
Vertical 9:16 minimalist technical drawing, 1080x1920, near-black background #0A0A0A with fine grain. On the left 45% of the frame, a side-view human brain drawn in thin white single-weight line art (1-2 px, technical blueprint style, no fill), with two thin dashed white dimension lines next to it. On the right side, vertically centered: small white sans-serif "rewire your" above a large white bold serif word "Habits". No other text, no color other than white and one small blue (#136BFA) dot inside the brain, no shadows, no logos, no people. Top 15% and bottom 15% empty.
```
Chữ: `rewire your`, `Habits`.

**04** (nền `#FBF9FC`, nét mảnh, vùng trống: 0-15 % và 85-100 %)
```
Vertical 9:16 minimalist editorial graphic, 1080x1920, paper-white background #FBF9FC with subtle grain. A large spiral drawn in a single thin royal-blue line (#136BFA, 1-2 px) whose center sits near the right edge of the frame, partly cut off by the right edge, occupying the right 45% of the frame. On the left side, vertically centered: small black sans-serif "one step" above a large blue serif italic word "deeper". No other text, no shadows, no logos, no people. Top 15% and bottom 15% empty.
```
Chữ: `one step`, `deeper`.

**05** (nền `#0730E5`, nét mảnh, vùng trống: 0-15 % và 85-100 %)
```
Vertical 9:16 minimalist editorial graphic, 1080x1920. Flat deep-blue background #0730E5 with subtle paper grain. On the left 40% of the frame, a large compass rose drawn in thin white line art (1-2 px, no fill, technical drawing style), partly cut off by the left edge. On the right side, vertically centered: small white sans-serif "choose a" above a large white bold serif word "North". No other text, no shadows, no logos, no people. Top 15% and bottom 15% empty.
```
Chữ: `choose a`, `North`.

## Điều kiện dừng
- Xong 15 ảnh (đạt hoặc ghi trượt) + `lo-hinh.jpg` + báo cáo → dừng, không sinh thêm.
- Model ảnh từ chối/lỗi 2 lần liên tiếp ở cùng prompt → ghi `fail2`, làm prompt tiếp.
- Báo cáo nói đúng số đo; không ghi `DAT` cho ảnh chưa đo đủ T1-T5 (nhóm 3 thêm T6).
