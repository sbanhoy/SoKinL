# Handoff 25/12/2026 12:50: Melissa, hiệu ứng NGOÀI chữ

## Lời anh Long hôm nay (nguyên văn)
- «Anh thấy mọi thứ đang làm rất ưng. Nên em tiếp tục phát huy nhé, cào hết của melissa về là master editor luôn rồi. Ngoài chữ thì còn các hiệu ứng khác nữa nhỉ?»
- «Đừng lo hạn mức, anh còn 1 lượt reset và đang được x2 hạn mức»
- «Em lấy tầm 500 video view cao và mới để học anh nghĩ là đủ rồi»
Anh chưa bảo commit hay push.

## Chữ: xong, anh ưng
Mẫu 8 kiểu đã gửi Telegram 12:35. Hai chỗ em tự hứa sửa cùng lượt sau: cảnh 4 «Sài Gòn» xám chìm trên nền xám; cảnh 3 chữ «i» của «cuối» bị tay che. Mã ở `work/2026-12-18-bylucus-kit/remotion/src/melissaorta/Mau.tsx`, sửa xong chép sang `assets/reusable/hieu-ung/premium/melissaorta/ma/`. Chi tiết: `HANDOFF-2512-chu-melissaorta.md`.

## Hiệu ứng cảnh: đang làm, mọi thứ ở `work/2026-12-24-chu-melissaorta/canh/` (gọi là G)
- Kênh có 1.020 video. `chon-500.tsv` = 88 đã có + 200 video từ 7/2025 + 212 video cũ view cao nhất; `du-phong.tsv` bù cho bài ảnh.
- `src/do_canh.py`: đo từng khung, in dải 12 khung liền nhau quanh mỗi mốc. Đã thử trên 1 video, đọc rất rõ.
- `doc/HUONG-DOC.md`: chuẩn ghi cho người đọc, 10 nhóm hiệu ứng.

## Đang chạy (DSH, tách rời khỏi chat)
| Phiếu | Việc | Xong khi |
|---|---|---|
| `mel-canh-do-2512` | đo 88 video | `.agents/runs/mel-canh-do-2512/finished`, G/do/xong.txt |
| `mel-canh-tai-2512` | tải 412 video 720p + tờ lọc, 40-90 phút, hạn 150 phút | `.agents/runs/mel-canh-tai-2512/finished`, G/loc/xong.txt |
Chờ và kiểm: `bash /tmp/mel-canh/cho.sh <phiếu>` chạy nền (chờ xong rồi gọi verify-task). Chết thì `~/claude-bridge/run-task.sh <phiếu>`; script bỏ qua file đã có.

## Việc tiếp
1. **Đọc 88 video** khi phiếu đo xanh: Workflow khoảng 8 agent đọc, chia đều theo số tờ, mỗi agent đọc `doc/HUONG-DOC.md`, `do/<id>.json`, `do/dai/<id>_*.jpg`, `../luoi2/<id>_*.jpg`; ghi `doc/<id>.json`. Trường: id, t (mọi mốc giây), nhom, ten, mo_ta, tung_khung, cach_lam, dau_hieu, so_khung, tieng, do_chac, diem. Video vlog (mức C trong `../soat/doc-tong.json`) chỉ cần lướt lưới.
2. **Lọc 412 video mới** bằng `loc/to/*.jpg` (7 video một tờ): chọn video có dựng thật, chạy `do_canh.py` cho số đó, đọc như bước 1.
3. **Gom kiểu trùng**, so với hiệu ứng đã có ở `skills/minimal-talking-head/skill_knowledge/hieu-ung/{a-roll,b-roll,chuyen-canh}` để không ghi lại cái đã có.
4. **Kiểm chéo:** người khác mở lại khung gốc, cố bác bỏ từng kiểu; đo lại số khung từ video gốc.
5. **Ghi thư viện:** `assets/reusable/hieu-ung/premium/melissaorta/canh/<ten-tieng-anh>.md` + mục lục + một file quy tắc dựng (nhịp cắt, mở đầu, tiếng). Thêm dòng ở `../README.md`, `assets/INDEX.md`, ghi chú `map/`.
6. **Dựng lại** 6-8 hiệu ứng đẹp nhất bằng Remotion, đặt cạnh bản gốc để sửa số; render qua phiếu DSH; gửi anh cuộn mẫu.
Trong lúc làm, báo anh ngắn; đo đèn context giữa chừng.

## Đã thấy sơ bộ (1 video `7719512846584876318`, chưa kiểm chéo)
- Quật máy giả giữa hai cảnh: khoảng 5 khung kéo và nhoè theo hướng, có khung lộ viền ảnh soi gương, cảnh sau vào to hơn khung, nhoè rồi co về trong 5-6 khung; phụ đề đứng yên và vẫn nét.
- Trong một cảnh: lùi máy mạnh khoảng 10 khung khi đổi cụm chữ. Có lần cảnh mất màu ngay trước cú quật (7,1 s).

