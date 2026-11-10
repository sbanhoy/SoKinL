# CHỈ THỊ CHỈ HUY TRƯỞNG PHASE 4: SỬA DỨT ĐIỂM 4 LỖI `kids-story` & ĐÓNG KHUNG HỆ THỐNG CHO 40 KIT

- **Ngày**: 2026-11-06
- **Mục tiêu**:
  1. Sửa ngay lập tức 4 lỗi anh Long vừa nghiệm thu trên `truyen-be-so-lan-dau-duoc` (Khoá vật thể Kẹo Bông Gòn, Kịch bản giàu trí tưởng tượng cho bé, Bố cục Karaoke bản `cinematic` xuống sát đáy không làm mờ ảnh, và Hiệu ứng lật sách 3D có độ uốn cong + gáy sách + bóng đổ thật).
  2. Biến 4 bản sửa này thành **4 Luật Bất Biến Hệ Thống (Systemic Invariants)** áp dụng tự động cho toàn bộ 40 bộ kit để không phải đi sửa thủ công từng kit một.

## 1. BỐN BẢN SỬA TRỰC TIẾP CHO `kids-story` (`truyen-be-so-lan-dau-duoc`)

1. **Sửa lỗi #1 — Khoá Cứng Giải Phẫu Vật Thể Chính (`buildStrictHeroPropLock` trong `google-flow-router.mjs`)**:
   - **Vì sao bị biến thành kẹo mút / kem ốc quế**: Khi `nano-pro` đọc chữ *"cắn một miếng kẹo"* hoặc *"bẻ đôi cây kẹo"*, xác suất mặc định của model sẽ vẽ **kẹo mút tròn (lollipop)** hoặc **kem ốc quế (waffle cone)**.
   - **Cách khoá mới**: Mọi cảnh của Bé Sò đều gắn khóa vật thể dương + âm:
     - **Dương**: `a large fluffy pastel-pink spun-sugar cotton candy cloud (airy cotton-wool cloud texture, 25cm wide) wrapped around a SINGLE thin plain wooden stick (4mm thin round birch dowel). In Scene 5, the soft fluffy pink spun-sugar cloud is gently pulled apart by both hands into two soft fluffy pink cloud puffs.`
     - **Âm (`FORBIDDEN OBJECTS`)**: `STRICTLY NO lollipop, NO hard candy, NO swirl candy, NO waffle cone, NO ice cream cone, NO paper cone, NO plastic cup.`
2. **Sửa lỗi #2 — Viết lại Kịch bản Giàu Trí Tưởng Tượng Trẻ Thơ (`tools/upgrade-be-so-imaginative-story.mjs`)**:
   - Đổi từ lối kể tả thực khô khan sang **5 hình ảnh kích thích trí tưởng tượng của bé 4 tuổi**:
     - *Cảnh 1*: Đám mây hồng trên trời đi lạc xuống phố — *"Hay là cô Tiên Mây vừa ngủ gật đánh rơi chiếc gối bông?"*
     - *Cảnh 2*: Chiếc nồi xoay tít như lốc xoáy phép thuật biến hạt đường trắng thành hàng ngàn sợi tơ cầu vồng hồng phấn.
     - *Cảnh 3*: Cây kẹo to bằng cái mũ bảo hiểm nhưng nhẹ bẫng — Sò nắm chặt que gỗ, **hồi hộp nhón gót chân vì sợ đám mây kéo bổng mình bay lên trời như quả bóng bay**!
     - *Cảnh 4*: **Đám mây chơi trốn tìm trên đầu lưỡi** — cắn một miếng thật to mà đám mây biến mất tiêu, hóa thành làn sương dâu tây ngọt lịm.
     - *Cảnh 5*: Tách đám mây bông xốp làm hai phần mềm mại như **đôi cánh thiên thần hồng phấn** trao cho em nhỏ, rồi hai anh em tưởng tượng đang cưỡi mây bay qua hàng cây.
3. **Sửa lỗi #3 — Đưa chữ Karaoke bản `cinematic` xuống đáy (`bottom: 136px`) & Bỏ lớp mờ đục phía dưới (`styles/cinematic.css`)**:
   - Xoá hoàn toàn lớp veil mờ/blur chiếm 1/3 dưới khung hình.
   - Chuyển `#captions` từ `top: 1298px` (đang đè ngang người nhân vật) xuống sát đáy `bottom: 136px` (`y=1640..1760`) nằm gọn trong hộp **Frosted Pill (`rgba(12,16,24,0.82)`, viền mảnh, tương phản > 8:1)**, trả lại 85% diện tích bức tranh trong vắt.
4. **Sửa lỗi #4 — Hiệu ứng Lật Trang Sách 3D Vật Lý 2 Lớp (`styles/page-turn.css` + `scenes/page-flip.js`)**:
   - Bổ sung gáy sách khâu chỉ (`.storybook-spine`), độ dày xấp giấy 3 lớp ở mép phải/dưới, tờ giấy mới nằm chờ sẵn bên dưới (`.storybook-sheet` stack), vệt sáng uốn cong trang giấy (`.page-curl-highlight`), mặt sau tờ giấy (`.storybook-sheet-back`), và bóng đổ di chuyển trên trang dưới (`.page-under-shadow`).

## 2. CƠ CHẾ CHỐNG LẶP LẠI LỖI TRÊN 39 KIT CÒN LẠI (KHÔNG PHẢI SỬA LẺ TỪNG KIT)

Để các bộ kit khác không mắc lại 4 lỗi trên, toàn bộ 40 bộ kit được bảo vệ bởi **4 Chốt Chặn Tự Động Dùng Chung**:
1. **Chốt 1 — `buildStrictHeroPropLock()` trong `google-flow-router.mjs`**: Tự động khoá cấu trúc vật lý + danh sách vật thể cấm nhầm lẫn (`FORBIDDEN OBJECTS`) cho mọi kit có vật thể chủ đạo (`farm`, `food-recipe`, `unboxing`, `product-promo`, `review`, `kids-story`, `mascot-3d`).
2. **Chốt 2 — Luật Bố Cục Đáy An Toàn (`bottom: 130px–140px`)**: Mọi kit thuộc Tier 1 & Tier 2 khi có ảnh/clip nền đều neo `#captions` ở sát đáy trong hộp pill tối gọn, cấm đặt `#captions` ở vùng `y=1100..1450` (vùng trọng tâm thị giác) và cấm dùng `backdrop-filter: blur()` phủ mảng lớn.
3. **Chốt 3 — Đồng bộ Runtime 1 Lệnh (`tools/sync-kit-to-project.mjs`)**: Khi nâng cấp CSS/JS ở cấp hệ thống, chạy 1 lệnh là đồng bộ sang mọi project mà không phải sửa tay từng project.

## 3. LỆNH CHO DSH CHẠY NGAY TRÊN `truyen-be-so-lan-dau-duoc`

```bash
bash /private/tmp/apply-phase4-kids-and-system-fixes.sh
node tools/upgrade-be-so-imaginative-story.mjs truyen-be-so-lan-dau-duoc
node kits/kit-kids-story/scripts/generate-art.mjs truyen-be-so-lan-dau-duoc
```
*(Sau khi sinh lại bộ ảnh với Khoá Kẹo Bông Gòn + kịch bản giàu trí tưởng tượng mới, chạy lại voiceover + align + build-timeline và xuất lại 2 bản A/B để kiểm tra!)*
