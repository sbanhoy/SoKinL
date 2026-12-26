# Task: đọc 5 video Melissa nhóm BC, tìm hiệu ứng ngoài chữ (lượt thử DSH)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=120
risk=R1
approved_by=anh-long
approved_at=2026-12-25T20:10+07:00
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: hoc hieu ung Melissa, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-24-chu-melissaorta/canh/doc2/7602268064217877790.json
write_scope=work/2026-12-24-chu-melissaorta/canh/doc2/7571108890834636062.json
write_scope=work/2026-12-24-chu-melissaorta/canh/doc2/7564496133750476063.json
write_scope=work/2026-12-24-chu-melissaorta/canh/doc2/7595198194183572767.json
write_scope=work/2026-12-24-chu-melissaorta/canh/doc2/7589664717069733151.json
qc=python3 work/2026-12-24-chu-melissaorta/canh/src/kiem_doc2.py "/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-24-chu-melissaorta/canh" 7602268064217877790 7571108890834636062 7564496133750476063 7595198194183572767 7589664717069733151
-->

## Việc phải làm
Làm đúng lời giao trong `work/2026-12-24-chu-melissaorta/canh/src/wf-doc2.js` (đoạn trong dấu huyền: mục đích, 4 bước mỗi video, mẫu JSON), G = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-24-chu-melissaorta/canh`. Mở ảnh bằng `read_image`.
Video, theo thứ tự: 7602268064217877790, 7571108890834636062, 7564496133750476063, 7595198194183572767, 7589664717069733151

## Chú ý
- Trước khi ghi một mục vào `moi`: phải đã mở dải khung ở đúng mốc đó và đọc lại các họ gần nhất trong `gom/BANG-HO.md`. Không chắc thì ghi `do_chac: "thap"`. Không có gì mới thì để mảng rỗng, đó là kết quả bình thường.
- Chỉ tả thứ nhìn thấy trong ảnh. Không suy từ tên tệp hay lời thoại.
- Chỉ ghi 5 tệp trong `write_scope` và ảnh tạm `/tmp/mel-canh/`. Không git, không tải, không dựng video.

## Acceptance
- [ ] `qc=` xanh.
- [ ] RESULT.md ≤ 12 dòng: mỗi video một dòng (số họ có sẵn, số mục mới, phần chưa xem).
