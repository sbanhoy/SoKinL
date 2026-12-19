# Animation: kit 7 style của @bylucus (skill con 5 · Animation)

Nguồn: «Animation Styles kit» của Lucus Esson (@bylucus), PDF 13 trang, anh Long gửi 18/12/2026
(Google Drive `12MISCLTh_9B39TRJCpgGubAm_WWs9RdT`). Anh khen «quá đẹp», bảo học và cài đúng môi trường tác giả nói.
Kit gốc viết cho footage drone/bất động sản; ở đây ghi nguyên prompt + cách dùng trong talking-head minimal.

## 1. Môi trường (đã cài 18/12/2026)

Tác giả: Claude Code + Node.js + `npx create-video@latest` (mẫu blank) → clip để trong `public/` → chạy `claude` trong thư mục đó; style 05 cần `@remotion/three`.

Ở xưởng:
- **Đường chính:** `S/remotion/` (Remotion 4.0.544) đã thêm `@remotion/three`, `three`, `@react-three/fiber` (3D), `d3-geo`, `topojson-client`, `world-atlas` (globe/bản đồ), `zod` (schema props). Code kit nằm ở `S/remotion/src/bylucus/`.
- **Bàn thử độc lập đúng như tác giả:** `work/2026-12-18-bylucus-kit/remotion/` (tạo bằng `npx create-video@latest --yes --blank`, Remotion 4.0.550, cùng bộ gói).
- Render: `npx remotion render <id> out.mp4`; xem nhanh: `npx remotion still <id> f.png --frame=N --scale=0.5`.

## 2. Brief chất lượng: dán TRƯỚC mọi style (phần làm nên cái đẹp)

> I'm making a 1080x1920 vertical reel in Remotion, 30fps. Every style must feel premium: real depth or 3D, several layers moving at once, motion that overshoots slightly and settles, small detailed labels, and no frame where nothing moves. Each style should read in under 3 seconds. My clips are in /public. Build one style at a time and render a preview after each.

Ra 6 phép thử đo được (Opus tự chấm trước khi đưa anh):
| # | Luật | Phép thử |
|---|---|---|
| B1 | Chiều sâu thật | Có ≥ 1 trong: 3D thật (three), phối cảnh `perspective`, hoặc ≥ 3 lớp parallax tốc độ khác nhau |
| B2 | Nhiều lớp chuyển động cùng lúc | Ở mọi khung giữa cảnh, ≥ 3 lớp đang đổi giá trị (camera, đối tượng, nhãn, nền) |
| B3 | Vượt nhẹ rồi lắng | Chuyển động vào cảnh dùng `spring` damping 10–14 (có overshoot), không `linear` |
| B4 | Nhãn nhỏ chi tiết | Nhãn có số thứ tự (01, 02…) + tên đậm + dòng mono nhỏ thứ hai + đường dẫn (leader line) tới đúng điểm |
| B5 | Không khung nào đứng yên | Hai khung liền nhau bất kỳ khác nhau (camera trôi chậm, nhịp đập, sao trôi…) |
| B6 | Đọc trong < 3 s | Cảnh 3–4 s; ý chính (số, tên) đọc được ở giây 2 |

Màu chung của kit: nền tối có vignette mềm (hoặc sáng cho map), **một màu nhấn cam** cho tuyến/khung khoá, chữ trắng + mono xám. Ở xưởng, màu nhấn lấy theo theme đã chốt ở D1 (luật L7: nhấn không trùng màu logo), không cứng cam.

## 3. Quy trình tác giả (giữ nguyên)

1. Dựng **một** style, render bản xem thử.
2. Đặt cạnh 3 giây đầu của reel tham chiếu: «Render this style next to the first 3 seconds of [REFERENCE REEL FILE] side by side so I can compare.»
3. Bản mình rẻ hơn thì nói bằng lời thường («tối quá», «chậm quá», «trống quá») và sửa. Chỉ sang style tiếp khi đứng được cạnh mẫu.
4. Cho Claude xem ảnh chụp kiểu mình thích: «một tham chiếu làm được hơn mọi mô tả».

## 4. Bảy style: prompt gốc + khi nào dùng trong talking-head

Thay `[…]` bằng dữ liệu thật (luật «nguồn chân thật»: toạ độ, số, tính năng phải đúng).

**01 · /DRONE-MAP: bản đồ.** Dùng khi lời nhắc một nơi chốn, đường đi, «từ A đến B» trong thành phố.
> Build a bright, stylized 3D map of [TOWN]: light terrain, a dense grid of small white buildings, the coastline and beach, and 3 place labels with numbered tags ([PLACE 1], [PLACE 2], [PLACE 3]). The camera tilts and follows an orange route that draws itself from [START] up to [PROPERTY AREA], with a pulsing dot at the end. Keep it about 3 seconds, then cut to my drone clip [FILE], starting on its brightest frame, with the text '[YOUR LINE]'.

Mẹo: không ghim địa chỉ chính xác của khách; kết tuyến ở khu vực.

**02 · /LISTING-CARD: tách lớp liệt kê.** Dùng khi lời liệt kê 3–4 ý / tính năng / bước.
> Make an exploded view of [PROPERTY NAME]. Use 4 of my clips ([FILE 1-4]) as floating 3D plates stacked in perspective. They pull apart with a spring, then keep a gentle float. Each plate gets a numbered label with a leader line and a small mono second line: 01 [FEATURE], 02 [FEATURE], 03 [FEATURE], 04 [FEATURE]. Title: 'Exploded view · 4 features / [PROPERTY] / [LOCATION]'. Plates come in with a blur-to-sharp focus pull.

