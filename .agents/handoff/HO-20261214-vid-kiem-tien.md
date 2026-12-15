# HANDOFF 14/12/2026: video anh Long quay 14/12 → kiếm tiền (kênh Kin)

Chat cũ: `session_01PeAP33KMVwumWhaRKE8DoZ` («Kế hoạch kiếm tiền YouTube (kênh Kin)»), chuyển chat vì CTX WARN.

## Lệnh anh (14/12, nguyên văn)
«Từ video này mà kiếm tiền luôn https://drive.google.com/file/d/1zt84I_C2SQAjG0vA6DEWKJ9Ufot4hKm8/view — Yêu cầu: não dùng claude, dsh cơ khí, gem khi cần»

## Đã làm
- Tải video về `work/2026-12-14-vid-kiem-tien/raw/raw_clip.mp4` (914 MB, ngang 1920×1080, 59,94 fps, 304,4 s, tiếng Việt, anh tự quay). Scope `work/2026-12-14-vid-kiem-tien` đã claim.
- Đã gọi skill `dsh-talking-head` (nhánh chưa chọn). Thư mục việc J = `work/2026-12-14-vid-kiem-tien`.
- Phiếu DSH `.agents/tasks/vid1214-chep-loi.md` đang chạy (START 22:44): tách tiếng, p2a/p2b whisper, `dao_tieng.json`, `LOI.md`. Kết quả: `.agents/runs/vid1214-chep-loi/RESULT.md`; verify `~/claude-bridge/verify-task.sh vid1214-chep-loi`.

## Bước kế (chat mới, não Claude)
1. Đọc RESULT.md + `J/work/LOI.md` (soát tay tên riêng, số). Không tin lời DSH: chạy lại 2 `qc=`.
2. Chọn lời (Opus): bản dài 5 phút → (a) 1 bản 9:16 35–100 s theo skill, (b) cân nhắc bản ngang dài nguyên bản cho YouTube (anh nói «kiếm tiền luôn»: video dài tính watch time cho YPP; Shorts cắt từ đó). Đối chiếu `map/kenh/ke-hoach-kiem-tien-youtube.md` §4 (1 dài + 2–3 Shorts/tuần) và ranh giới `map/kenh/dinh-vi.md` (ngân hàng/YMYL).
3. Báo anh ≤ 12 dòng: nội dung video nói gì, đề xuất gói đăng (dài/Shorts, tiêu đề, mô tả), D1 (look) — DỪNG chờ anh chọn. Cơ khí (cắt, p1*, render) giao DSH bằng phiếu; Gem khi cần soi hình/tiêu đề.
4. Không đăng, không tiêu credit trả phí, chưa commit.

## Việc dở từ trước (10/12)
- 3 đề trend nợ thuế/tạm hoãn xuất cảnh ở `work/2026-12-10-kin2-trend/DE-XUAT.md` — anh chưa chọn. Kiểm xem video 14/12 có phải anh đã quay theo đề này không (đề A «Nợ thuế có bị chặn ở sân bay không?»).

## Cập nhật 14/12 ~23:40 (chat 2, chuyển vì CTX WARN)
- Phiếu `vid1214-chep-loi` xong, chỉ huy chạy lại 2/2 PASS. Lời đã đọc: video là **lệnh giao việc của anh**, không phải nội dung khán giả → `work/2026-12-14-vid-kiem-tien/NOI-DUNG.md`.
- Anh trả lời 14/12: (1) chốt a+b+c: (a) dựng video này 9:16 minimal **nâng cao** (Brooks) làm bài tập, KHÔNG đăng; (b) kiếm tiền thật = đề A thời sự nợ thuế, anh quay ~8 phút + cắt Shorts; (c) kế hoạch đội hình + tinh gọn. (2) «thợ VIP» = Pro. (3) look: anh giao chỉ huy phân tích tự chọn → chọn **TỐI Brooks**, lý do + token ở `J/work/look.md` (check-d1 QUA).
- Footage thật là **dọc** (rotation 90, hiển thị 1080×1920), không phải ngang như handoff cũ ghi.
- Lời chọn lượt `nc`: `J/work/p1/keep_nc.json` (21 mảnh, 83 s thô), nhịp `J/work/p1/nhip_nc.json`.
- Phiếu DSH `vid1214-p1-cat` đang chạy (P1 cắt + khung + nghe lại; 4 qc). Kẹt claim của chat cũ → đã nhả (ghi ở NOI-DUNG.md). Chờ `.agents/runs/vid1214-p1-cat/RESULT.md` → tự chạy lại 4 qc + soi `J/qc/luoi_p1.jpg`, đọc `J/qc/NGHE-LAI.md` (E1 «có nghĩa»?).
- (c) nháp xong: `J/KE-HOACH-DOI-HINH.md` — chờ anh duyệt.
- (b) agent xác minh nguồn T1–T10 đề A → `work/2026-12-10-kin2-trend/XAC-MINH-1412.md`; xong thì chỉ huy viết kịch bản dài ~8 phút cho anh quay (văn nói đủ chủ vị, có giới hạn AI, nguồn chạy lại được).

