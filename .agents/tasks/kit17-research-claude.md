# Task: Claude đồng tác giả research kit17 "Lộ trình học" (nền sáng xanh + lịch 12 tuần)

<!-- meta
mode=yolo
effort=high
model=claude-sonnet-5-5
role=plan
timeout_min=25
risk=normal
approved_by=anh
approved_at=2026-10-30T16:40+07:00
resource=normal
depends_on=
subagents=no
write_scope=.agents/reports/KIT17-RESEARCH-claude.md
qc=test -s .agents/reports/KIT17-RESEARCH-claude.md
qc=grep -q "^## 1. Phán quyết độc lập" .agents/reports/KIT17-RESEARCH-claude.md
qc=grep -q "^## 5. Script v3" .agents/reports/KIT17-RESEARCH-claude.md
qc=test $(wc -l < .agents/reports/KIT17-RESEARCH-claude.md) -le 300
qc=! grep -rqi "TODO\|lorem ipsum\|thành thạo sau" .agents/reports/KIT17-RESEARCH-claude.md
-->

## Mục tiêu

Anh Long (chủ workspace) **từ chối** kit "Lộ trình học" (slot 17) với 5 lý do: (1) nội dung rất cạn, (2) giao diện
tối đen không hợp việc học — cần xanh tươi sáng, (3) thiếu tạo động lực từ ban đầu, (4) thiếu truyền động lực
từng mốc thời gian, (5) lịch trình quá mỏng. Luật của anh: **research trước, chỉ code sau khi duyệt**.

DSH (lead, model yếu hơn bạn) đã viết một bản research + spec v2. Anh muốn **Claude tham gia viết** bản research
này với vai trò **đồng tác giả độc lập**: phản biện thẳng chỗ yếu, bổ sung phần thiếu, và viết lại chỗ đáng viết lại.
Bạn KHÔNG phải người duyệt cho vui — mục tiêu là bản research đủ dày để một worker code dựng video từ đó mà không
phải hỏi lại.

## Input (đọc hết, đây là nguồn sự thật)

1. `.agents/reports/KIT17-RESEARCH-1030.md` — bản của DSH: phán quyết 5 lỗi, research 4 mảng, spec v2
   (lịch 12 tuần, 3 mốc can-do, beat sheet 50s, script 133 từ, palette `edu-paper` đo contrast, acceptance).
2. Kit hiện tại: `sokinl-ai/kits/kit10-study-roadmap/` — `SKILL.md`, `brief.md`, `script.md`, `shotlist.md`,
   `captions.srt`, `engine/theme.css`, `engine/engine.js` (250 dòng), `engine/index.html`.
3. `.agents/reports/KIT17-RENDER-1030.md` — bản render hôm nay (PASS kỹ thuật, nhưng không có audio).
4. `.agents/state/kit-roadmap.md` + dòng promise slot 17 trong `sokinl-ai/web/studio-3d-live.html`
   (`grep -n "Lộ trình học" sokinl-ai/web/studio-3d-live.html`).
5. Ảnh mockup hướng mới: `.agents/reports/kit17-edu-paper-mockup.png` (nếu công cụ của bạn đọc được ảnh thì soi luôn).

## Việc phải làm — ghi ra `.agents/reports/KIT17-RESEARCH-claude.md`

Đúng 5 mục, tiêu đề chính xác như dưới (qc grep theo tiêu đề):

### `## 1. Phán quyết độc lập`
Tự đánh giá 5 lỗi anh Long nêu: lỗi nào đúng, lỗi nào anh nói chưa đủ (còn lỗi thứ 6, thứ 7?), và **chỗ nào bản
research của DSH sai/nông/thiếu căn cứ**. Không được chỉ khen. Mỗi ý phải trỏ vào file/dòng cụ thể.

### `## 2. Kiểm chứng claim trong bản DSH`
Bảng: claim của DSH → `GIỮ` / `SỬA` / `BỎ` → lý do 1 dòng. Bắt buộc rà ít nhất các claim sau (nếu chúng có trong bản DSH):
- Kim & Webb (2022) spaced practice: 48 thực nghiệm, N=3.411, 98 effect size;
- Gollwitzer & Sheeran (2006): 94 test, d=0,65;
- Progress principle: ~12.000 nhật ký, 238 người;
- Goal-gradient Kivetz 2006;
- Netflix 20 CPS / 42 ký tự, BBC 160–180 wpm / 37 ký tự;
- lỗi người Việt: âm cuối /s,z,l/ (nghiên cứu 4 người, đúng 25%), cụm phụ âm cuối, /θ/ /ð/, /s/–/z/ cuối (MDPI 2024);
- "caption hiện tại 11,2 CPS trung bình, đỉnh 16,2" — tự đo lại bằng script nếu cần:
  `python3 tools/srt-qc.py sokinl-ai/kits/kit10-study-roadmap/captions.srt` và/hoặc tự tính CPS từ file SRT;
