# Handoff 26/12/2026: 20 kiểu chữ Melissa (phần Pro), chờ anh duyệt chữ trên lối đi

W = `work/2026-12-24-chu-melissaorta/ma-89` · N = `work/2026-12-18-bylucus-kit/remotion/src/melissaorta/nhom`
Phiếu gốc: `.agents/inbox/pro/PHIEU-PRO-20261225-melissa-20-kieu.md`. Báo cáo: `.agents/inbox/claude/TU-PRO-20261225-melissa-20-kieu.md`.

## Đang chờ anh
Em vừa hỏi: **«Chữ trên lối đi đạt chưa anh?»** (1. Đạt rồi, 2. Chưa đạt, chỗ nào chưa giống). Anh nói: «Bàn giao đổi chat rồi anh trả lời», nên câu trả lời đầu tiên ở chat mới là cho câu này.
Ảnh gốc cạnh bản Việt: `W/soi/kien-truc-b/walk-through-planes-goc-va-minh.jpg`.

## Đã xong
- Đủ 20 kiểu, 5 nhóm: neon-ruot-b, kien-truc-a, kien-truc-b, the-ket-a, the-ket-b. kien-truc-a và -b kiểm lại 26/12 `kieu=4 loi=0`; ba nhóm kia `loi=0` từ 25/12, mã không đổi từ đó.
- `giant-3d-landmark` (`BienKhoi`): anh chốt «Đúng như gốc», hàng chữ song song và bám mặt đường, trên lan can cũng vậy. Đã sửa và gửi ảnh lan can `W/soi/kien-truc-a/giant-3d-landmark-lan-can.jpg`; anh chưa nhận xét riêng ảnh này.
- `walk-through-planes` (`DiQuaMat`): làm lại 26/12, mặt phẳng giải từ khung gốc, lệch trung bình 5 px.
- `wall-tracked-number-noun`: số «3» đã tách khỏi chữ, ảnh `W/soi/kien-truc-a/wall-tracked-number-noun-sua.jpg`, chưa gửi anh.
- 17 kiểu còn lại: đặt cạnh gốc cỡ lớn, không thấy lệch lớn, không sửa.

## Chưa làm, chưa chắc
- Lượt soi 19 kiểu chỉ so một khung lúc chữ đứng yên, chưa so lại nhịp.
- Chưa thử trên cảnh bay thật, clip đi bộ thật hay clip bám máy. Nền của chữ lối đi là nền dựng.
- Chữ khối: font Oswald nét 370 cong hơn font gốc ở B, D, C, O; kim loại không phản chiếu cảnh.
- Chưa render MP4, chưa commit.

## Lời anh về cách làm
Lấy đường ô tô làm trục ra góc nhìn, nhìn bóng cây ra hướng và độ sáng nắng, dựng chữ y hệt gốc một lần cho khớp, tính góc từng chữ, thay chữ Việt. «Vậy mà em làm khó vãi ra».

## Ràng buộc của phiếu
- Tự viết mã, không gọi `run-task.sh`. Một mình làm lần lượt, không mở nhiều agent.
- Chỉ ghi `N/<nhóm>.*`, `W/<nhóm>.json`, `W/soi/<nhóm>/` của 5 nhóm trên và báo cáo inbox. Cần gì ở tệp chung thì ghi vào `can_o_tep_chung`.
- Trước khi sửa: `bash tools/scope-claim.sh claim W/soi/<nhóm>` (đường dẫn đầy đủ), xong thì release. Hiện không giữ khoá nào.
- Không render MP4, không git, không gửi Telegram. Không vẽ logo hay nhãn hiệu của Melissa. Nền thử là người thật, nhà khách: chỉ dùng nội bộ.

## Lệnh (chạy từ `work/2026-12-18-bylucus-kit/remotion`)
- Chụp: `PUBLIC_DIR=/tmp/mel-pub perl -e 'alarm 60; exec @ARGV' node src/melissaorta/anh-tinh.mjs src/melissaorta/nhom/<nhóm>.xem.tsx <nhóm> <khung,...> <thư mục ra> 1 </dev/null`. Cảnh i bắt đầu ở khung i*90, chữ vào ở +8, ra ở +62.
- Kiểm (từ W): `python3 kiem_nhom.py <nhóm> <tên 4 kiểu>`. Thiếu tên kiểu thì ra `kieu=0`, tức chưa kiểm gì.
- `/tmp/mel-pub` và `/tmp/mel-ma/pro` là tệp tạm, khởi động lại máy là mất. Mã giải đã cất ở `W/soi/kien-truc-a/khop-goc/` và `W/soi/kien-truc-b/khop-goc/`.

learn: đã lưu skill `giai-mat-phang-chu-tu-khung-goc`, memory `dung-lai-goc-khit-truoc`, `lenh-treo-vi-cho-dau-vao`.