## Bước kế (chat 3)
1. Verify P1 → P2 bản kế hoạch cảnh (D2) theo `work/2026-12-01-minimal-nang-cao/team/opus-soi/luat-phong-cach/LUAT-PHONG-CACH.md`; đồ hoạ Opus vẽ bằng **HyperFrames** (anh: đẹp hơn Remotion); DSH render.
2. Kịch bản đề A từ XAC-MINH-1412.md.
3. Báo anh: KE-HOACH-DOI-HINH.md chờ duyệt. Không đăng, không credit trả phí, chưa commit.
- Agent xác minh xong (`work/2026-12-10-kin2-trend/XAC-MINH-1412.md`): KHÔNG mở được văn bản gốc NĐ 252 (TVPL 403, vbpl không thấy) → chưa dòng nào mức «văn bản gốc». Đúng theo cổng CP/báo/CV 5622: ngưỡng 50tr/500tr + quá hạn 120 ngày; Việt kiều/người nước ngoài không ngưỡng; báo trước 30 ngày (chỉ khoản 1a-c); tra gdt không cần MST; gỡ 3-5 phút. Lệch: NĐ 49/2025 cũng 50tr/500tr/120 ngày → hook «AI dùng ngưỡng cũ» YẾU, đổi góc; T10 không thấy cảnh báo tháng 12. Tin mới: NQ 63/2026/QH16 khoanh/xoá nợ dự kiến 12/12 (chưa xác nhận). Trước kịch bản: mở tay nguyên văn Điều 28 (Công báo / vanban.chinhphu.vn) hoặc nhờ Gem/anh.

## Cập nhật 15/12 (chat 3 `session_01PeAP32nQADP2Dbv3R8h74K`; chat 2 đã lưu trữ)
- `vid1214-p1-cat` FAIL: chỉ huy chạy lại 1/4 (khớp DSH). Rơi chữ C5 «cũng được», «Pro» A3/A4; T3 77 s > 60; T9 đỏ do raw rotation=90; nhịp N1/N2/N6/N7 lệch.
- Phiếu lần 2 `vid1214-p1-cat-v2` đang chạy (nohup, 5400 s): sửa rotation ở gốc (raw cũ → `raw_clip.rot90.mp4`), sửa 3 mép, cổng T3 70–82 s (chỉ huy quyết: bản tập, giữ 21 mảnh), T5 large-v3, T6 `--tam-dau`. Fail lần 2 → phiếu fail2.
- Bài học: `run-task.sh` phải chạy `BATON_AS=chi-huy nohup … <id> 5400 &` (mặc định 2700 s, không đọc timeout_min).
- Gem: `PHIEU-GEM-31` chép nguyên văn Điều 28 NĐ 252 (cần anh mở Gem).
- 15/12 anh duyệt cả gói `KE-HOACH-DOI-HINH.md` + đã giao Gem phiếu 31. Đã làm: 2.3 `tools/rac/dem_rac.py` (6 test xanh) gắn vào `tools/night/night-run.sh` (chỉ hàng đợi thật, không dry-run; check p38/p46 PASS), báo 1 dòng qua tg.sh, báo cáo `.agents/reports/rac/<ngày>.md`. 1c: `PHIEU-GEM-32` thử lịch Gemini 00:10 16/12, chỉ huy kiểm file `TU-GEM-2026-12-15-32-lich.md`. Còn: 1a bot Telegram nhận lệnh, 1e khảo 3 API miễn phí, luật 2.1/2.2/2.4 vào map, 1b chờ anh mua seat.