## Luật cần nhớ
- Trên 3 agent cùng lúc thì phải anh gật; anh vừa nói đừng lo hạn mức và ultracode đang bật. Giữ dưới 10 agent mỗi workflow.
- Tải, đo hàng loạt, render: viết phiếu DSH. Trả khoá thư mục trước khi giao.
- Không chép logo, ảnh, clip của Melissa; khung hình chỉ để học, không vào git.
- Ổ đĩa còn khoảng 15 GB. `../luoi2/` 128 MB đang dùng để đọc, chưa xoá.
- `rm -f $BIEN/*` bị chặn; dùng `mktemp -d`.

## Chuyển chat
- Chat trước: `session_01PeAP33ZPbwDPJaRzBeJwVa`. Chat mới lưu trữ nó khi đã IDLE, rồi kiểm hai phiếu trên còn sống. Không lưu trữ chat khác.
- learn: `~/.claude/skills/learned/mo-hieu-ung-canh-bang-dai-khung.md`. Bộ nhớ: `melissa-500-video-hieu-ung-canh`.

## Cập nhật 13:05 (chat mới `d3d0ea09`)
- Chat trước đã lưu trữ. Phiếu `mel-canh-do-2512` xanh (88/88). Phiếu tải còn chạy.
- Sửa xong cảnh 3 và 4 trong `Mau.tsx` (đã chép sang `ma/`), mới soi khung tĩnh; chưa render lại MP4, gộp với lượt render hiệu ứng cảnh.
- Workflow đọc 88 video: run `wf_97e785f5-a2b`, chia ở G/doc/chia-88.json, kiểm bằng `python3 G/src/kiem_doc.py G`.

## Cập nhật 13:12: chạm hạn mức 5 giờ, mở lại 15:20
- Đã đọc 59/88 video (kiểm đạt). 3 người đọc chết vì hạn mức, còn 29 video, chia 4 nhóm ở G/doc/chia-con-lai.json.
- Chạy tiếp sau 15:20: Workflow scriptPath=G/src/wf-doc.js, args={"chia": <nội dung chia-con-lai.json>}. KHÔNG dùng resumeFromRunId (sẽ đọc lại cả nhóm đã xong).
- Tóm tắt của 5 người đọc xong: G/doc/tom-luot-1.json. Lượt đầu tốn 2,9 triệu token: 412 video mới phải lọc chặt trước khi đọc.

## Lời anh Long 25/12 chiều (nguyên văn), đổi hướng gom và dựng
«Anh định dùng các hiệu ứng này mỗi khi anh cần làm video từ video raw anh gửi lên chứ không phải giới hạn mỗi nhà đất. Thậm chí minmal hoặc sau này là các video đi du lịch, đi chơi của anh cũng dùng được»
Áp vào việc:
- Chọn 6-8 hiệu ứng để dựng theo độ dùng chung, không theo nhà đất. Hiệu ứng chỉ hợp nhà đất vẫn ghi thư viện, không ưu tiên dựng.
- Mỗi file `canh/<ten>.md` có thêm: hợp loại clip nào (người nói, du lịch, đi chơi, sản phẩm, nhà đất); clip thô cần có gì (tách người, cảnh rộng, máy đứng yên, hai cảnh nối nhau); phần nào máy tự làm, phần nào cần clip AI hay kẻ tay.
- Mã Remotion nhận clip bất kỳ qua tham số (clip, mốc giây, hướng, vị trí vật), không viết cứng chữ, địa điểm, màu của một video.
- Cuộn mẫu thử trên nhiều loại cảnh: người nói, ngoài trời/du lịch, đồ vật.
- Dùng trong minimal thì theo luật của skills/minimal-talking-head (minimal thắng hiệu ứng, UU-TIEN.md).

## Cập nhật 13:20
- Phiếu tải xanh: đủ 500 video (412 ở G/nhe, 59 tờ lọc ở G/loc/to).
- Đang chạy phiếu DSH `mel-canh-do2-2512`: đo 412 video vào G/do2 (script chay_do2.sh, kiểm kiem_do2.py). Xong thì dùng số đo + tờ lọc để chọn video đáng đọc; người đọc dùng do2/ thay cho do/.
- Hẹn 15:24 tự chạy tiếp 29 video còn lại (sau khi hạn mức mở).

## Cập nhật 13:30: anh Long đã reset tay hạn mức
- Khung 5 giờ mới, tính lại lúc 18:00. Đã xoá hẹn 15:24, chạy đọc 29 video ngay.

## Cập nhật 13:35
- Anh Long: «Anh thấy rất ưng vì làm rất giống» (bộ gốc và nhái + 4 tờ kiểu chữ gửi 7h sáng 25/12). Anh đã duyệt phần chữ.
- Đọc 88/88 xong. Đang gom họ (wf_93ca1262-a11, ra G/gom/ho-{a,b,c}.json, kiểm kiem_gom.py). Lọc 412: A 71, B 116, C 225 (G/loc/chon-*.tsv).
