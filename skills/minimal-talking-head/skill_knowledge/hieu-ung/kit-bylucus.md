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

## 4. Bảy style → mỗi style 1 file `b-roll/<tên>.md` (tách 18/12/2026, nguyên văn)

`drone-map` (01) · `listing-card` (02) · `before-after` (03) · `globe` (04, đã dựng `bylucus-globe`) · `teardown` (05) · `blueprint` (06) · `drone-hud` (07). Bản đủ trước tách: `_lich-su/animation-bylucus-7-style.truoc-tach-1812.md`.

## 5. Đóng gói (tuỳ chọn) + âm thanh

- Bọc mỗi style trong khung chat điện thoại: lệnh gõ trên bàn phím, gửi, animation chạy trong thẻ chat rồi phóng toàn màn hình khi vẫn đang chạy; kết bằng lưới tất cả style.
- SFX đặt **đúng khung**: tiếng gõ phím, tick khi nhãn đáp, swipe ở cú wipe, impact ở cuối; chọn tiếng bằng tai (khớp luật L6 chống lối mòn). Nhạc vặn nhỏ để SFX vẫn nghe rõ.

## 6. Ghép với luật xưởng

- Các style là **cảnh B-roll / toàn màn hình**, không phải chuyển cảnh: luật «≤ 2 chuyển cảnh hiệu ứng, cấm template 3D» vẫn áp cho chuyển cảnh, không cấm 3D trong cảnh.
- **Anh Long chốt 18/12:** kit này là kit cứng, đóng khung, dùng cho **B-roll / FS**; 17 hiệu ứng dùng cho **A-roll**. Hai loại khác nhau. Luật sàn chống AI của `17 hieu ung B-roll.md` **không áp** lên kit này: giữ nguyên gu bylucus (overshoot, nhiều lớp, nhãn mono, nhấn cam, phát sáng).
- Tỉ lệ A-roll theo công tắc kiểu video vẫn áp.
- Opus dựng style mới (thẩm mỹ); DSH chỉ render, xuất lưới, nhân bản theo props.
- **Trạng thái 30/12/2026: đủ 7/7 style có mã trong minimal** (bảng mục 7). Hình của 01, 03, 05, 06, 07 lấy từ bản chốt đợt premium50 ngày 22/12 (`work/2026-12-18-bylucus-kit/remotion/src/premium50/`), nối vào đây chỉ tách nội dung thành prop, không đổi thiết kế.

## 7. Gọi style trong minimal

| Style | Composition | Component (`S/remotion/src/bylucus/`) | Khung | Prop phải thay |
|---|---|---|---|---|
| 01 | `bylucus-drone-map` | `KitBylucus` → `DroneMapCanh` | 135 | `nhan`, `tieuDe`, `diem` (3 điểm, toạ độ thật; số km máy tự tính, là đường chim bay), `toaCao` chỉ bật khi điểm cuối có toà cao thật |
| 02 | xem `ListingCard.tsx` | `ListingCard` | | theo `b-roll/listing-card.md` |
| 03 | `bylucus-before-after` | `BeforeAfterCanh` | 150 | `aroll` (bắt buộc), `cauDan`, `chot`, `truoc.dong` (1–8 dòng), `sau` |
| 04 | `bylucus-globe` | `Globe` | 105 | theo `b-roll/globe.md` |
| 05 | `bylucus-teardown` | `TeardownCanh` | 135 | `tieuDe`, `phuDe`, `lop` (đúng 7). Hình vẽ là **điện thoại**; vật khác phải vẽ lại `NoiDung` |
| 06 | `bylucus-blueprint` | `BlueprintCanh` | 120 | `clip` (cảnh thật, ghi `SOURCES.md`), `khoiTen`, `goc`, `nhanCanh` (toạ độ đo trên chính clip) |
| 07 | `bylucus-drone-hud` | `DroneHudCanh` | 120 | `aroll` (bắt buộc), `mat` (hộp mặt đo trên chính A-roll), `vat` (tuỳ chọn) |

- Prop chung: `aroll` (đường dẫn trong public của job), `tu` (khung bắt đầu của A-roll), `mauNhan` (`#RRGGBB`, lấy từ D1). Bỏ `aroll` ở 01, 05, 06 thì cảnh đứng tới hết, không mở sang người nói.
- `mauNhan` đổi bảng màu dùng chung nên **một video chỉ dùng một giá trị**.
- Nội dung mặc định (`*_MAU`) là nội dung mẫu: phải thay bằng lời và số trong video, không để lọt lên bản dựng.
- Font Helvetica Neue chỉ có trên Mac; trên VPS rơi về Inter. Dựng trọn một video trên cùng một máy.
- Soi nhanh: `JOB_DIR=<job> bash -c '. render/job_env.sh; cd $R; node khung.mjs bylucus-drone-map 20,60,95 props.json'`.