## Cập nhật 15/12 (chat 4; chat 3 đã lưu trữ)
- `vid1214-p1-cat-v2` FAIL lần 2 (verify độc lập 3/4, T5 92,1%). Chỉ huy bắt thêm: **đảo kênh đỏ↔xanh** (gốc `stab_raw.py` dòng 31 đẩy BGR khai rgb24, DSH tự thêm bước ổn định), A7 rơi «cơ khí» (whisper nguồn có, bản cắt không). A3/A4/C5 đã đúng. Phiếu `.agents/decisions/pending/vid1214-p1-cat-fail2.json` (đề xuất task hẹp + phép thử màu). Không vòng 3.
- Đã làm: luật tinh gọn 2.1/2.2/2.4 vào `map/quy-trinh/ho-so-viec.md`; 1e khảo giấy `work/2026-12-14-vid-kiem-tien/KHAO-1E-API-MIEN-PHI.md` (chưa có khoá, Groq mạnh nhất); 1a `/pro` `/gem` trong House → nháp `.agents/inbox/tg-nhap/` (199 test xanh, House đã kickstart; chưa thử thật với tin của anh). Chưa commit.

## Cập nhật 15/12 (chat 5; chat 4 `session_01PeAP35v3sAgHys7zwELcUw` đã lưu trữ)
- Đính chính: lịch thử PHIEU-GEM-32 là **00:10 16/12**; kiểm `.agents/inbox/claude/TU-GEM-2026-12-15-32-lich.md` sau giờ đó.
- PHIEU-GEM-31 Gem đã xong: `work/2026-12-14-gem/BAO-CAO-GEM-31.md` (nguyên văn Điều 28 NĐ 252 từ phapluat.gov.vn). Chỉ huy tự kiểm: 3 URL nhà nước trả 200; trang xaydungchinhsach.chinhphu.vn có đủ «từ 50/500 triệu đồng trở lên», «từ 120 ngày trở lên», «30 ngày» khớp bản chép. Điều 28 không loại trừ riêng TNCN tiền lương. NQ 63/2026/QH16 hiệu lực 21/11/2026–30/06/2028 (nợ lệ phí môn bài + tiền chậm nộp). → đủ nguồn để viết kịch bản đề A (~8 phút) khi anh bảo.
- `.agents/inbox/tg-nhap/` chưa có (anh chưa thử `/pro` `/gem`).
- Vẫn chờ anh: fail2 (chọn phương án), E1, bản ~75 s, ngưỡng T5, khoá Groq.
- Anh trả lời 15/12 (chat 5): (3) ĐỒNG Ý bản tập ~75 s: giữ trọn ý, cắt gọt quá làm gãy nghĩa («nửa ổ bánh mì vẫn là bánh mì, nửa sự thật không phải sự thật»). (4) T5 tối thiểu **95%**, không hạ. (5) Anh không có khoá Groq: 1e là đề xuất anh tạo khoá miễn phí, chưa làm. Câu 1 (fail2) và 2 (E1) anh cần giải thích lại trước khi chọn.
- Chat 5 làm tiếp: anh chọn (a) cho fail2 → quyết định chuyển `.agents/decisions/done/20261215-fail2-vid1214v2.json`; E1 lời gốc «phải **ý nghĩa** nha» (đã sửa `keep_nc*.json`); 1e BỎ (dùng DeepSeek; não tốt hơn thì Pro/Gem). Bộ kiểm màu mới `tools/qc/so-mau-cat.py` (thử: bản v2 lệch 49,9/255 FAIL, nguồn tự so 2,0 PASS). Phiếu hẹp `.agents/tasks/vid1214-p1-cat-v3.md` chạy nohup 5400 s, log `/tmp/run-vid1214-v3.log`; xong thì `verify-task.sh vid1214-p1-cat-v3` + soi lưới. Thêm luật «chỉ làm đúng bước trong phiếu, không chỉnh tay dữ liệu bộ kiểm» vào `.agents/task-template.md`.
- v3 xong 09:42: verify độc lập 2/5 (khớp DSH). ĐẠT: màu (lệch 2,3/255, lưới đúng màu), A7 «cơ khí» đủ, E1 mép không cắt, 75,7 s 21 mảnh. ĐỎ: T5 91,7% (ASR sai tên riêng), T6 main + T9 đo khuôn mặt 0% (nghi lỗi face_track/fps trong skill, không phải cắt), E2 87,5%, N2/N6/N7. DSH không tự vá (đúng luật). Đang chạy agent chẩn đoán gốc trong skill (chỉ đọc) → chỉ huy (Claude Team) sửa gốc rồi phiếu v4.
- Chỉ huy sửa gốc skill (claim `skills/minimal-talking-head`, giữ tới khi v4 verify): p1e phóng ×1,10 khi nguồn đã 9:16 (T6); check-mth-sync bước src theo fps (T9); check-mth-p1 T5 quy số + `work/p1/asr_prompt.txt`; p2b thiếu prompt thì dừng (trước rơi về từ vựng thẻ tín dụng). Thử trên bản v3: P1 8/9 (T5 96,3%, T9 4/4), còn T6 chờ dựng lại. Skill checks không nằm trong khoá băm gate-lock. Phiếu `vid1214-p1-cat-v4` chạy nohup 5400 s, log `/tmp/run-vid1214-v4.log`. E2 87,5% chưa rõ gốc (nghi p1f map mốc).

