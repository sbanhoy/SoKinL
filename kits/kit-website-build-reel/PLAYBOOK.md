# PLAYBOOK — website-build-reel (Trang web tự dựng lên)

Slot #41 · 16:9 1920×1080 · 15–25 giây · không voice, chỉ nhạc + tiếng click · CTA bấm đúng drop.
Research G1: `sokinl-ai/docs/research/KIT-website-build-reel.md`. Luật 1 video = 1 kit, không trộn kit.

## 1. Khi nào dùng / khi nào không

**Dùng khi:**
- Có **một URL website** đang chạy và muốn video giới thiệu ngắn để đăng YouTube, landing page, LinkedIn.
- Muốn khoe bố cục/ý tưởng trang: từng khối hiện khung xương, con trỏ bấm lắp vào chỗ.
- Có thể lấy font, màu, ảnh, chữ từ chính website.

**Không dùng — sang kit khác:**
- Cần quay màn hình thật, thao tác chuột thật → `saas-demo`.
- Cần showreel hồ sơ cá nhân/doanh nghiệp (người, dự án, ảnh) → `profile-intro`.
- Cần bóc thiết bị phần cứng → `app-teardown`.
- Không có website, chỉ có ảnh sản phẩm → `product-promo`.

## 2. Input tối thiểu

| Thứ | Bắt buộc | Ghi chú |
|---|---|---|
| URL website | Có | Trang chủ hoặc landing page; càng ít chữ càng tốt |
| 5 tên con trỏ | Không | Mặc định: tên thương hiệu + 4 sản phẩm/đội ngũ |
| 4 section | Không | Mặc định hero → cards → stats → CTA |
| Số liệu | Không | Chỉ dùng số **có thật trên site**; không có thì bỏ section stats |

## 3. Dựng video

1. Mở `index.html`, thay text/ảnh/màu theo site; giữ cấu trúc `.el[data-s]` (mỗi khối một section 0–3).
2. Chỉnh `window.REEL`:
   - `SEC`: giây bắt đầu dựng từng section.
   - `STAGGER`: giãn cách giữa các khối trong section.
   - `CAM`: mốc camera `[t, y]` sao cho heading mỗi section nằm dưới nav (~y 150 trên màn hình).
   - `CURS`: 5 cặp `[tên, màu]`.
   - `CTA_CLICK`: đúng giây drop của nhạc (`data/music-arrangement.json` + `bed.beats.json`).
3. `node scripts/arrange-music.mjs` → `assets/audio/music/bgm.flac`.
4. `node scripts/build-timeline.mjs` → `assets/audio/mix.m4a` (−14 LUFS) + TIMING/STORYBOARD.
5. `node scripts/snapshot-scenes.mjs` → soi `renders/contact-sheet.jpg`: chữ dưới nav, không tràn, cursor không che chữ chính.
6. `node scripts/render-and-verify.mjs --out=renders/master-16x9.mp4`.

## 4. Luật hình ảnh

- Khung 1920×1080, 30fps; nav cao 96px, heading phải nằm dưới y 150.
- Mỗi khối là `.el` có `data-s`; wireframe xanh + nhãn `W × H` là chi tiết nhận diện, không tắt.
- Con trỏ có tên; 5 con trỏ tụ về CTA ở 0,91s trước drop.
- Số đếm dùng `data-count` + `data-suffix`; giá trị phải có trên site.
- Không voice, không caption; nhạc −14 LUFS, TP ≤ −1,0 dBFS.