Mẹo: chỉ ghi điều có thật.

**03 · /BEFORE-AFTER: trước / sau.** Dùng khi lời so sánh cách cũ ↔ cách mới, đặc biệt với giao diện app (hợp luật «giao diện app thì code lại»).
> Show a plain file list (rows like Final_Edit_v3.mp4) in a browser frame, then wipe it into my client page [SCREEN RECORDING FILE] with a glowing orange edge. Tilt the card in 3D, add BEFORE and AFTER pills, and labels '01 A folder of files' then '02 One private page'. Headline: '[YOUR HEADLINE]'.

Mẹo: cắt đuôi bản quay màn hình (thanh dừng quay lọt vào giây cuối).

**04 · /GLOBE: quả cầu.** Dùng khi lời nhắc khoảng cách, quê ↔ nơi ở, quốc gia, «đi xa». **Đã dựng: `bylucus-globe`** (`S/remotion/src/bylucus/Globe.tsx`, props qua zod).
> Make a dark dotted-land globe that rotates and zooms toward [REGION]. An orange arc lifts and draws from [HOME TOWN, lat/long] to [WHERE YOU ARE, lat/long], with pulsing dots at both ends and numbered labels. Count the distance up in km (calculate it properly), with a small line underneath: '[YOUR LINE]'.

Mẹo: làm cho cá nhân. Km tính bằng great-circle (`geoDistance × 6371,0088`), không gõ tay.

**05 · /TEARDOWN: tháo rời thiết bị 3D.** Dùng khi nói về một vật/thiết bị (máy quay, điện thoại, sản phẩm) rồi chuyển vào cảnh quay.
> Using @remotion/three, build my [DRONE MODEL] as solid 3D parts with real materials (matte white shell, green circuit board, copper motor bands, orange prop tips) on a dark background with a soft vignette. Stack 7 layers top to bottom: [PART 1-7]. They spring apart upward one after another. Add a label column on the right: a number, a bold name, a small mono line, and a leader line to each part. Then, without putting it back together, dive the camera straight into the gimbal lens and open my clip [FILE] out of the lens to full screen. About 4 seconds.

Mẹo: đưa ảnh exploded view mình thích làm tham chiếu.

**06 · /BLUEPRINT: bản vẽ kỹ thuật.** Dùng với cảnh quay thẳng từ trên xuống (mái nhà, hồ bơi, đường, bàn làm việc).
> Turn my top-down drone clip [FILE] into a blueprint. Find the edges in every frame and draw them as white lines on blueprint blue with a faint grid. The drawing spreads out from [FEATURE, like the pool], then the real footage floods in through the lines. Add 3 numbered tags with leader lines ([FEATURE 1-3]) and a title block: 'PLAN VIEW / SHEET A-01 / NOT TO SCALE'. About 3.5 seconds.

Thực thi: dò cạnh từng khung bằng ffmpeg (`edgedetect`) xuất chuỗi PNG rồi đưa vào Remotion làm lớp mặt nạ.

**07 · /DRONE-HUD: khung ngắm tiêm kích.** Dùng khi «nhắm vào» một chủ thể/mục tiêu (người, xe, con số).
> Put a fighter-jet HUD over my drone clip [FILE]: thin mint lines with a soft glow, a heading tape on top, altitude and speed tapes on the sides, a REC timer. A scan line sweeps down and marks a second contact ([like a boat]). Then a box flickers 'ACQUIRING' on [SUBJECT] and snaps tight in orange: 'TGT 01 · LOCKED'. Track them frame by frame with a dotted trail, a direction arrow, a 2x zoom window that follows them, and a slow push-in. About 3.5 seconds.

Mẹo: xuất lưới khung có vẽ khung bám, sửa mọi khung bị trượt (việc cơ khí → DSH chạy, Opus soi lưới).

## 5. Đóng gói (tuỳ chọn) + âm thanh

- Bọc mỗi style trong khung chat điện thoại: lệnh gõ trên bàn phím, gửi, animation chạy trong thẻ chat rồi phóng toàn màn hình khi vẫn đang chạy; kết bằng lưới tất cả style.
- SFX đặt **đúng khung**: tiếng gõ phím, tick khi nhãn đáp, swipe ở cú wipe, impact ở cuối; chọn tiếng bằng tai (khớp luật L6 chống lối mòn). Nhạc vặn nhỏ để SFX vẫn nghe rõ.

## 6. Ghép với luật xưởng

- Các style là **cảnh B-roll / toàn màn hình**, không phải chuyển cảnh: luật «≤ 2 chuyển cảnh hiệu ứng, cấm template 3D» vẫn áp cho chuyển cảnh, không cấm 3D trong cảnh.
- **Anh Long chốt 18/12:** kit này là kit cứng, đóng khung, dùng cho **B-roll / FS**; 17 hiệu ứng dùng cho **A-roll**. Hai loại khác nhau. Luật sàn chống AI của `17 hieu ung B-roll.md` **không áp** lên kit này: giữ nguyên gu bylucus (overshoot, nhiều lớp, nhãn mono, nhấn cam, phát sáng).
- Tỉ lệ A-roll theo công tắc kiểu video vẫn áp.
- Opus dựng style mới (thẩm mỹ); DSH chỉ render, xuất lưới, nhân bản theo props.
- Trạng thái 18/12: môi trường cài xong; đã dựng 04 Globe (render xem thử 105 khung xanh, anh chưa xem). 01, 02, 03, 05, 06, 07 chưa dựng.
