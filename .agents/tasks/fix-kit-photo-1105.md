# Task: Sửa thẻ studio — 12 kit có thumbnail thật nhưng vẫn ghi "Chưa có video mẫu"

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=25
risk=normal
approved_by=lead
resource=
depends_on=
subagents=no
constitution=
approved_at=2026-11-05T08:45+07:00
write_scope=sokinl-ai/web/studio-3d-live.js
write_scope=sokinl-ai/web/studio-3d-live.html
qc=node sokinl-ai/app/tools/self-test-kits.mjs
qc=curl -s -m 5 http://127.0.0.1:4317/ | grep -c "studio-3d-live.js?v="
-->

## Lỗi
`sokinl-ai/web/studio-3d-live.js` dòng ~1186 có `const KIT_PHOTO = new Set([...20 id])`. Thẻ nào không nằm
trong set thì `vcardMedia()` (dòng ~1222) trả khối `"Chưa có video mẫu"`, **dù file
`sokinl-ai/web/thumbs/<id>.jpg` có thật**.

Đo thực tế (08:44 05/11): 32 kit live, 32/32 có `<id>.jpg`, nhưng 12 kit bị ẩn thumb:
`english-learning, profile-intro, unboxing, kids-story, food-recipe, book-summary, travel-spot, hiring, learning-path, myth-busting, product-launch, english-listening`.

## Việc phải làm
1. Bỏ cơ chế danh sách tĩnh: `vcardMedia(t)` luôn dùng `kitMediaImg(t)` (ảnh `/thumbs/<id>.jpg`, kèm
   `data-gif` như hiện tại), và gắn `onerror` để khi ảnh 404 thì thay bằng đúng khối `"Chưa có video mẫu"`
   như cũ (dùng một hàm nhỏ, không innerHTML chuỗi dài trong attribute).
2. Xoá `KIT_PHOTO` nếu không còn dùng ở đâu khác (grep trước khi xoá). `KIT_GIF` giữ nguyên.
3. Giữ nguyên hành vi hover/focus đổi sang GIF, và `loading="lazy"` nếu đang có.
4. Chạy `node sokinl-ai/scripts/hash-assets.mjs` sau khi sửa (bắt buộc, nếu không trình duyệt ăn cache cũ).
5. Không đổi bố cục/CSS, không đổi danh sách TYPES.

## Verify (tự chạy trước khi báo xong)
```
node sokinl-ai/app/tools/self-test-kits.mjs            # 25/25 PASS
grep -c "KIT_PHOTO" sokinl-ai/web/studio-3d-live.js    # 0
node -e "const h=require('fs').readFileSync('sokinl-ai/web/studio-3d-live.html','utf8');console.log(/js\?v=[0-9a-f]+/.exec(h)[0])"
```
Ghi kết quả vào `.agents/runs/fix-kit-photo/RESULT.md` (≤ 20 dòng).
