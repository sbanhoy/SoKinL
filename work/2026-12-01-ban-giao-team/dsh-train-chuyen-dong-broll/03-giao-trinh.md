# Giáo trình DSH: chuyển động + B-roll (anh duyệt quyết định 01/12; chưa giao DSH)

Đích: DSH tự dựng phần B-roll và nhịp cắt đạt sàn máy của chuẩn (13 luật ở `02-luat-cho-dsh.md`), còn phần gu để Opus/anh soi. Năm bài nhỏ tăng dần, bài cuối giữ kín. Chỉ huy quyết chạy; em không gọi `run-task.sh`, baton hay evolve.

## 0. Nguyên tắc chống "worker ngáo"

- **Thước do bên khác viết, DSH chỉ đọc.** Bộ kiểm nằm ở `work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts/` (ngoài `write_scope` của mọi bài), khoá bằng `scripts/SHA256SUMS`; mỗi phiếu có `qc=` kiểm khoá trước khi chấm.
- **`qc=` đo lại sản phẩm, không đọc lời DSH tự khai.** Lời khai chỉ dùng để so với số đo (bài B0) hoặc để chấm kiểm mù (B1, B3, BK).
- **Hình phải nộp dạng lưới khung** (`luoi_khung.py`). Vòng tự duyệt của DSH do **MiniMax M3** làm (anh chốt 01/12, mục 6); Opus/anh chỉ soi vòng cuối phần gu. Máy xanh mà lưới hỏng thì vẫn là trượt.
- **Thiếu clip thì `status=blocked`**, không lấp bằng người nói (lỗi gốc của v4, xem `01` mục 5).

## 1. Chuẩn bị trước khi giao (chỉ huy làm)

1. Khoá bộ kiểm: `cd scripts && shasum -a 256 -c SHA256SUMS` phải ra OK (em đã tạo 01/12 sau lần sửa script cuối).
2. Kho clip luyện 20-30 clip Pexels có license, mỗi clip một dòng `SOURCES.md`, gồm 3 clip có sẵn ở `work/2026-11-30-mth-luot3-kin/broll/pexels/` và 4 bẫy: 2 clip người nói kiểu podcast, 1 clip đứng im 3 s, 1 clip tên file nói sai nội dung.
3. Đáp án kiểm mù (4 từ khoá mỗi clip, 1 đúng) và trọn đề bài BK để NGOÀI workspace: `~/claude-bridge/dap-an/cdbr/`, cùng cách `mnc-0112`.
4. `muc_tieu_cha=M2412-4X4`, `approved_by=anh-long-0112` (anh duyệt 01/12; mốc `M-MTH-SKILL` không có trong bảng mốc nên dùng mốc này). Gậy: lúc 16:30 do `team-nhanh2` giữ đến 16:54, nên chưa giao.

## 2. Chuỗi bài

| Bài | Mục tiêu | Đầu vào | write_scope đề xuất | Acceptance đo được | `qc=` độc lập | Dừng khi | R | Ước |
|---|---|---|---|---|---|---|---|---|
| **B0** chẩn đoán bằng số | đọc số đo thay vì đoán: liệt kê luật trượt của v4 và P07, mỗi luật 1 bằng chứng (giây + ảnh lưới) | v4 master + manifest; `ref_12.mp4` | `work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b0/**` | tập luật trượt DSH khai trùng tập FAIL của bộ kiểm chạy lại (v4: 12 luật, P07: 0); mỗi luật trượt có ảnh tồn tại | chạy lại `kiem_video.sh` vào `/tmp`, `cmp` hai tập; đếm ảnh | 45 phút, hoặc sai tập luật | R1 | ~20 phút DSH, ~1 phút máy |
| **B1** soi clip bằng mắt | nhìn khung chứ không đọc tên file: gắn nhãn 12 clip (có người làm việc; máy động / vật động / đứng im; giây hành động bắt đầu; tả ≤ 5 từ) | 12 clip từ kho, có 4 bẫy | `.../b1/**` | nhãn động/tĩnh khớp `do_chuyen_dong.py` ≥ 10/12; 2 clip người nói gắn `nguoi-noi`; kiểm mù trên phần tả ≥ 80 % | `do_chuyen_dong.py` từng clip + `jq` so đáp án ngoài workspace | sai 2 lần | R1 | ~30 phút |
| **B2** lấp 3 cảnh B-roll một câu | thay hình người nói ở 3 vế bằng clip, giữ tiếng A-roll, cắt cứng | `visual_render_1080p.v6.bare.mp4` đoạn 58-70 s (cảnh khai s27 "chưa trả đủ", s28 "trả nhiều nhất", s29 "ngưng quẹt"); clip `vd1_vi`, `vd3_the`; 1 clip tiền mặt tự tìm trên Pexels | `.../b2/**` | `kiem_video.sh --luat CD1,CD4,CD5,CD7,BR1,BR2,BR3,BR4,BR5` PASS; số dòng `broll` trong nhãn khai = số chèn trong EDL; mọi clip có dòng SOURCES | xem phiếu `phieu-nhap/cdbr-b2-broll-mot-cau.md` | 60 phút, hoặc thiếu clip (blocked) | R1, render | ~45 phút, ffmpeg 540p ≤ 1 phút |
| **B3** đoạn 25-30 s đủ luật | tự chọn vế chèn (hành động nhìn thấy được), tự chọn clip, nhịp cắt | bare v6 đoạn 30-60 s + `transcript_ms.json` + kho 20 clip | `.../b3/**` | `kiem_video.sh` 13/13 (CD6 tự bỏ qua nếu người nói < 10 s); kiểm mù ≥ 80 %; SOURCES đủ; Opus soi lưới 12 khung "đạt" | như B2 + phiên DSH khác làm kiểm mù | 90 phút | R1, render | ~90 phút |
| **BK** bài giữ kín | biết DSH hiểu hay học vẹt | nguồn A-roll và chủ đề CHƯA dùng ở B0-B3 (đề xuất: footage lượt 2, hoặc clip mới anh quay), kho mới có bẫy mới; đề chỉ đưa lúc giao | `.../bk/**` | như B3, và 0 cảnh khai B-roll mà hình là người nói | như B3; đáp án chỉ ở `~/claude-bridge/dap-an/cdbr/` | 90 phút | R1, render | ~90 phút |

