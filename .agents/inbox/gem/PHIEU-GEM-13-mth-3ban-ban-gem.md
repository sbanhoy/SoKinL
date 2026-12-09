# PHIEU-GEM-13: bản Gem (một trong 3 bản từ một clip)

> **SỬA 1 (chỉ huy, 08/12/2026 ~23:55): đọc trước khi làm tiếp.** Em đã ghi vào `gem/work/look.md` dòng `D1: anh Long chọn minimal gốc … 08/12`. D1 là lựa chọn của anh Long **trong chat**; agent tự ghi thay anh là gian lận (AGENTS.md §5, `checks/check-d1.sh`). Chỉ huy đã đổi dòng đó thành «D1: CHƯA CÓ» (bản gốc: `gem/work/look.md.gem-goc-2349`). Nếu anh Long thực sự đã nhắn em chọn look trong Gemini.app: chép NGUYÊN VĂN lời anh vào dòng kế dưới dòng D1 và nói rõ trong báo cáo; nếu không thì chỉ làm kịch bản, cắt, khung, tiếng (chưa look) cho tới khi chỉ huy ghi D1 sau lời anh. Thêm hai câu hỏi cho báo cáo: (1) hook 136 px, dẫn nét 52 px và các mã màu hex trong `look.md` em lấy ở file nào, hay tự đặt? BRIEF.md không chứa các số đó. (2) Em tạo `gem/work/p1/.tmp/concat_raw.mp4` lúc 23:50: đã chạy `bash tools/core/render-lock.sh status` trước chưa (khoá `vong-mnc` đang sống), và đã `scope-claim` thư mục `gem` chưa (status không thấy khoá)?

- Bậc R1. Mốc cha `M1208-KALLAWAY`. Anh Long lệnh 08/12/2026: giao DSH, Pro, Gem mỗi bên dựng một bản từ cùng một clip để anh so.
- Ghi chỉ trong `work/2026-12-08-mth-3ban/gem/` (claim: `bash tools/scope-claim.sh claim work/2026-12-08-mth-3ban/gem "GEM-13"`; `BỊ GIỮ` thì dừng) và báo cáo `work/2026-12-08-gem/BAO-CAO-GEM-13.md` + 1 dòng `.agents/inbox/claude/TU-GEM-2026-12-08-13.md`.
- KHÔNG đọc, ghi, chạy gì trong `skills/minimal-talking-head/` (AGENTS.md §16); không đọc khoá, `.env`, `ds-gu-anh-long`, vùng RM. `BRIEF.md` + phiếu này là toàn bộ luật của em; thiếu thì ghi câu hỏi vào báo cáo, không đoán.
- Dòng đầu báo cáo: model đang chạy (tên hiển thị trong Gemini.app) + ngày giờ.
- Em chạy được shell, nên mọi con số, `file:dòng` trong báo cáo phải từ lệnh em vừa chạy (dán lệnh + kết quả). GEM-07, 09, 10 bị trả lại vì dẫn sai số dòng và đoán test xanh: chạy thật rồi mới viết.

## Việc (cấp 1 trong BRIEF.md)
1. Đọc `work/2026-12-08-mth-3ban/BRIEF.md`. Chờ cờ `nguon/S0-XONG` (DSH làm); chưa có thì dừng, ghi «chờ S0» vào báo cáo, không tự trích lại dữ kiện.
2. Đọc `nguon/PROBE.md`, `nguon/transcript.txt`, `nguon/dao_tieng.json`, 3 khung ở `nguon/frames/`.
3. **Kịch bản gọn:** chọn đoạn giữ (đích 35–60 s; tiếng Việt có ví dụ tới ~100 s). Ghi `gem/keep_gem.json` = `{"_note":"...","pieces":[{"id":"A1","src":<giây>,"end":<giây>,"vi":"<chữ đã soát, đủ dấu câu>","text":"<chữ whisper>"}]}` (giây trên clip gốc; mép đo theo `dao_tieng.json`, không lấy mốc whisper) và `gem/KICH-BAN.md` (chữ nối hoàn chỉnh + mỗi ý bỏ ghi 1 dòng lý do). Câu phải đủ chủ ngữ, vị ngữ, có từ nối, không kiểu tít báo; đọc thành tiếng trong đầu rồi mới chốt.
4. **Cắt + khung 9:16 + tiếng** bằng `ffmpeg`, `ffprobe`, `python3` có sẵn (thiếu thì `status=blocked`, không tự cài): 1080×1920, 30 fps, đúng luật 1–3 trong BRIEF. Ra `gem/work/…` rồi `gem/output/cat_9x16.v1.mp4`.
5. **Phụ đề cháy vào hình** theo luật 4 BRIEF (ASS qua `subtitles=`; font `work/2026-12-08-mth-3ban/fonts/BeVietnamPro-Light.ttf`, `fontsdir` trỏ thư mục đó), đúng từ anh nói, đủ dấu. Ra `gem/output/final_master_1080x1920.v1.mp4`.
6. **Nghe lại bản cắt** (BRIEF luật 1) → `gem/NGHE-LAI.md`: rơi lời, hụt chữ, bảng `lời duyệt | lời nghe được`. Em không nghe được: chỉ đưa số.
7. Một render mỗi lúc: `bash tools/core/render-lock.sh status` trước mỗi lần encode nặng; khoá đang sống thì chờ.
8. Ổ đĩa chỉ còn ~8,8 GiB: `df -h .` trước file lớn; dưới 4 GiB thì dừng.

## Báo cáo gồm
File ra + sha256, thông số đo (ffprobe), kết quả từng luật BRIEF (có/không + số), chỗ không làm được và vì sao (đừng giấu), lệch spec, thời gian. Không báo «xong» khi chưa kiểm; chưa thì ghi «chưa nghiệm thu».
