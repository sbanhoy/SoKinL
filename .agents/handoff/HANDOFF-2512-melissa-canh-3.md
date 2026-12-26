# Handoff 25/12/2026 13:40 (bản 3): Melissa, hiệu ứng ngoài chữ + chữ đã duyệt

Bản này đủ để làm tiếp; bản 2 (`HANDOFF-2512-melissa-hieu-ung-canh.md`) chỉ tra khi cần. G = `work/2026-12-24-chu-melissaorta/canh/`.

## Lời anh Long hôm nay (nguyên văn)
- «cào hết của melissa về là master editor luôn rồi. Ngoài chữ thì còn các hiệu ứng khác nữa nhỉ?» · «Em lấy tầm 500 video view cao và mới để học anh nghĩ là đủ rồi» · «Đừng lo hạn mức, anh còn 1 lượt reset và đang được x2 hạn mức» (lượt reset đó anh đã dùng)
- «Anh định dùng các hiệu ứng này mỗi khi anh cần làm video từ video raw anh gửi lên chứ không phải giới hạn mỗi nhà đất. Thậm chí minmal hoặc sau này là các video đi du lịch, đi chơi của anh cũng dùng được»
- «hạn mức tính lại lúc 18h:00 rồi em, vì anh mới reset tay mà»
- Về bộ gốc và nhái + 4 tờ kiểu chữ: «Anh thấy rất ưng vì làm rất giống»
- Về 4 tờ bảng 89 kiểu chữ (hình gốc của Melissa): «Mong kết quả cuối cùng em học được là sẽ học được hết nhé»
**Đích phần chữ = đủ 89/89 kiểu tự dựng được bằng tiếng Việt**, có mẫu động. Hiện 8 có mã, 12 mới dựng nhái, 69 mới có công thức. Kiểu nào kỹ thuật không làm được thì nói rõ, không tính là xong.
Anh chưa bảo commit hay push.

## Đã xong
- 500 video đủ (88 ở `../nguon`, 412 ở G/nhe), đo xong cả (G/do, G/do2; bỏ 1 video 821 giây, ghi ở loc/bo-qua-dai.txt). Không phiếu DSH nào còn chạy.
- 88 video cũ đọc xong: G/doc/<id>.json, 849 mục. Gom thành **191 họ**: G/gom/ho-{a,b,c}.json, bảng tra G/gom/BANG-HO.md. 95 họ máy tự làm từ clip bất kỳ, 24 cần tách người, 34 kẻ tay, 31 máy thật, 7 cần clip AI.
- Người gom chỉ đọc chữ mô tả, CHƯA mở khung gốc. Danh sách ranh giới phân vân: `phan_van` trong kết quả workflow, `~/.claude/projects/-Users-luongthanhvanlong-VScode-Content-Creater/d3d0ea09-f345-58ff-a48b-46d7efbac1c5/subagents/workflows/wf_93ca1262-a11/journal.jsonl`.
- 412 video mới lọc còn A 71 (G/doc2/chia-A.json, 5 nhóm) và 40 video B/C có nhiều mốc nhoè, loé (G/doc2/chia-BC.json, 3 nhóm).
- Chữ: cảnh 3, 4 trong `Mau.tsx` đã sửa, chép sang `ma/`, 17 test xanh; chưa render lại MP4.

## Việc tiếp
1. Chạy Workflow `scriptPath` = G/src/wf-doc2.js, args = {"chia": <nội dung chia-A.json>}. Chưa chạy lần nào. Kiểm: `python3 G/src/kiem_doc2.py G <id...>` (đã thử với bản cố ý hỏng, bắt được). Xong thì tới chia-BC.json. Chạm hạn mức thì chỉ chạy lại video thiếu file, không resume.
2. Nhập cái mới vào bảng họ, soi khung gốc các ca phân vân, kiểm chéo: người khác cố bác bỏ từng họ sắp dựng, đo lại số khung từ video gốc.
3. Ghi thư viện `assets/reusable/hieu-ung/premium/melissaorta/canh/<ten>.md` + mục lục + quy tắc nhịp dựng; thêm dòng ở `../README.md`, `assets/INDEX.md`, `map/`. Mỗi file: hợp loại clip nào, clip thô cần có gì, máy tự làm phần nào.
4. Dựng Remotion 6-8 họ dung_chung = 5, lam_bang = may, chưa có trong xưởng. Ứng viên theo số lần gặp: mirror-edge-whip-pan 54, overexposure-flash-decay 32, zoom-radial-blur-cut 28, motion-into-overexposed-landing 25, light-leak-burn 21, spin-vortex-blur-cut 15, color-drain-before-cut 9, photo-row-expands-to-grid 5, next-shot-peeks-through-panels 4, arm-swipe-whips-to-next-shot 2. Mã nhận clip bất kỳ qua tham số; đặt cạnh bản gốc để sửa số. Mẫu thử: người nói, ngoài trời, đồ vật. Render qua phiếu DSH, gửi anh bằng `bash tools/tg.sh file`, kèm cuộn chữ render lại.
5. Chữ: em đã hứa anh viết mã tiếng Việt cho 12 kiểu đã nhái (README có «thử NN» mà chưa «mã»), rồi tới 69 kiểu còn lại, đẹp trước. Anh nhắn tên kiểu nào thì làm kiểu đó trước.

## Luật cần nhớ
- Hạn mức 5 giờ mở lại 18:00. Mỗi workflow dưới 10 agent. Từ lúc anh reset (13:20) đã tiêu khoảng 2,4 triệu token cho agent.
- Trong minimal: luật của skills/minimal-talking-head thắng (UU-TIEN.md).
- Tải, đo hàng loạt, render: phiếu DSH. Trả khoá thư mục trước khi giao. Không chép logo, ảnh, clip của Melissa; khung hình không vào git.
- Ổ còn 8,5 GB. Xoá được khi anh gật: `../luoi2` 128 MB, G/do2 và G/nhe sau khi học xong.
- Chat trước: `session_01PeAP348cNEEojjTdyfRZiS`, lưu trữ khi đã IDLE; không lưu trữ chat khác.

## Cập nhật 18:45
- Lượt đọc A chạm trần lúc 13:44: xong 23/71 (kiểm đạt), 47 mục mới ngoài 191 họ, còn đáng đọc tiếp. Sau đó phiên đăng nhập hết hạn, đã dùng lại được.
- Lượt đó tốn 1,5 triệu token cho 23 video. Còn 48 video chia 2 lô, 3 người mỗi lô: G/doc2/chia-A-lo1.json, chia-A-lo2.json. wf-doc2.js đã sửa: effort medium, chỉ mở dải cho cái nghi là mới. Chạy từng lô, xem mức tiêu rồi mới chạy lô sau; chừa hạn mức cho anh Long nhắn.
- Mã chữ đang viết dở trong remotion/src/melissaorta/ (KinhVien, TiaSang, NeonDoi, kieu-mat, kieu-khoi...) do chat session_01PeAP33VZuwERfGpr2K8MHC.