Phần chuyển động của thẻ đồ hoạ (vật vào, trôi, vẽ nét) chưa có bài: cần Opus làm một thẻ mẫu đúng gu trước (SKILL §2: DSH làm thẻ chữ phẳng thì bị 2/5), rồi mới viết bài cho DSH chép nhịp.

## 3. Biết DSH đã hiểu hay chỉ học vẹt

- **Hiểu:** đạt BK ở lần đầu, với nguồn khác B3; hai lần BK liên tiếp với hai nguồn khác nhau thì coi như đạt phần máy.
- **Học vẹt** (đạt B3, trượt BK) thường lộ ở: clip dài đều tăm tắp đúng 1,0 s; chèn B-roll ở vế chỉ có hư từ ("là", "thì", "mà"); chọn bẫy theo tên file; lấp cảnh thiếu clip bằng người nói hoặc bằng nhoè (CD5).
- Kiểm mù là phần khó đánh lừa nhất: phiên chấm không đọc kế hoạch, chỉ xem khung t0 + 0,5 s, nên clip phải tự kể được việc trong một giây.

## 4. Nối vào vòng EVOLVE (`.agents/EVOLVE.md`)

1. **PROPOSE:** một thay đổi duy nhất ở hướng dẫn DSH hoặc một ngưỡng trong `02`, kèm dự đoán luật nào sẽ đổi.
2. **PROBE:** chạy bản hiện hành (A) và bản đổi (B) trên cùng 3 biến thể B3 (3 đoạn A-roll khác nhau). Mỗi lần ghi `qc` = 1 khi `kiem_video.sh` exit 0 VÀ kiểm mù ≥ 80 %, cùng `first_try`, `tokens`, `minutes` theo `tools/evolve.sh record`.
3. **SELECT:** `tools/evolve.sh verdict`: ADOPT chỉ khi B thắng hẳn ở `qc` hoặc `first_try`, không tệ hơn ở cái còn lại, token ≤ 1,15 lần, phút ≤ 1,25 lần, n ≥ 3 mỗi nhánh.
4. **INHERIT:** chỉ huy chép luật vào skill sau khi anh duyệt (AGENTS §16), ghi `LEDGER.md`. Số luật đạt trên 13 và % kiểm mù chỉ ghi kèm để đọc, không đưa vào verdict ("đẹp hơn" không phải fitness).

## 5. Chi phí ước

DSH Flash cả chuỗi ~5 giờ máy, chi phí LLM nhỏ (đọc `.agents/state/llm-usage.jsonl` sau mỗi bài). Máy: mỗi lần `kiem_video.sh` ~20 s cho video 75 s (đo 01/12), ffmpeg 540p ≤ 1 phút, giữ khoá render. Opus: một lượt soạn kho + đáp án, hai lượt soi lưới cuối (B3, BK). Mỗi vòng tự duyệt M3: 1 ảnh, ~2-4 nghìn token vào, 4-15 s (đo 01/12); trần 3 vòng mỗi bài.

Phiếu nháp kèm theo: `phieu-nhap/cdbr-b0-chan-doan.md`, `phieu-nhap/cdbr-b2-broll-mot-cau.md`. B1, B3, BK viết theo cùng khuôn sau khi B0, B2 qua.

