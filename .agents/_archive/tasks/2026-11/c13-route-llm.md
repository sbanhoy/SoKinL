# Task: Bộ chọn kiểu video bằng DeepSeek (có dự phòng tất định) + bộ chấm 24 câu

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=normal
approved_by=anh Long (qua Claude, lệnh 13/11/2026: "tận dụng token của deepseek")
approved_at=2026-11-13T12:00+07:00
resource=normal
depends_on=c13-core-fix-c
subagents=no
write_scope=sokinl-ai/app/route-llm.mjs
write_scope=sokinl-ai/app/route-llm.test.mjs
write_scope=sokinl-ai/app/server.mjs
write_scope=tools/studio-ci/evals/**
write_scope=tools/studio-ci/known-debt.json
write_scope=.agents/runs/c13-route-llm/**
qc=node --check sokinl-ai/app/route-llm.mjs && node --check sokinl-ai/app/server.mjs
qc=node --test sokinl-ai/app/route-llm.test.mjs
qc=node --test sokinl-ai/app/http-extras.test.mjs sokinl-ai/app/jobs.test.mjs sokinl-ai/app/p0-guards.test.mjs sokinl-ai/app/tools/draft-validate.test.mjs sokinl-ai/app/tools/step-rescue.test.mjs
qc=bash tools/studio-ci/server-smoke.sh
qc=node tools/studio-ci/evals/route-eval.mjs --min 20
-->

## Mục tiêu
`POST /api/route {prompt}` hiện chọn kiểu bằng từ khoá (`routeRequest` trong `app/router.mjs`) và chọn sai câu thường gặp: "CapCut, Premiere hay AI editor cho người mới?" là câu SO SÁNH nhưng ra `tech` (vì dính chữ "AI"). Người dùng gõ một câu rồi studio dựng luôn, nên chọn sai kiểu là hỏng cả video. Task này cho DeepSeek chọn kiểu, giữ bộ từ khoá làm dự phòng, và có bộ chấm để đo. Thiết kế đã duyệt: thi công thẳng, không brainstorming.

## Việc phải làm
1. `sokinl-ai/app/route-llm.mjs`:
   - `buildRoutePrompt(prompt, kits, { hasFiles })`: prompt hệ thống tiếng Việt, liệt kê 41 kit (id · tên · dùng khi nào · cần ảnh hay không · độ dài) lấy từ registry `kits.mjs` (+ mô tả ngắn có sẵn trong registry; không bịa), yêu cầu trả DUY NHẤT một JSON `{"kit":"<id>","reason":"<≤ 20 từ tiếng Việt>","alt":"<id kit không cần ảnh gần nhất hoặc rỗng>"}`. Luật ghi rõ trong prompt: chọn theo VIỆC người dùng muốn (so sánh/chọn giữa nhiều thứ → `option-compare`; bán món hàng/sản phẩm → kit bán hàng dù chưa có ảnh; dạy tiếng Anh, sách, món ăn, bất động sản, tuyển dụng… → kit đúng việc), KHÔNG chọn theo một từ lẻ như "AI".
   - `parseRouteAnswer(text, validIds)`: lấy JSON đầu tiên trong câu trả lời, chỉ nhận `kit` thuộc `validIds`; sai → `null`.
   - `routeWithLlm(prompt, { hasFiles, callLlm, timeoutMs = 6000 })`: gọi LLM qua hàm `callLlm` được truyền vào (để test giả lập được); hết giờ/lỗi/trả sai → `null`. Cache RAM theo `(prompt chuẩn hoá, hasFiles)` 500 mục, 24 giờ.
   - Dùng lại đúng đường gọi LLM mà app đang dùng cho việc viết nháp/reviewer (`reviewer.mjs`, `preflight.envFor`, khoá trong `.agents/state/cmdcode.env`, model `deepseek/deepseek-v4.1-flash`): KHÔNG viết client mới nếu đã có hàm gọi sẵn; KHÔNG in khoá; không ghi khoá vào file nào.
2. `server.mjs`, nhánh `POST /api/route` có `prompt` (đoạn thêm ở task `c13-server`): thử `routeWithLlm` trước; có kết quả hợp lệ → dựng payload cùng DẠNG cũ `{ok, kit, style, reason, needAssets, missing, alternatives}` (style lấy từ `routeForKit(kit, prompt)` sẵn có; `needAssets` = kit đó cần ảnh VÀ `hasFiles` sai; `alternatives` đặt `alt` lên đầu nếu có) kèm `source:"llm"`; `null` → đường từ khoá cũ kèm `source:"rules"`. Biến môi trường `SOKINL_ROUTE_LLM=0` tắt LLM. Khi `SOKINL_SMOKE=1` không gọi LLM (smoke phải chạy được không cần mạng). Nhánh client cũ `{request, kit?}` giữ nguyên.
3. `tools/studio-ci/evals/route-cases.json` — dùng ĐÚNG 24 ca dưới đây (Claude chốt; `accept` là các kit được coi là đúng):
```json
[
 {"q":"CapCut, Premiere hay AI editor cho người mới?","accept":["option-compare"]},
 {"q":"Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu","accept":["tech","option-compare"]},
 {"q":"Con tôi nói I'm agree mỗi ngày","accept":["english-learning"]},
 {"q":"Nhà tôi bán mật ong rừng","accept":["farm","product-promo"]},
 {"q":"Shop tôi có 3 mẫu túi da mới, 199k","accept":["product-promo","product-launch"]},
 {"q":"Review căn 2PN Vinhomes Grand Park giá 2,4 tỷ","accept":["review","property"]},
 {"q":"Tuyển 2 nhân viên pha chế lương 9–12 triệu","accept":["hiring"]},
 {"q":"Kể chuyện Thánh Gióng cho bé 5 tuổi","accept":["kids-story"]},
 {"q":"Tóm tắt sách Đắc Nhân Tâm trong 60 giây","accept":["book-summary"]},
 {"q":"Công thức phở bò 3 bước","accept":["food-recipe"]},
 {"q":"Uống nước chanh buổi sáng có giảm cân không? Tin đồn hay sự thật","accept":["myth-busting"]},
 {"q":"Giới thiệu Đà Lạt 2 ngày 1 đêm","accept":["travel-spot"]},
 {"q":"Lộ trình học Python 4 tuần cho người mới","accept":["learning-path"]},
 {"q":"Giải thích định lý Pytago","accept":["math-formula","animated-lecture","whiteboard-draw"]},
 {"q":"Ra mắt app ghi chú mới của tôi, teaser 15 giây","accept":["product-launch","comic","saas-demo"]},
 {"q":"Demo phần mềm quản lý kho của công ty","accept":["saas-demo"]},
 {"q":"Tin tức: bão số 9 đổ bộ miền Trung","accept":["news-reel"]},
 {"q":"Vì sao giá vàng tăng? Giải thích cơ chế","accept":["life-problem","system-decode","niche-explainer","cinematic-explain","tech","animated-lecture"]},
 {"q":"Mở hộp iPhone 17","accept":["unboxing"]},
 {"q":"Luyện nghe tiếng Anh A2 5 câu chào hỏi","accept":["english-listening"]},
 {"q":"Câu nói truyền cảm hứng chạy theo nhạc","accept":["kinetic-type","beat-motion"]},
 {"q":"Giới thiệu bản thân tôi là kiến trúc sư, có website","accept":["profile-intro"]},
 {"q":"Quy trình xử lý đơn hàng tự động bằng AI thay vì làm tay","accept":["explainer","system-decode"]},
 {"q":"Lịch sử chiến thắng Điện Biên Phủ qua ảnh tư liệu","accept":["documentary","news-reel","paper-collage","woodcut-film"]}
]
```
4. `tools/studio-ci/evals/route-eval.mjs [--min N] [--rules-only] [--json tmp/ci/route-eval.json]`: chạy 24 ca qua CẢ hai đường — LLM thật (gọi thẳng hàm trong `route-llm.mjs`, không cần server) và từ khoá (`routeRequest`) — in bảng từng ca (câu · kit LLM · đúng/sai · kit từ khoá · đúng/sai), tổng điểm 2 đường, thời gian trung bình mỗi lần gọi LLM; exit ≠ 0 nếu điểm LLM < `--min`. Chạy tuần tự, mỗi ca tối đa 20 giây, không thử lại quá 1 lần. LLM không gọi được (thiếu khoá/mạng) → in rõ lý do và exit 2 (không tính là pass).
5. Test `route-llm.test.mjs` (`callLlm` giả): trả JSON đúng → nhận; trả văn bản lẫn JSON → vẫn lấy được; kit lạ → `null`; quá giờ → `null`; cache trả lần 2 không gọi lại.

## Acceptance
- [ ] 5 lệnh `qc=` pass. LLM đạt ≥ 20/24; nếu thấp hơn thì sửa PROMPT (không sửa bộ ca, không nới `--min`), tối đa 2 vòng; vẫn thấp → `status=failed` kèm bảng.
- [ ] RESULT dán bảng 24 ca (2 đường), điểm tổng, thời gian trung bình, và đoạn prompt hệ thống cuối cùng (không kèm khoá).

## Ràng buộc
- KHÔNG restart dịch vụ live (Claude restart sau khi nghiệm thu). `server.mjs` vừa được 3 task sửa: chỉ chèn thêm.
- Không thêm thư viện. Không in/ghi khoá. Tổng số lần gọi LLM cho cả task ≤ 120.
- Thời gian tối đa 40 phút.