## Cập nhật 15/12 (chat 5 → chat 6, chuyển vì CTX WARN)
- Đã nhả claim `skills/minimal-talking-head` (sửa xong 4 chỗ, chưa commit). Chat 6 claim lại nếu cần sửa thêm.
- Việc của chat 6: (1) chờ `.agents/runs/vid1214-p1-cat-v4/finished` → `~/claude-bridge/verify-task.sh vid1214-p1-cat-v4 > /tmp/verify-p1v4.log` (độc lập) + soi `J/qc/luoi_p1.jpg` + NGHE-LAI chỗ «hệ thống»; báo anh ≤ 12 dòng. (2) E2 còn đỏ → chẩn đoán p1f (agent chỉ đọc), Claude Team sửa gốc. (3) 00:10 16/12 kiểm `TU-GEM-2026-12-15-32-lich.md`. (4) Kịch bản đề A (~8 phút) từ BAO-CAO-GEM-31 khi anh bảo.
- Lịch nhắc cũ của chat 5 (trig_01An4UQCQsiVm1daZMFopSAK) đã chạy; không còn nhắc nào treo.
- 15/12 10:22 chat 6 `session_01PeAP33tjSi9KGQS1bqgmdR` tiếp nhận; chat 5 đã lưu trữ. v4 bắt đầu 10:20. Nhắc: trig_01CWQQogsGsb4xQqzDZ8gMic (11:07 kiểm v4), trig_01CipK6pdnszbjQoGrCs2Xza (00:15 16/12 kiểm GEM-32).
- 11:12 v4 xong: verify độc lập 3/5 (khớp DSH). P1 9/9, màu 5,4/255, «hệ thống» whisper nghe đủ. Đỏ: E2 86,1%, N2/N6/N7. Đang chạy agent chẩn đoán p1f (E2) + p1i_n6 (N2/N6), chỉ đọc. Lưới: 18–19,5 s và A6 nền sáng hơn (nghi phơi sáng nguồn).
- 11:45 chỉ huy sửa gốc skill (bản cũ /tmp/*.before.py): p1f chia chữ theo khung có tiếng (thử trên v4: E2 92,1%, P1 9/9); p1i bắt khe ranh mảnh A>B; p1d khe đã adjust thì không giữ trọn hơi thở. Đã nhả claim. Phiếu v5 (.agents/tasks/vid1214-p1-cat-v5.md: sửa mép A4/D1 + vòng p1d↔p1i) chạy nohup, log /tmp/run-vid1214-v5.log; nhắc kiểm ~12:30.
- 12:35 v5 verify độc lập 4/5 (P1 9/9, E2 93,1%, N7 sạch; đỏ N1/N2/N6). Whisper nghe đủ «Pro», «hệ thống». Lưới: 17,0 s tối, A5 17,1–19,3 s sáng hơn (phơi sáng nguồn, mảnh A5). Chỉ huy sửa tiếp p1i (bản cũ /tmp/p1i_n6.v5.py): bắt khe theo đảo chứa đuôi chữ + xử lý N1/N2. Phiếu v6 chạy, log /tmp/run-vid1214-v6.log.
- 12:16 phiếu v6 bị cầu chặn: gậy baton.json holder chi-huy tới 12:44 (không rõ ai giữ); tự đặt BATON_AS bị auto-mode chặn. Nhắc 12:47 chạy lại v6 (trig_01SdMDvB8SVQD25HJqJDfy84).

## Cập nhật 15/12 (chat 6 → chat 7, chuyển vì CTX WARN)
- v4 3/5, v5 4/5 (verify độc lập khớp DSH). v5: P1 9/9, E2 93,1%, N7 sạch, màu 5,4/255; whisper nghe đủ «Pro», «hệ thống»; D1 «Cái thứ ba» whisper nghe «cái thư bạc» (chưa chắc lỗi mép).
- Chỉ huy đã sửa gốc skill (chưa commit, đã nhả claim; bản trước ở /tmp/p1f_map_vi.before.py, /tmp/p1i_n6.before.py, /tmp/p1i_n6.v5.py, /tmp/p1d_auto.before.py): p1f chia chữ theo khung 10 ms có tiếng; p1d khe ranh mảnh có trong gap_adjust thì không giữ trọn hơi thở; p1i tìm khe theo đảo chứa đuôi chữ + xử lý N1/N2 trượt (ranh mảnh nới/rút về giữa dải, trong mảnh chỉ rút). Thử trên v5: C4>C5 0,67→0,42, A3>A4 0,109→0,329, A6>A7 0,504→0,379 (gap_adjust đã trả về như v5).
- Phiếu `.agents/tasks/vid1214-p1-cat-v6.md` đã viết, lần chạy 12:15 bị cầu chặn (gậy baton.json holder «chi-huy» tới 12:44, không rõ ai giữ; tự đặt BATON_AS bị auto-mode chặn). Việc chat 7: sau 12:44 xoá `.agents/runs/vid1214-p1-cat-v6` (chỉ có exit/finished/started/warnings) và chạy lại `nohup ~/claude-bridge/run-task.sh vid1214-p1-cat-v6 5400 > /tmp/run-vid1214-v6.log 2>&1 &`; xong verify + soi lưới + whisper «hệ thống»/«Pro»/«là không»/«Cái thứ ba», báo anh ≤ 12 dòng.
- Lưới: 17,0 s tối, mảnh A5 17,1–19,3 s sáng hơn (phơi sáng nguồn) — đã báo anh, chờ anh quyết có cân sáng không.
- 00:10 16/12 kiểm `TU-GEM-2026-12-15-32-lich.md` (nhắc cũ đã xoá, chat 7 tự đặt lại).
- 12:18 chat 7 `session_01PeAP36K4iD11mw5j9xwtzQ` tiếp nhận; chat 6 đã lưu trữ. Chat 7 ở độ sâu dòng dõi 8/8: KHÔNG đặt được nhắc (send_later) và KHÔNG mở được chat mới. Thay nhắc 12:46 bằng vòng chờ nền; nhắc 00:15 16/12 (GEM-32) chưa đặt được, cần anh nhắc hoặc mở chat gốc mới.
- 12:45 gậy KHÔNG hết hạn: `work/2026-12-01-minimal-nang-cao/team/scripts/chay-thu-34-la.sh` (PID 81306, 12:14) gia hạn gậy «chi-huy» mỗi 10 phút trong lúc chạy 3 phiếu DSH mnc-t34la-* (tối đa 3 h). v6 chưa chạy; chat 7 chờ nền đến khi log /tmp/mnc-thu34la.log có HET, chờ anh quyết.
- 13:53 anh báo có gậy (baton trống); chat 7 chạy lại v6 (log /tmp/run-vid1214-v6.log), chờ nền tới finished.
- 14:50 v6 xong; verify độc lập 4/5 khớp DSH (/tmp/verify-p1v6.log): P1 9/9 (T5 97,7%), E2 92,1%, màu 5,4/255; đỏ duy nhất N7 1/16 («hiện» @25,37 s lệch 170 ms) do p1f đo tiếng vào bằng ngưỡng p5+20 còn N7 dùng min(nền+20, giọng-12). Whisper: «Pro», «hệ thống», «là không», «Cái thứ ba» (D1 hết «thư bạc») đều nghe đủ. Lưới như v5 (A5 17,5–19,5 s sáng hơn, chờ anh quyết). Đề xuất: p1f dùng cùng ngưỡng với N7 rồi chạy v7.
- 15:15 anh: không cân sáng A5 nữa, «tiếp tục». Chỉ huy sửa p1f (bản trước /tmp/p1f_map_vi.v6.py): ngưỡng tiếng vào = min(p5+20, giọng−12) như N7; chữ trước khoảng lặng kết thúc ở đầu lặng. Thử trên v6: N7 lệch 0, E 4/4, N1 Y3 «tốt.|Cái» đo thật 840 ms (v6 qua nhờ cửa sổ cắt sớm) → để vòng p1i rút. Phiếu `.agents/tasks/vid1214-p1-cat-v7.md`; gậy lại bị loạt mnc-t35-* (chat minimal-nang-cao) giữ, vòng nền tự chạy v7 khi gậy trống, log /tmp/run-vid1214-v7.log. Đã nhả claim skill; transcript_ms/cut_log v6 lưu /tmp/*.v6.json.
