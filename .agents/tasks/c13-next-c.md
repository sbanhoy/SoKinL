# Task: studio-next (C) — gộp 41 kit thành 10 việc, tìm kiếm, biến thể trong trang kit, hoàn thiện

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=anh Long (qua Claude, lệnh 13/11/2026 — anh cho phép gộp kit; xem .agents/inbox/claude/LENH-ANH-LONG-2026-11-13.md)
approved_at=2026-11-13T07:00+07:00
resource=normal
depends_on=c13-next-b
subagents=no
write_scope=sokinl-ai/web/studio-next.html
write_scope=sokinl-ai/web/studio-next.js
write_scope=sokinl-ai/web/studio-next.css
write_scope=sokinl-ai/web/kit-groups.js
write_scope=tmp/eyes/c13/**
write_scope=.agents/runs/c13-next-c/**
qc=node --check sokinl-ai/web/studio-next.js
qc=node --check sokinl-ai/web/kit-groups.js
qc=git diff --quiet refs/claude/pre-night-20261113 -- sokinl-ai/web/studio-3d-live.html sokinl-ai/web/studio-3d-live.js sokinl-ai/web/studio-3d-live.css
qc=node tools/studio-ci/checks/check-next.mjs --base http://127.0.0.1:4317 --home /studio-next.html --stage c --shots tmp/eyes/c13
-->

## Mục tiêu
Trang chủ đang chôn 41 kiểu sau 9 trang × 5 thẻ, không có tìm kiếm. Người dùng phổ thông cần thấy ~10 VIỆC, không phải 41 kỹ thuật dựng. Task này gộp kit ở TẦNG TRÌNH BÀY (code kit, `kits.mjs`, registry giữ nguyên 41), thêm tìm kiếm, và cho đổi biến thể ngay trong trang kit. Thiết kế đã được Claude duyệt: thi công thẳng.

## Bảng gộp đã chốt (Claude quyết, dựa trên `.agents/reports/claude-2026-11-13/kit-audit.md`)
Ghi vào `sokinl-ai/web/kit-groups.js` dạng `window.KIT_GROUPS = [...]` (nạp trước `studio-next.js`). Kit đầu danh sách là kit MẶC ĐỊNH của nhóm.

| key | Tên thẻ | Dùng khi | Thành viên (mặc định đứng đầu) |
|---|---|---|---|
| `sell` | Bán sản phẩm | Có ảnh món hàng, muốn chốt đơn | product-promo, farm, unboxing, product-launch, app-teardown |
| `explain` | Giải thích ngắn | Trả lời một câu hỏi trong 30–60 giây | option-compare, tech, myth-busting, life-problem, cinematic-explain |
| `lecture` | Bài giảng & sơ đồ | Dạy một ý bằng hình vẽ dần | animated-lecture, whiteboard-draw, system-decode, niche-explainer, math-formula, science-paper, explainer, big-canvas |
| `learn` | Dạy & học | Tiếng Anh, sách, lộ trình, truyện cho bé, món ăn | english-learning, english-listening, book-summary, learning-path, kids-story, food-recipe |
| `story` | Kể chuyện bằng ảnh | Có bộ ảnh thật, muốn kể thành bản tin/phim ngắn | news-reel, documentary, paper-collage, woodcut-film, travel-spot |
| `brand` | Thương hiệu & ra mắt | Giới thiệu mình, ra mắt cái mới | comic, profile-intro, mascot-3d |
| `realestate` | Bất động sản | Vị trí, review dự án, căn hộ | review, property |
| `motion` | Chữ & nhạc | Câu nói, số liệu chạy theo nhịp | beat-motion, kinetic-type |
| `digital` | Phần mềm & website | Demo app, trang web | saas-demo, website-build-reel |
| `hiring` | Tuyển dụng | Đăng tin tuyển một vị trí | hiring |
| `lab` | Thử nghiệm | Chưa ổn định, dùng thử | footage-bum, stickman-meme |

Tổng 41 kit, mỗi kit thuộc đúng 1 nhóm. `kit-groups.js` phải tự kiểm lúc nạp: kit nào trong `TYPES` chưa thuộc nhóm nào thì tự cho vào `lab` và `console.warn` (không lỗi).

## Việc phải làm (chỉ trong studio-next.* + kit-groups.js)
1. **Trang chủ, chế độ Lưới** (mặc định): tiêu đề "Bạn cần làm video gì?" + ô tìm `#kitSearch` (placeholder "Tìm: bán hàng, tiếng Anh, bất động sản…"). Bên dưới là **10 thẻ nhóm** (không tính `lab`), mỗi thẻ là `button.vcard[data-open="<kit mặc định>"][data-group="<key>"]`: video mẫu của kit mặc định (chỉ phát khi rê chuột/chạm, `preload="none"`, có poster), tên thẻ, dòng "Dùng khi", nhãn "N phong cách". Bấm thẻ → mở trang kit mặc định của nhóm. Lưới 5 cột (≥1200px) / 3 cột / 2 cột (≤480px), KHÔNG phân trang, bỏ pager "Trang 1/9" và bỏ hàng lọc cũ (Tất cả/Bán hàng/…).
2. **Tìm kiếm**: gõ vào `#kitSearch` → lọc trên cả 41 kit theo tên, mô tả, tên nhóm; so khớp KHÔNG phân biệt dấu tiếng Việt và hoa thường ("tieng anh" ra "Dạy con tiếng Anh"); khi đang tìm thì hiện thẻ từng kit khớp (`button.vcard[data-open="<kit>"]`), không khớp gì thì hiện "Chưa có kiểu phù hợp — cứ gõ câu của bạn ở ô phía trên, studio sẽ tự chọn."; xoá ô tìm → về 10 thẻ nhóm.
3. **Chế độ Danh sách** (giữ nút gạt, nút phải có chữ ĐÚNG "Danh sách"): đủ 41 dòng `.krow[data-open="<kit>"]`, xếp theo nhóm có tiêu đề nhóm; ô tìm cũng lọc ở chế độ này.
4. **Khu Thử nghiệm**: khối `#labKits` (`<details>` đóng) cuối danh mục: "Thử nghiệm · 2 kiểu chưa ổn định", bên trong là thẻ của nhóm `lab`.
5. **Biến thể trong trang kit**: ngay dưới tên kiểu hiện hàng "Phong cách:" gồm các nút `.variant-chip[data-open="<kit>"]` cho mọi kit cùng nhóm (kit đang mở có `aria-current="true"`); bấm chip → chuyển sang kit đó nhưng GIỮ câu trong `#wsPrompt` và tệp đã đính; URL đổi `?type=`. Nhóm 1 kit thì ẩn hàng này.
6. **Chữ đầu trang**: huy hiệu "41 BỘ DỰNG TỰ ĐỘNG" → "10 việc · 41 phong cách dựng sẵn"; các dòng đếm khác cập nhật cho đúng thực tế (không bịa số).
7. **Hoàn thiện**:
   - sửa 2 chỗ chữ dưới chuẩn tương phản (`.vcard-kicker` 3,62:1 và `.home-persona-btn span` 3,59:1) lên ≥ 4,5:1;
   - mọi nút/link có `:focus-visible` rõ; tôn trọng `prefers-reduced-motion`;
   - ảnh/gif nặng ở trang kit (`/thumbs/tech.gif` 790 KB): nếu kit có mp4 mẫu thì dùng `<video preload="none" poster>` thay gif; còn lại `loading="lazy"`;
   - không còn chữ "Kit", "Playbook", "Project" lộ ra ở trang chủ (dùng "kiểu", "công thức", "dự án").

## Acceptance
- [ ] 4 lệnh `qc=` pass (bộ kiểm của Claude stage a+b+c; KHÔNG sửa file kiểm).
- [ ] Tự soi bằng `read_image`: `tmp/eyes/c13/next-home-c-1440.png` và `next-home-c-390.png` → 1 dòng nhận xét/ảnh; thẻ nhóm không vỡ, chữ không tràn.
- [ ] RESULT ghi: số thẻ lưới, số dòng danh sách, tổng dung lượng trang chủ đo lại (so với 605 KB trước đó).

## Ràng buộc
- KHÔNG sửa `sokinl-ai/app/kits.mjs`, không đổi id kit, không xoá kit nào; không sửa trang cũ.
- Không thêm thư viện. Chữ tiếng Việt đúng dấu. Thời gian tối đa 45 phút.
