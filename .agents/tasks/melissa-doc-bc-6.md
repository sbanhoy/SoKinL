# Task: đọc 5 video Melissa nhóm BC phần 6, tìm hiệu ứng ngoài chữ

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=120
risk=R1
approved_by=lead
approved_at=2026-12-25T21:01+07:00
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: hoc hieu ung Melissa, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-24-chu-melissaorta/canh/doc2/7419294300250311966.json
write_scope=work/2026-12-24-chu-melissaorta/canh/doc2/7548547392333761823.json
write_scope=work/2026-12-24-chu-melissaorta/canh/doc2/7574420281977015582.json
write_scope=work/2026-12-24-chu-melissaorta/canh/doc2/7626129185248988447.json
write_scope=work/2026-12-24-chu-melissaorta/canh/doc2/7618951890499341598.json
qc=python3 work/2026-12-24-chu-melissaorta/canh/src/kiem_doc2.py "/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-24-chu-melissaorta/canh" 7419294300250311966 7548547392333761823 7574420281977015582 7626129185248988447 7618951890499341598
-->

## Việc phải làm
Làm đúng lời giao trong `work/2026-12-24-chu-melissaorta/canh/src/wf-doc2.js` (đoạn trong dấu huyền: mục đích, 4 bước mỗi video, mẫu JSON), G = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-24-chu-melissaorta/canh`. Mở ảnh bằng `read_image`.
Video, theo thứ tự: 7419294300250311966, 7548547392333761823, 7574420281977015582, 7626129185248988447, 7618951890499341598

## Chú ý
- Trước khi ghi một mục vào `moi`: phải đã mở dải khung ở đúng mốc đó và đọc lại các họ gần nhất trong `gom/BANG-HO.md`. Không chắc thì ghi `do_chac: "thap"`. Không có gì mới thì để mảng rỗng, đó là kết quả bình thường.
- Chỉ tả thứ nhìn thấy trong ảnh. Không suy từ tên tệp hay lời thoại.
- Chỉ ghi 5 tệp trong `write_scope` và ảnh tạm `/tmp/mel-canh/`. Không git, không tải, không dựng video.

- Rút từ lượt trước: tìm đúng hiệu ứng nhưng số đo sai (ghi thẻ ảnh rộng 85% trong khi ảnh là 68%; ghi ba thẻ hiện cùng lúc trong khi hiện lần lượt; ghi quầng phủ trắng toàn khung trong khi vẫn thấy cảnh). Với mỗi mục `moi`: cắt ít nhất 8 khung quanh mốc, đo bề rộng, vị trí trên khung rồi mới ghi số; vật nào hiện trước, hiện sau thì ghi từng vật. Không đo được thì ghi «ước».

## Acceptance
- [ ] `qc=` xanh.
- [ ] RESULT.md ≤ 12 dòng: mỗi video một dòng (số họ có sẵn, số mục mới, phần chưa xem).
