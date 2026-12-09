# Task: Sửa gốc lỗi dựng video — tầng studio (`sokinl-ai/app/**`)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=anh Long (qua Claude, lệnh 13/11/2026: "kit, core phải tạo ra video xuất sắc")
approved_at=2026-11-13T07:20+07:00
resource=normal
depends_on=c13-server
subagents=no
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=sokinl-ai/app/tools/draft-validate.mjs
write_scope=sokinl-ai/app/tools/draft-validate.test.mjs
write_scope=sokinl-ai/app/preflight.mjs
write_scope=sokinl-ai/app/preflight.test.mjs
write_scope=sokinl-ai/app/server.mjs
write_scope=sokinl-ai/app/jobs.mjs
write_scope=sokinl-ai/app/scheduler.mjs
write_scope=sokinl-ai/app/kits.mjs
write_scope=.agents/runs/c13-core-fix-a/**
qc=node --check sokinl-ai/app/server.mjs && node --check sokinl-ai/app/jobs.mjs && node --check sokinl-ai/app/scheduler.mjs && node --check sokinl-ai/app/kits.mjs && node --check sokinl-ai/app/preflight.mjs && node --check sokinl-ai/app/tools/simple-draft.mjs
qc=node --test sokinl-ai/app/tools/draft-validate.test.mjs
qc=node --test sokinl-ai/app/preflight.test.mjs sokinl-ai/app/jobs.test.mjs sokinl-ai/app/scheduler.test.mjs sokinl-ai/app/job-journal.test.mjs sokinl-ai/app/p0-guards.test.mjs sokinl-ai/app/error-map.test.mjs sokinl-ai/app/http-extras.test.mjs
qc=node --test sokinl-ai/app/tools/simple-draft-comic.test.mjs sokinl-ai/app/tools/poster.test.mjs
qc=bash tools/studio-ci/server-smoke.sh
-->

## Mục tiêu
Trong 14 ngày, 61/142 job dựng hỏng (43%); cả ca tự động 06h sáng nay và lần Claude tự dựng thử đêm qua đều hỏng. Báo cáo `.agents/reports/claude-2026-11-13/fail-analysis.md` + `.json` đã tìm ra 15 nhóm gốc. Task này sửa các nhóm nằm ở TẦNG STUDIO, sửa nhỏ nhất có hiệu quả, có test. Bản live KHÔNG bị ảnh hưởng tới khi Claude restart. Thiết kế đã duyệt: thi công thẳng, không brainstorming.

## Đọc trước
`.agents/reports/claude-2026-11-13/fail-analysis.json` (evidence nguyên văn từng nhóm) và log gốc mà nó trỏ tới. Mỗi sửa đổi phải bám một chữ ký lỗi có thật trong báo cáo; không sửa lan.

## Việc phải làm
1. **Nháp đúng khuôn của kit (nhóm 1, gồm lỗi ca 06h `storyboard.options = 0`)**: thêm `sokinl-ai/app/tools/draft-validate.mjs` — hàm thuần `validateDraft(kitId, script, storyboard)` → `{ ok, errors[], repaired, script, storyboard }`: kiểm khuôn tối thiểu theo từng kit mà báo cáo có lỗi thật (ít nhất: `option-compare` phải có 3–4 `options` đủ trường; `comic` chỉ được dùng scene type của kit comic, không lẫn type của farm như `hook/label/tips`; `english-learning` title ≤ giới hạn kit). Lỗi nào sửa được tất định thì tự sửa (cắt/đệm/đổi type về type hợp lệ gần nhất, cắt title) và ghi `repaired`; không sửa được thì trả lỗi tiếng Việt nói rõ thiếu gì. Gọi hàm này trong `simple-draft.mjs` ngay trước khi ghi file nháp, và trong đường `auto-build` của `server.mjs` trước bước dựng đầu tiên: nháp sai mà không tự sửa được → cho LLM viết lại nháp tối đa 1 lần kèm danh sách lỗi; vẫn sai → job `failed` ngay với thông báo dễ hiểu (không để tới render mới hỏng).
2. **`mkdir` trước khi ghi (nhóm 12)**: mọi chỗ quickstart/simple-draft ghi `data/script.json`, `data/storyboard.json`… phải tạo thư mục cha trước; tham số `path` undefined ở `quickstart-style` phải được kiểm và báo lỗi rõ thay vì ném TypeError.
3. **Môi trường tiến trình con (nhóm 6)**: `preflight.mjs` `envFor()` — đặt `npm_config_cache` vào một thư mục ghi được trong workspace (tái dùng thư mục cache sẵn có nếu có, không tạo cache mới ở `$HOME`), bảo đảm `PATH` của tiến trình con luôn có `/opt/homebrew/bin` (nơi có `ffprobe`, `ffmpeg`, `node`), không phụ thuộc PATH của launchd. Test trong `preflight.test.mjs`.
4. **Gate B không đọc snapshot cũ (nhóm 7)**: bước gate B của mọi kit trong `kits.mjs` phải chụp lại (`--capture` hoặc tương đương của kit đó) thay vì đọc `snapshots/` cũ; khi retry bước gate B thì chụp lại, không chạy y nguyên lệnh trên dữ liệu stale. Chỉ sửa lệnh của bước, không đổi thứ tự pipeline.
5. **Deliver thấy MP4 ở `out/` (nhóm 11)**: bước deliver/aiReview tìm MP4 ở cả `renders/*.mp4` và `out/*.mp4` (kit `review` ghi `out/review.mp4`); gọi review khi chưa có MP4 → trả lỗi rõ "chưa render", không tính là lỗi hệ thống.
6. **Chặn tiền điều kiện (nhóm 15)**: action `snapshots` khi chưa có `data/timeline.json` → trả 400 kèm gợi ý, không tạo job.
7. **Giọng đọc không tranh RAM (nhóm 5)**: bước `voice`/`vo` (TTS) xếp vào lớp `heavy` trong scheduler (hiện là `light`, tối đa 3 TTS song song trên máy 16 GB); ghi `freememMB` vào bản ghi job lúc bắt đầu và lúc lỗi.
8. **Đo cho đúng**: bản ghi job lưu `kit` (id kit của project) để `/api/eta` và thống kê theo kit dùng được; job bị người dùng huỷ ghi `state: "canceled"` tách khỏi `failed` (nếu chưa tách).
9. **Thử lại có nghĩa**: `runCmd` hiện retry y nguyên lệnh. Với lỗi đã biết là do dữ liệu stale (gate B stale, review cũ) thì retry phải kèm bước làm mới tương ứng; lỗi dữ liệu tất định (contrast, schema) thì KHÔNG retry mù. Chỉ làm nếu sửa được trong ≤ 40 dòng và có test; không thì ghi vào "việc còn lại".

## Không làm trong task này
- Không sửa script trong `~/.claude/skills/**` và `kits/**` (task `c13-core-fix-b` làm). Không nối auto-rescue vào luồng chính (rủi ro cao, để anh duyệt sau) — chỉ ghi đề xuất vào RESULT.
- Không sửa `sokinl-ai/web/**`, `http-extras.mjs`. `server.mjs` vừa được task `c13-server` sửa: giữ nguyên các đoạn đó, chỉ chèn thêm.
- Không restart dịch vụ, không dựng video thật trên cổng 4317.

## Acceptance
- [ ] 5 lệnh `qc=` pass (test cũ + mới xanh; smoke 4399 xanh).
- [ ] `draft-validate.test.mjs` có ca tái hiện đúng 3 lỗi thật: option-compare thiếu `options` (ca 06h 13/11), comic lẫn type của farm (10/11 và 12/11), ghi `script.json` khi chưa có thư mục. Mỗi ca: trước sửa fail, sau sửa pass.
- [ ] RESULT có bảng: nhóm lỗi → đã sửa ở file:hàm nào → test nào chứng minh → số job trong 14 ngày lẽ ra tránh được; và danh sách nhóm CHƯA sửa kèm lý do.

## Ràng buộc
- Không thêm thư viện. Không đổi API công khai. Không in bí mật. Thời gian tối đa 45 phút.
