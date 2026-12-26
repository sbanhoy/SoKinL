# Task: sửa mã tiếng Việt cho 4 kiểu chữ Melissa, nhóm khoa-dong-a

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=180
risk=R1
approved_by=lead
approved_at=2026-12-25T21:01+07:00
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: hoc hieu ung Melissa, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=work/2026-12-18-bylucus-kit/remotion/src/melissaorta/nhom/khoa-dong-a.*
write_scope=work/2026-12-24-chu-melissaorta/ma-89/khoa-dong-a.json
write_scope=work/2026-12-24-chu-melissaorta/ma-89/soi/khoa-dong-a/**
qc=python3 work/2026-12-24-chu-melissaorta/ma-89/kiem_nhom.py khoa-dong-a loose-to-tight-type-mix number-with-raised-light-unit light-lead-in-then-bold-lockup in-place-font-swap
-->

## Mục tiêu
Anh Long bảo giao bớt việc viết mã cho DSH (25/12). Việc của bạn là chép lại đúng số đo và ảnh gốc đã có, không tự nghĩ kiểu mới. Chỉ huy soi ảnh rồi mới nhận.

## Đọc trước
`work/2026-12-24-chu-melissaorta/ma-89/HUONG-DUNG.md`: mọi luật, lệnh, tham số, mẫu báo cáo. Mẫu mã đã được nhận: `work/2026-12-18-bylucus-kit/remotion/src/melissaorta/nhom/khoi-tram.tsx` và `khoi-tram.xem.tsx`.

## Việc phải làm
Tên nhóm `khoa-dong-a`. Làm lần lượt, xong kiểu này mới sang kiểu sau:
1. `loose-to-tight-type-mix`
2. `number-with-raised-light-unit`
3. `light-lead-in-then-bold-lockup`
4. `in-place-font-swap`

Mỗi kiểu:
1. Đọc `assets/reusable/hieu-ung/premium/melissaorta/kieu/<tên>.md`, mở ảnh gốc `work/2026-12-24-chu-melissaorta/day/<mốc>/` (vao, giua, net, ra) bằng `read_image`. Ghi ra trước khi viết: số dòng, tỉ lệ cỡ giữa các từ, khe dòng, màu, hướng vào, số khung vào, lối ra.
2. Ưu tiên cách A (mục trong `KIEU`, gọi `themKieu`). Chỉ viết component riêng khi chữ đổi theo thời gian hoặc có vật ngoài chữ.
3. Chụp dải khung bằng `anh-tinh.mjs` như hướng dẫn, đặt cạnh ảnh gốc, sửa tối đa 4 vòng. Hết 4 vòng còn lệch thì ghi `mot-phan` và nói lệch gì.
4. Lưu ảnh so vào `work/2026-12-24-chu-melissaorta/ma-89/soi/khoa-dong-a/<tên>.jpg`: hàng trên là ảnh gốc, hàng dưới là 10 khung của mình, rộng ≤ 2000 px.
5. Cập nhật `work/2026-12-24-chu-melissaorta/ma-89/khoa-dong-a.json`.

## Góp ý từ lượt trước (bắt buộc)
- Chữ quá nhỏ: khối chữ phải chiếm bề ngang khung gần bằng bản gốc (đo trên ảnh gốc, thường 45-85%). Nới `hop`, đừng để hộp bé làm chữ co lại.
- Tỉ lệ giữa các từ lấy theo ảnh gốc: đơn vị, từ phụ của gốc thường bằng 50-90% từ chính.
- Không đặt chữ đè cà vạt, tay, mặt. Dải khung phải có khung lúc chữ đứng yên đủ câu.
- Từ đảo màu trên nền sáng vừa: thêm `dam: 0.6` vào mảnh (xem `Mieng.dam` trong `xep.ts`) để chữ gần đen, không xám nâu. Chữ neon hoặc vàng có quầng: thêm `bong: [0, 1, 2.6, 0.5]` để có vành tối mép.

## Đây là lượt SỬA
Mã và cảnh thử đã có, giữ nguyên nhịp vào (đã đạt). Chỉ sửa:
- `number-with-raised-light-unit`: `m²` đang bé, gốc «sqft» cao gần bằng chữ thường của số và rộng khoảng 65% số; cả khối phải to gấp khoảng 1,8 lần hiện tại; từ «hơn» đục, khó đọc trên tường sáng, chuyển cảnh thử sang nền có mảng sáng tối rõ (`t-kinh`).
- `light-lead-in-then-bold-lockup`: đang đè lên cà vạt và tay; dời lên vùng kính tối bên trên hoặc đổi nền, phóng to; dòng vàng đè nhẹ lên chân dòng trắng ở cột không có dấu.
- `in-place-font-swap`: phóng to cho rộng khoảng 80% khung như gốc.
- `loose-to-tight-type-mix`: đạt, chỉ phóng to cho rộng khoảng 75% khung.

## Đặt chữ trong cảnh thử
- Chữ không vắt qua cà vạt, không bị đầu che từ chính hay dấu, không đè dòng nhãn dưới đáy.
- Chữ trắng cần nền tối hoặc có bóng; chữ đảo màu cần nền sáng hẳn hoặc tối hẳn, tránh bê tông xám.
- Nền dễ đọc: `t-ngoai` y 90-520 (tường sáng trên đầu), `t-troi` y 1370-1790 (lưng áo tối), `b2-alone` x 60-640, y 300-760 (phòng tối).

## Dừng khi
- `qc=` xanh và đủ 4 ảnh so. Một kiểu kẹt quá 40 phút thì ghi `mot-phan` rồi sang kiểu sau.
- Không sửa tệp chung, `kiem_nhom.py`, hay tệp nhóm khác. Cần gì ở tệp chung thì ghi vào `can_o_tep_chung`. Không render MP4, không git, không tải gì.

## Acceptance
- [ ] `qc=` xanh, 4 ảnh so.
- [ ] RESULT.md ≤ 15 dòng: mỗi kiểu một dòng gồm trạng thái và chỗ còn lệch, nói thật.
