# Ảnh động GIF cho thẻ kit ở studio — design (2026-11-02)

## Ý định
Trang chủ studio (`/`, tức `studio-3d-live.html`) đang để ảnh tĩnh `/thumbs/<id>.jpg` cho mỗi kiểu video.
Anh muốn thấy kit "sống": lấy chính video mẫu của kit, cắt một đoạn ngắn thành GIF, thay vào chỗ ảnh tĩnh.
Người xem hiểu ngay kit đó ra video trông thế nào mà không phải bấm vào.

## Mục tiêu
- 13 kit có video mẫu thật trong máy đều có GIF động ở thẻ lưới và dòng danh sách.
- Trang vẫn nhẹ: ảnh tĩnh hiện trước, GIF chỉ tải khi cần.
- Desktop: rê chuột vào thẻ mới phát. Mobile/tablet (không hover): phát tự động.

## Ngoài phạm vi
- `review` không có video mẫu → giữ ảnh tĩnh.
- `english-learning`, `profile-intro` chưa có ảnh bìa → giữ nguyên trạng thái "Chưa có video mẫu".
- Không đổi bố cục thẻ, không đổi ảnh trong popup hướng dẫn (`.ap-shot` là khung điện thoại dọc, ảnh tĩnh hợp hơn).
- Không nhúng player video, không thêm thư viện.

## Ràng buộc
- GIF phải khớp khung thẻ 16:9 hiện tại, giữ cách cắt dọc `object-position: 50% 26%`.
- Mỗi GIF ≤ 850 KB; tổng 13 cái ≤ 11 MB.
- Không có `gifsicle` trên máy, chỉ `ffmpeg` → palettegen/paletteuse 1 lượt.
- Server phải trả `image/gif` (MIME hiện chưa có `.gif`).

## Cách làm đã cân nhắc
| Cách | Đánh đổi | Kết luận |
|---|---|---|
| A. GIF 16:9 480×270, 4s, 12fps, palette 128 màu; hover phát ở desktop, mobile tự phát | Nhẹ nhất trong các kiểu GIF, đúng khung thẻ, không cần đổi CSS | **Chọn** |
| B. GIF giữ nguyên 9:16 480×853 | Nét hơn nhưng nặng gấp ~3 lần, CSS phải cắt, 13 cái ~25 MB | Loại |
| C. MP4/WebM lặng tự phát thay GIF | Nhẹ hơn 10 lần nhưng Safari iOS chặn autoplay và anh yêu cầu GIF | Loại |

## Phần đã chốt
- Phạm vi: 13 kit (farm, tech, comic, option-compare, explainer, product-promo, big-canvas,
  life-problem, property, kinetic-type, saas-demo, app-teardown, footage-bum).
- Hành vi: `matchMedia("(hover:hover) and (pointer:fine)")` → rê chuột/focus mới đổi `src` sang GIF,
  rời chuột trả về JPG; không hover → gán GIF ngay, `loading="lazy"`, `decoding="async"`.

## Việc của người thi công
- `tools/kit-gifs/build.sh`: bảng map kit → video + cửa sổ 4s, xuất `web/thumbs/<id>.gif`,
  tự hạ chất lượng nếu vượt 850 KB (480/12 → 420/10 → 360/8).
- QC: cắt frame giữa mỗi cửa sổ, ghép contact sheet, soi bằng model vision để chắc không phải khung trống.
- `app/server.mjs`: thêm `".gif": "image/gif"` vào `MIME`.
- `web/studio-3d-live.js`: `vcardMedia()` + `renderListRow()` dùng `<img data-gif data-still>`;
  thêm hàm gắn hành vi hover/autoplay; `KIT_PHOTO` thu hẹp thành `KIT_GIF` + `KIT_PHOTO`.
- Không sửa `.ap-shot`.

## Trạng thái
LIVE 2026-11-02 23:45 (giờ máy).
- Public: https://studio.kimminso.com trả `studio-3d-live.js?v=09eedc18`, `/thumbs/*.gif` là `image/gif`.
- Kiểm trên bản public: desktop rê chuột `farm.jpg → farm.gif → farm.jpg`; giả lập cảm ứng `hover:none` thì `src` là `.gif` ngay.
- Trang 1 trên mobile tải 8 GIF ≈ 3,6 MB (lazy). Muốn nhẹ hơn: đổi sang hover-play MP4 lặng.

## Sửa 2026-11-03 (lệnh anh Long): GIF đúng khung 9:16, khung thẻ theo 9:16, trang hướng dẫn chạy GIF
- GIF cắt bỏ phần crop 16:9: giữ nguyên khung dọc 9:16 của video gốc, rộng 400 px (một số cảnh nhiều chuyển động
  tự hạ xuống 320–300 px để nằm dưới trần dung lượng riêng: farm 1,1 MB, footage-bum 1,4 MB, property 1,5 MB).
  Tổng 13 file ≈ 11 MB.
- `.vcard-media`, `.krow-media`, `.vsoon-media` đổi sang `aspect-ratio:9/16`, `object-position:50% 50%`.
- Lưới 5 cột, 5 thẻ/trang (trước 4 cột, 8 thẻ): giữ ô nhập ý tưởng trong màn 900 px (`#say` ở y≈865).
  4 cột cho ảnh to hơn (294×523) nhưng đẩy ô nhập xuống y≈1644 — đã cân nhắc và chọn 5 cột.
- Trang hướng dẫn từng kit: `.ap-shot` (320×569, đúng 9:16) giờ nạp luôn `/thumbs/<id>.gif`.
