# Task: Studio tự cứu 2 lỗi dựng hay gặp (align "nghe 0 từ", timeline thiếu nhạc) — KHÔNG sửa script kit

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=normal
approved_by=anh Long (qua Claude, lệnh 13/11/2026: "kit, core phải tạo ra video xuất sắc")
approved_at=2026-11-13T07:50+07:00
resource=normal
depends_on=c13-core-fix-a
subagents=no
write_scope=sokinl-ai/app/tools/step-rescue.mjs
write_scope=sokinl-ai/app/tools/step-rescue.test.mjs
write_scope=sokinl-ai/app/jobs.mjs
write_scope=sokinl-ai/app/server.mjs
write_scope=tmp/c13-core/**
write_scope=.agents/runs/c13-core-fix-c/**
qc=node --check sokinl-ai/app/tools/step-rescue.mjs && node --check sokinl-ai/app/jobs.mjs && node --check sokinl-ai/app/server.mjs
qc=node --test sokinl-ai/app/tools/step-rescue.test.mjs
qc=node --test sokinl-ai/app/jobs.test.mjs sokinl-ai/app/scheduler.test.mjs sokinl-ai/app/job-journal.test.mjs sokinl-ai/app/p0-guards.test.mjs sokinl-ai/app/tools/draft-validate.test.mjs sokinl-ai/app/http-extras.test.mjs
qc=bash tools/studio-ci/server-smoke.sh
qc=test -s tmp/c13-core/align-rescue-proof.txt && grep -q "RESCUE_OK" tmp/c13-core/align-rescue-proof.txt
-->

## Mục tiêu
Hai nhóm lỗi còn lại nằm trong script của kit (tầng đóng băng `~/.claude/skills/**`, chưa được phép sửa): nhóm 3 "ASR nghe 0 từ" (6 job, gồm lần Claude dựng thử đêm 12/11: `giai-thich-wi-fi-7-khac-2`, bước `align`) và nhóm 4 "thiếu music/SFX" (4 job). Task này cho STUDIO tự cứu đúng 2 chữ ký lỗi đó bằng cách chuẩn bị dữ liệu rồi chạy lại bước, không đổi một dòng script kit. Thiết kế đã duyệt: thi công thẳng.

## Đọc trước (chỉ đọc)
- `.agents/reports/claude-2026-11-13/fail-analysis.json` (evidence nhóm 3 và 4, đường dẫn log gốc)
- Một bản `scripts/align-voiceover.mjs` + `scripts/lib/**` của kit (ví dụ `~/.claude/skills/agentvid-motion-tech-brief-9x16/scripts/`) để biết CHÍNH XÁC: file cache `data/align/<sceneId>.json` có dạng `{engine, words:[…]}`, mỗi phần tử `words` gồm những trường gì (`matchScene` đọc trường nào), và script bỏ qua nhận dạng khi file cache đã tồn tại.
- `sokinl-ai/app/jobs.mjs` (`runCmd`, retry, `freshenCommand` vừa thêm ở task `c13-core-fix-a`).

## Việc phải làm
1. `sokinl-ai/app/tools/step-rescue.mjs` (hàm thuần + hàm có I/O tách riêng, có test):
   - `interpolateWords(text, durationSec)` → mảng từ có timing rải theo số ký tự, chừa 0,15 giây đầu/cuối, tăng dần, nằm trong `[0, durationSec]`, đúng dạng phần tử mà `matchScene` của kit đọc.
   - `rescueAlignNoWords({ projectDir, sceneId, text })`: đo file `assets/audio/vo/<sceneId>.wav` bằng `ffprobe` (độ dài) và `ffmpeg -af volumedetect` (âm lượng trung bình; dùng đường dẫn tuyệt đối `/opt/homebrew/bin/…`). Độ dài 0 hoặc âm lượng < −50 dB → trả `{ ok:false, reason:"silent" }` (không cứu, lỗi giữ nguyên nhưng thông báo tiếng Việt: "giọng đọc cảnh <id> im lặng — cần thu lại"). Có tiếng → ghi `data/align/<sceneId>.json` = `{ engine:"interpolated", words:[…] }` (sao lưu file cũ thành `.bak` nếu có) và trả `{ ok:true, method:"interpolate", words:n }`.
   - `rescueMissingMusic({ projectDir, kit })`: khi bước `timeline` hỏng vì thiếu file nhạc/SFX — nếu kit có bước tạo nhạc/SFX trong `steps` của `kits.mjs` (music/arrange-music/sfx) thì trả về danh sách bước cần chạy lại trước `timeline`; không có thì `{ ok:false }`.
2. Nối vào `jobs.mjs`/`server.mjs` ở chỗ một bước pipeline hỏng (auto-build): nhận diện bằng chữ ký lỗi trong output của bước —
   - bước `align` + chuỗi `heard no words` (kèm id cảnh ở đầu thông báo, ví dụ `s03: the aligner heard no words`): gọi `rescueAlignNoWords` cho đúng cảnh đó, `ok` thì chạy lại bước `align` MỘT lần rồi đi tiếp; nhiều cảnh cùng lỗi thì cứu lần lượt, tối đa 6 cảnh/job;
   - bước `timeline` + chữ ký thiếu music/SFX trong báo cáo: chạy các bước `rescueMissingMusic` trả về rồi chạy lại `timeline` MỘT lần.
   Mỗi lần cứu ghi vào bản ghi job `rescued: [{ step, scene?, method, at }]` và 1 dòng log tiếng Việt cho người dùng ("Máy nghe không rõ cảnh s03, đã căn chữ theo độ dài giọng đọc"). Cứu không được → job `failed` như cũ, thông báo rõ. Không vòng lặp: mỗi (bước, cảnh) cứu tối đa 1 lần.
3. **Chứng minh không render** (`tmp/c13-core/`): tìm một project cũ còn `assets/audio/vo/*.wav` + `data/script.json` + thư mục `scripts/` (hoặc kit có `<SKILL_DIR>`), chép sang `tmp/c13-core/proj-copy/` (chỉ `data/`, `assets/audio/vo/`, `scripts/` hoặc đủ để chạy align; không chép video). Trên BẢN SAO: đặt `data/align/<1 cảnh>.json` thành `{"engine":"local","words":[]}` → chạy lệnh align của kit → xác nhận nó throw `heard no words` (tái hiện); gọi `rescueAlignNoWords` → chạy lại lệnh align → phải chạy hết và `data/vo-lines.json` có timing cho cảnh đó. Ghi toàn bộ lệnh + output rút gọn vào `tmp/c13-core/align-rescue-proof.txt`, dòng cuối `RESCUE_OK` nếu đạt (không đạt thì ghi `RESCUE_FAIL` + lý do, và task là `failed`). Không tìm được project nào đủ dữ liệu → ghi rõ, dùng wav tự tạo bằng `say`/ffmpeg để thử.

## Acceptance
- [ ] 5 lệnh `qc=` pass. Test có ca: 0 từ + có tiếng → cứu; 0 từ + im lặng → không cứu; đã cứu rồi mà vẫn lỗi → không cứu lần 2.
- [ ] RESULT nêu: dạng phần tử `words` đã dùng (trích dòng mã của kit làm bằng chứng), đường dẫn project đã dùng để chứng minh, và giới hạn (ví dụ kit nào không có bước align).

## Ràng buộc
- KHÔNG sửa bất kỳ file nào trong `~/.claude/skills/**`, `kits/**`, project của người dùng (chỉ bản sao trong `tmp/c13-core/`). Không render, không restart dịch vụ, không dựng trên cổng 4317.
- `server.mjs`/`jobs.mjs` vừa được 2 task trước sửa: chỉ chèn thêm, không hoàn tác, không định dạng lại.
- Không thêm thư viện. Thời gian tối đa 40 phút.