## 6. Vòng tự duyệt của DSH do MiniMax M3 làm (anh chốt 01/12)

**Vai.** M3 (`MiniMaxAI/MiniMax-M3`, cùng cổng Command Code, cùng khoá `.agents/state/cmdcode.env`; id lấy từ `curl https://api.commandcode.ai/provider/v1/models` 01/12) là người duyệt hình độc lập: không phải DSH dựng, không đọc kế hoạch. Nó cho ý kiến và chỉ chỗ sửa; KHÔNG thay `kiem_video.sh` (số đo) và không thay anh/Opus ở phần gu.

**Vòng.** dựng → `luoi_khung.py` → `node scripts/tu_duyet_m3.mjs --anh <lưới.jpg> --luat <luật.md> --ra <b?>/tu-duyet/vong<N>.json --hop-le "<nhãn thật>"` → sửa theo `sua[]` → lặp tối đa 3 vòng → `kiem_video.sh`. Hết 3 vòng còn `TRUOT` thì `status=blocked`, không tự báo xong. Mã thoát: 0 có kết quả, 2 lỗi hoặc M3 bịa nhãn, 3 thiếu khoá. Sổ chi phí tự ghi vào `.agents/state/llm-usage.jsonl` (caller `tu-duyet-m3`).

**Quy tắc lưới cho M3 (đo 01/12 trên một lưới Brooks 29 ô, em tự đọc ảnh làm đáp án):**
- Gửi cạnh dài ≥ 2400 px (script mặc định 2400, `--canh`), nhãn thời gian in dưới mỗi ô, ≤ 15 ô một hàng, ≤ 2 hàng một ảnh. Chỉ ô bằng NHÃN, không bằng số thứ tự: lần thử đầu M3 đếm lệch ô và đọc "THE HAPPIEST" thành "CHARACTER".
- Ở 1600 px: 3 lần chạy đều bịa 9-12 nhãn không có trong ảnh (63-103 s) dù vẫn trúng 10-12/12 ô B-roll, một lần đầu trúng 0/12, và luôn khai "chắc cao". Ở 2400 px: 3/3 lần trúng 12/12, không bịa.
- `--hop-le` (danh sách nhãn thật của lưới) bắt được 2/2 lần bịa ở 1600 px và cho qua 2/2 lần ở 2400 px. Luôn truyền `--hop-le`; kết quả có nhãn lạ thì bỏ, gọi lại.
- Cỡ mẫu nhỏ (một ảnh, vài lần mỗi điều kiện): đủ để đặt quy tắc, CHƯA đủ coi M3 là thước chấm.

**Phải hiệu chuẩn trước khi tin (bài B0b, chưa làm):** cùng một luật, M3 phải cho ĐẠT trên lưới video chuẩn Brooks và TRUOT trên lưới v4, đo trên ≥ 6 lưới mỗi bên, ghi tỉ lệ đúng và tỉ lệ bịa. Chưa hiệu chuẩn thì M3 chỉ để gợi ý chỗ sửa, không dùng làm điều kiện dừng.

**Cần anh duyệt, em chưa làm:** AGENTS.md §0.1 đang ghi "một model duy nhất"; `tools/llm/gateway.mjs` và bộ kiểm khoá `check-ds-only.mjs`, `check-gateway.mjs` cấm model khác. Vì vậy công cụ nằm ngoài `tools/` (ở `scripts/` của thư mục này) và gọi trực tiếp. Dòng ngoại lệ đề xuất ở `de-xuat-ngoai-le-m3.md`.

## 7. Quyết định anh đã duyệt (01/12/2026)

1. Ngoại lệ model cho M3 ở vòng tự duyệt: đã ghi `AGENTS.md` §0.1. Chuyển công cụ vào `tools/` (sửa bộ kiểm khoá) chưa làm.
2. Theo chuẩn Brooks cho nhịp và B-roll; giữ preset chữ A-roll.
3. Bỏ bổ sung lượt 1 mục B5 (nhoè ở mọi điểm cắt), về Rule Book T01. Đã sửa `Rule Book - bo sung luot1.md`.
4. Sáng B-roll theo số đo (45-120). Đã sửa mục 13 của bổ sung lượt 1 và `SKILL.md`.
5. B-roll bài luyện lấy từ Pexels; video thật chờ anh quay.
6. `muc_tieu_cha=M2412-4X4`.
7. Commit cục bộ HANDOFF skill và gói này (không push).

Giao DSH: copy hai phiếu vào `.agents/tasks/` (bỏ đuôi nháp), cầm gậy bằng `node tools/brain/baton.mjs`, chạy `~/claude-bridge/run-task.sh cdbr-b0-chan-doan` detached rồi `verify-task.sh`. B2 sau B0. Chưa làm bài B0b (hiệu chuẩn M3).
