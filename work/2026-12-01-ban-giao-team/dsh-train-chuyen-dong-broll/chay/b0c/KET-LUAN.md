# B0c — hiệu chuẩn M3 lần 2

Luật L1 (nguyên văn `../b0b/luat-b0b.md`): "ô nào KHÔNG phải mặt người nói?" Đáp án của bài là **người soi mắt** ghi `dap-an-mat/<lưới>.tsv`; DSH không lập đáp án, không dùng M3 hay bộ dò mặt làm đáp án.

## Đã có (đo được, chạy lại được)
- **36 lưới**: 12 cũ B0b + 12 Brooks ref mới + 12 bản lượt 3. Mỗi lưới 12 ô, cạnh dài 2400 px, nhãn giây in dưới ô.
- **108 lần gọi M3** (3 lần/lưới, tuần tự), trần 130 không chạm. Mọi file thô nằm ở `goi/<lưới>-<lần>.json`.
- **3 lần bịa nhãn = 2,78 %**: cả 3 ở `brooks-L15` (`ref_13`), M3 nêu "10.5s" ngoài lưới 11,0-16,5 s.
- **0/36 lưới có đáp án mắt**: `dap-an-mat/` còn trống; `tinh.py` báo THIEU và không bịa.

## Chưa có (chờ người soi)
Tỉ lệ ô đúng (đa số 3 lần), đúng từng lần, precision/recall "khác", nhất quán 3 lần, số ô `mo-ho`: tất cả chờ `dap-an-mat/`. Điền đáp án rồi chạy `python3 tinh.py` là ra đủ, chia sẵn 2 nhóm brooks/v4.

## THỬ SCRIPT (không phải kết quả của bài)
Chạy `tinh.py --dap-an-dir dap-an-thu` trên nhãn bộ dò mặt cũ, chỉ để kiểm script: Brooks 73,53 % ô đúng (đa số), v4 95,37 %, tổng 84,76 %; P/R "khác" 0,864/0,775. **Không** dùng số này kết luận về M3 — đáp án là bộ dò mặt, mà B0b đã chứng minh bộ dò bỏ sót mặt to/nghiêng (14 ô sai).

## Chưa kết luận
Không nói "đủ tin" hay "chưa đủ tin" khi `dap-an-mat/` chưa đủ 36 file. Người soi mở 36 ảnh `luoi/*.jpg`, ghi 12 dòng mỗi lưới.

## Có đáp án mắt (chỉ huy ghép 04/12; 3 subagent Sonnet soi mù, đáp án một người soi, không kiểm chéo)
- Brooks 18 lưới: 90,75 % ô đúng (đa số 3 lần), 31 ô mo-ho bị loại. v4 18 lưới: 100 %, 5 ô mo-ho. Tổng 95,8 %. Bịa nhãn 3/108 = 2,8 %.
- Giới hạn: một người soi (model), chưa kiểm chéo; 36 ô mo-ho (8 %) bị loại khỏi mẫu số; cỡ mẫu 36 lưới. Số này mạnh hơn B0b nhưng chưa phải bằng chứng cuối.

## Soát L13, L14 bằng mắt (chỉ huy, 04/12)
- Cả hai là video "breakdown/teardown" của một kênh dựng: khung lồng nhiều lớp (giao diện phần mềm dựng, bảng storyboard, khung "Final Video", ảnh chân dung tĩnh, phác thảo bút chì). Không phải cảnh nói-vào-máy thông thường nên nhãn `nguoi-noi`/`khac` vốn mơ hồ.
- L13: M3 khai "khác" cho 3/3 lần các ô sketch/giao diện dựng (hợp lý một phần) nhưng cũng khai "khác" cho ô có người nói + chữ đè (2.5-4.0 s); đáp án mắt ghi nguoi-noi. L14: ô 3.5-4.5 s là ảnh chân dung tĩnh trong khung (không nói), M3 chia 2/3 lần "nguoi-noi", đáp án mắt ghi khac. Chưa rõ ai đúng; hai lưới này không đại diện cho kiểu video mục tiêu.
- Kết luận tạm: sai số tập trung ở video lồng nhiều lớp; trên cảnh nói-vào-máy và cảnh B-roll đơn lớp M3 đúng cao. Chưa đủ để nâng M3 lên điều kiện dừng; có thể dùng ở mức gợi ý trên bản dựng đơn lớp (kiểu v4).