- "50 giây cho 133 từ ở 2,66 từ/giây" — kiểm tra tốc độ đọc tiếng Việt có hợp lý không.
Nếu môi trường của bạn không có web, ghi rõ `[không kiểm chứng được tại đây]` — **tuyệt đối không bịa nguồn, không
bịa số**. Claim nào bạn thấy đúng nhưng không dẫn được nguồn thì ghi "kiến thức nền, cần dẫn nguồn trước khi đăng".

### `## 3. Bổ sung nội dung (phần DSH còn mỏng)`
Viết cụ thể, không nói chung:
- **Thiết kế chuỗi luyện**: 12 tuần, mỗi tuần 25'/ngày — chọn đoạn nghe thế nào, lặp bao nhiêu lần, khi nào sửa lỗi
  (ngay hay cuối tuần), interleaving (trộn kỹ năng) hay blocking, cách tăng độ khó mỗi chặng.
- **Phần bị bỏ trống**: 6 ngày đệm của "90 ngày = 12 tuần + 6 ngày" dùng làm gì; người vấp (bỏ 3–4 ngày) thì quay lại
  lộ trình thế nào; người đã có nền A2 thì vào tuần nào.
- **Động lực từng mốc**: viết lời thoại mẫu cho từng mốc (30/60/90) — thứ người xem *nghe thấy* và *thấy được*, không
  phải danh từ chung ("tự tin", "phản xạ").
- **Thiết kế màn hình**: cụ thể hoá layout 1080×1920 (vị trí, cỡ chữ, nhịp xuất hiện), cách thể hiện 12 tuần mà không
  rối, cách dùng màu xanh sao cho "sáng" chứ không "nhạt"; anh Long muốn **xanh tươi sáng** — nêu rõ sai khác với
  bảng màu `edu-paper` của DSH nếu bạn thấy cần.

### `## 4. Rủi ro và điều chưa chắc`
3–6 mục, mỗi mục kèm cách kiểm rẻ (lệnh/đo/ngưỡng). Gồm cả rủi ro thương hiệu: đổi look sáng cho một kit trong hệ
đang tối, có phá nhận diện SoKinL AI không; và rủi ro nội dung: hứa quá về kết quả 90 ngày.

### `## 5. Script v3`
Viết bản script tiếng Việt thay thế bản 133 từ của DSH nếu bạn thấy nó dở (hoặc nói rõ giữ nguyên + sửa những câu nào).
Ràng buộc: 45–55 giây khi đọc, **≤ 145 từ**, câu ngắn, xưng "bạn", mở bằng khoảnh khắc cụ thể, chốt bằng if-then
("tối nay, sau bữa cơm, 25 phút"), không hứa "thành thạo", không bán khóa học. Kèm `wc -w` bạn tự đếm.

## Ràng buộc cứng

- **Chỉ ghi đúng 1 file**: `.agents/reports/KIT17-RESEARCH-claude.md`. Không sửa kit, không sửa báo cáo của DSH,
  không sửa `sokinl-ai/**`, `AGENTS.md`, `~/.claude/**`.
- Tiếng Việt đúng dấu. Không bịa số liệu, nguồn, testimonial, giải thưởng.
- ≤ 300 dòng, không TODO, không "lorem".
- Kết thúc file bằng `## RESULT` ≤ 15 dòng: đã bổ sung gì, claim nào bị bác, script v3 dài bao nhiêu từ, còn gì chưa chắc.

## Acceptance

- [ ] File tồn tại, đủ 5 mục đúng tiêu đề, ≤ 300 dòng.
- [ ] Mục 2 có bảng claim với ít nhất 8 dòng, có ít nhất 1 claim bị `SỬA` hoặc `BỎ` (nếu mọi thứ đều GIỮ thì phải
      giải thích bằng chỗ bạn đã kiểm, không được nói "có vẻ đúng").
- [ ] Mục 3 có nội dung dùng được ngay (chuỗi luyện + layout + lời thoại mốc), không phải danh sách từ khoá.
- [ ] Mục 5 có script + số từ tự đếm, ≤ 145 từ.
- [ ] Không ghi file nào ngoài write_scope.
