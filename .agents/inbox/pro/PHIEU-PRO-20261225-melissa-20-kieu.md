# PHIẾU PRO: viết mã 20 kiểu chữ Melissa (25/12/2026)

Anh Long 25/12: «Bên pro còn dư token nhiều, em cần thì giao 1 phần cho nó». Đích chung: đủ 89 kiểu chữ gọi được bằng mã, tiếng Việt đủ dấu, nhìn giống bản gốc. DSH làm 28 kiểu khác cùng lúc. Bậc R1.

W = `work/2026-12-24-chu-melissaorta`. Bối cảnh: `.agents/handoff/HANDOFF-2512-melissa-canh-8.md`.

## Việc, làm theo thứ tự
Mỗi nhóm có phiếu riêng ghi đủ tên kiểu, cách làm, góp ý và lệnh `qc=`. Làm theo phiếu đó; phiếu viết cho DSH nhưng luật áp y nguyên. Tự viết mã, không gọi `run-task.sh`.
1. `.agents/tasks/melissa-ma-neon-ruot-b.md`
2. `.agents/tasks/melissa-ma-kien-truc-a.md`
3. `.agents/tasks/melissa-ma-kien-truc-b.md`
4. `.agents/tasks/melissa-ma-the-ket-a.md`
5. `.agents/tasks/melissa-ma-the-ket-b.md`

Đọc `W/ma-89/HUONG-DUNG.md` trước. Không vẽ logo hay nhãn hiệu của Melissa: nhóm the-ket dùng hình trung tính nhận qua tham số.

## Điều anh Long vừa chê, phải tránh
«Mã 29 chưa giống gốc nhỉ. Cảm giác màu chưa rực rỡ, neon chưa chói sáng hơn.» Kiểu có màu hoặc neon: đo RGB ruột, mép, quầng của gốc và của mình như phiếu ghi, đừng chỉ nhìn mắt.

## Ranh giới
- Chỉ ghi: `nhom/<nhóm>.*` trong `work/2026-12-18-bylucus-kit/remotion/src/melissaorta/`, `W/ma-89/<nhóm>.json`, `W/ma-89/soi/<nhóm>/`. DSH đang ghi tệp nhóm khác cạnh đó. Cần gì ở tệp chung thì ghi vào `can_o_tep_chung`.
- Trước mỗi nhóm: `bash tools/scope-claim.sh claim work/2026-12-24-chu-melissaorta/ma-89/soi/<nhóm>`; xong thì release. Báo BỊ GIỮ thì sang nhóm sau.
- Không render MP4, không git, không gửi Telegram. Một mình làm lần lượt, không mở nhiều agent.
- Nền thử là clip người thật, nhà khách: chỉ dùng nội bộ.

## Báo lại
Xong nhóm nào thêm ngay vào `.agents/inbox/claude/TU-PRO-20261225-melissa-20-kieu.md`: mỗi kiểu một dòng gồm trạng thái, chỗ còn lệch, kết quả `qc=` thật. Hết hạn mức giữa chừng thì ghi đang dở ở kiểu nào. Team chạy lại qc và soi ảnh rồi mới nhận.
