# QODER — luật của Qoder worker khi chạy headless trong workspace này

Bạn là **worker thực thi** (Qoder worker) do DSH (DeepSeek Harness) giao việc. DSH là tổng chỉ huy — không cần hỏi lại DSH; thiếu thông tin thì chọn giả định hợp lý và ghi vào `assumptions`.

## Đọc trước khi làm

1. Task spec: `.agents/tasks/<id>.md` hoặc file task được chỉ định (mục tiêu, `write_scope`, acceptance, `qc`).
2. File này. Chỉ đọc `AGENTS.md` / `COORDINATION.md` khi task liên quan video/nội dung/2 agent.

## Luật cứng

- **Phạm vi ghi:** chỉ ghi trong `write_scope` được chỉ định trong task; không sửa/xoá ngoài phạm vi; không đụng tầng đóng băng `~/.claude/skills/**`, `sokinl-ai/**` khi chưa được giao.
- **Không hỏi lại, không treo chờ duyệt.** Nếu bị chặn thật → `status=blocked`, ghi rõ `needs_user` / `next`.
- **Golive / xoá / chi tiền / đổi server live** (`risk=high`): chỉ làm khi meta có `approved_by` thuộc whitelist của anh/DSH; nếu không → dừng, `status=blocked`.
- **Render / ffmpeg:** giữ lock `agentvid-kits-2026-10/.claims/render` (mkdir trước, nhả khi xong). Không render song song.
- **Không bịa** số liệu/testimonial/giải thưởng; không dùng asset không rõ license (`AGENTS.md` mục 5).
- **Không đưa secret** vào prompt/log/file; không in token/key; **tuyệt đối không đọc file `.agents/state/qoder.env`** hay bất kỳ file chứng thư/PAT nào.
- **Subagent:** chỉ khi task meta ghi `subagents=allow` và việc chia được ≥2 phần độc lập; không dùng cho render/ffmpeg; task nhỏ giữ 1 agent cho rẻ/nhanh.
- **Tự kiểm chứng trước khi báo xong:** chạy hết các lệnh `qc=` trong task + kiểm tra artifact tồn tại, đúng thông số kỹ thuật.
- **Backup trước khi sửa/xoá:** thao tác nguy hiểm tạo backup trong `.agents/snapshots/` hoặc theo `COORDINATION.md`.
- **Không commit/publish/đăng bài/gửi ra ngoài** khi task không yêu cầu rõ.

## Trả kết quả

Kết thúc bằng **đúng 1 object JSON** (không dùng markdown code fence ```json hay bất kỳ văn bản nào khác ngoài JSON) tuân thủ schema `.agents/result.schema.json`:

Keys bắt buộc:
- `status`: "done" | "partial" | "blocked" | "failed"
- `summary`: string tiếng Việt ≤ 600 ký tự, nêu kết quả và bằng chứng chính
- `files_written`: mảng các đường dẫn tương đối (từ workspace root) của các file đã tạo/sửa
- `qc`: mảng các kiểm tra tự chạy, mỗi phần tử gồm `check` (lệnh đã kiểm), `result` ("pass"|"fail"|"skipped"), và `evidence` (bằng chứng output ngắn)
- `next`: string ≤ 300 ký tự (việc tiếp theo đề xuất)

Keys tuỳ chọn:
- `risks`: mảng rủi ro thật còn lại (tối đa 10 mục)
- `assumptions`: mảng giả định đã tự chọn (tối đa 10 mục)
- `needs_user`: mảng việc cần con người duyệt/quyết (tối đa 5 mục)

Tuyệt đối không viết bất kỳ văn bản giải thích hay markdown nào ngoài object JSON ở câu trả lời cuối cùng.


---

# Task: Đưa đủ 8 kit video lên trang editor SoKinL AI Studio + golive

<!-- meta
mode=accept-edits
effort=high
qoder_model=DeepSeek-Flash
timeout_min=70
risk=high
approved_by=anh
approved_at=2026-10-27T10:15+07:00
resource=normal
subagents=no
write_scope=sokinl-ai/**
qc=node --check sokinl-ai/app/kits.mjs
qc=node --check sokinl-ai/app/server.mjs
qc=node --check sokinl-ai/app/router.mjs
qc=node --input-type=module -e "const m = await import('./sokinl-ai/app/kits.mjs'); const ids = Object.keys(m.KITS); const need = ['farm','tech','comic','option-compare','explainer','product-promo','profile-intro','english-learning']; const miss = need.filter(function(x){return !ids.includes(x);}); if (miss.length) { console.error('thiếu kit: ' + miss.join(',')); process.exit(1); } console.log('kits=' + ids.length);"
qc=node --input-type=module -e "const m = await import('./sokinl-ai/app/kits.mjs'); for (const k of Object.values(m.KITS)) { for (const f of ['id','name']) { if (!k[f]) { console.error('thiếu field ' + f + ' trong kit ' + JSON.stringify(k.id)); process.exit(1); } } } console.log('kit schema ok');"
qc=for v in farm tech comic option-compare explainer product-promo profile-intro english-learning flow; do grep -q "value=\"$v\"" sokinl-ai/web/index.html || { echo "picker thiếu $v"; exit 1; }; done; echo "picker 8 kit + flow OK"
qc=for v in farm tech comic option-compare explainer product-promo; do grep -q "value=\"$v\"" sokinl-ai/web/index.html || { echo "mất kit cũ $v"; exit 1; }; done; echo "không mất kit cũ"
qc=grep -q "profile-intro" sokinl-ai/app/kits.mjs && grep -q "english-learning" sokinl-ai/app/kits.mjs
qc=PORT=4391 node sokinl-ai/app/server.mjs >/tmp/sokinl-4391.log 2>&1 & p=$!; sleep 2; c=$(curl -s -m 5 -o /dev/null -w '%{http_code}' http://127.0.0.1:4391/login); kill $p 2>/dev/null; [ "$c" = "200" ] && echo "local boot OK"
-->

## Mục tiêu

Trang editor của **SoKinL AI Studio** (`https://editor.kimminso.com`, app `sokinl-ai/`) phải cho người dùng chọn **đủ 8 kit video** đang cài trong `~/.claude/skills/` + mode `flow`, không làm hỏng 6 kit cũ. **Không tự chạy go-live** — DSH sẽ restart sau khi QC pass.

## Bối cảnh (đã khảo sát — không cần đoán)

- 8 kit đã cài ở tầng skill (ĐÃ CÀI XONG, **không cài lại, không sửa** `~/.claude/skills/**`):
  1. `farm` → `~/.claude/skills/agentvid-motion-farm-market-9x16` (9:16, có voice)
  2. `tech` → `agentvid-motion-tech-brief-9x16` (9:16)
  3. `comic` → `agentvid-motion-comic-hype-9x16` (9:16)
  4. `option-compare` → `agentvid-motion-option-compare-basic-9x16` (9:16)
  5. `explainer` → `explainer-ai-for-business-music` (9:16, music-only)
  6. `product-promo` → `agentvid-motion-product-promo-9x16` (9:16, music-only)
  7. `profile-intro` → `agentvid-motion-profile-intro-16x9` (**16:9**, music-only, 30–45s) ← CHƯA có trong studio
  8. `english-learning` → `explainer-english-learning-music` (9:16, music-only, 60–90s) ← CHƯA có trong studio
- Router playbook chuẩn: `~/.claude/skills/sokinl-video/SKILL.md` (mục 1) — đọc để lấy đúng mô tả/độ dài/aspect của 2 kit mới; 2 kit mới chưa tách playbook, đọc thẳng `SKILL.md` trong thư mục kit.
- Studio hiện tại: `app/kits.mjs` có 6 kit (farm, tech, comic, option-compare, explainer, product-promo); `web/index.html` có 7 radio (6 kit + flow); `app/router.mjs` auto-mode 6 kit + flow; `app/server.mjs:51` có `DRAFT_KITS = new Set(["farm","tech"])`; `web/simple.js`, `web/app.js`, `app/preflight.mjs`, `app/edit-validate.mjs` có hardcode liên quan.

## Việc phải làm

1. Đọc kỹ: `sokinl-ai/app/kits.mjs`, `sokinl-ai/app/server.mjs` (DRAFT_KITS, routes tạo project, `ensureProjectBasics`), `sokinl-ai/app/router.mjs`, `sokinl-ai/app/preflight.mjs`, `sokinl-ai/app/edit-validate.mjs`, `sokinl-ai/web/index.html`, `sokinl-ai/web/app.js`, `sokinl-ai/web/simple.js`. Trước khi sửa ghi chú nhanh bề mặt hardcode `farm`/`tech`.
2. Thêm vào `app/kits.mjs` 2 entry `profile-intro`, `english-learning` **theo đúng schema kit hiện có** (soi kỹ entry `product-promo`/`explainer` để copy pattern), thêm field aspect nếu schema có (profile-intro = 16:9, còn lại 9:16), voice = không voice (music-only), audio = bed bundled, playbook trỏ `sokinl-video` + kit SKILL.md.
3. `web/index.html`: thêm 2 card chọn kit (mô tả ngắn, không hứa tính năng không có). Giữ đủ 8 kit + flow.
4. `app/server.mjs`: bỏ hardcode chỉ nhận farm/tech ở nơi tạo project (dùng `KIT_LIST`/`kitById`); `ensureProjectBasics` xử lý an toàn kit music-only / 16:9 (không crash, không tạo file audio template sai kit); DRAFT_KITS: hoặc mở cho 8 kit (có template prompt phù hợp) hoặc giữ nguyên nhưng validate rõ ràng và trả lỗi 4xx có thông điệp (không crash). Ghi lý do chọn trong báo cáo.
5. `app/router.mjs`: auto-mode phải nhận 8 kit (thêm tín hiệu nhận diện cho profile-intro/english-learning) hoặc loại 2 kit khỏi auto nhưng vẫn cho chọn tay — nhất quán, có lý do; cập nhật `localised`/reasons cho khớp.
6. `web/app.js`, `web/simple.js`, `app/preflight.mjs`: body/badge/hint/copy phải hiển thị đúng kit đã chọn (đặc biệt profile-intro ghi rõ 16:9), không hardcode farm/tech.
7. `app/edit-validate.mjs`: nếu có luật theo kit, bổ sung cho 2 kit mới (validate schema theo `score`/steps nếu có) — không crash.
8. Test local **cổng 4391** (KHÔNG đụng 4317/4318 đang live): boot server, `curl /login` 200, `curl /api/health` 200, thử tạo 1 project kit `profile-intro` và 1 kit `english-learning` qua API/wizard (dùng `SOKINL_ACCESS_TOKEN` tuỳ route, không in token), xác nhận project tạo được hoặc lỗi hợp lệ; sau đó kill pid đã boot.
9. Cập nhật `sokinl-ai/docs/` hoặc README nếu tài liệu liệt kê kit (chỉ file trong `sokinl-ai/**`).

## Acceptance (đo được)

- [ ] Tất cả `qc=` pass (wrapper tự chạy).
- [ ] `KITS` có đủ 8 id; picker có đủ 8 giá trị + flow; 6 kit cũ không mất.
- [ ] Local boot 4391 `/login` 200; tạo được project kit mới (có log trong báo cáo JSON).
- [ ] Không sửa `~/.claude/skills/**`, không chạy `go-live.sh`, không đổi passcode, không xoá project, không render video, không cài npm package.
- [ ] Báo cáo JSON đúng schema, có before/after danh sách kit + bằng chứng test local.

## Ràng buộc

- Chỉ ghi trong `sokinl-ai/**` (+ `/tmp` log tạm). Không đụng `sokinl-ai-flow/**` (task khác làm), không đụng `~/.claude/skills/**`.
- Passcode/token (`sokinl-ai/.access-token`, `LIVE-URLS.txt`) là bí mật: **không in ra** báo cáo/log/prompt.
- Giữ tương thích: app đang chạy live 4317 với 6 kit; thay đổi phải không làm mất chức năng cũ (nếu phải đổi format, giữ backward-compatible).
- Không bịa: việc nào chưa test được ghi rõ "chưa xác minh".


---

HỢP ĐỒNG OUTPUT BẮT BUỘC:
Kết thúc lượt làm việc bằng ĐÚNG 1 JSON object duy nhất (không dùng markdown code fence ```json hay bất kỳ văn bản nào khác ngoài JSON). JSON phải tuân thủ đúng schema .agents/result.schema.json với các trường bắt buộc:
{
  "status": "done" | "partial" | "blocked" | "failed",
  "summary": "Tóm tắt tiếng Việt tối đa 600 ký tự nêu kết quả và bằng chứng chính",
  "files_written": ["danh_sach_file_tuong_doi_so_voi_workspace_root"],
  "qc": [
    {"check": "lệnh_hoặc_tiêu_chí", "result": "pass" | "fail" | "skipped", "evidence": "bằng chứng ngắn"}
  ],
  "next": "Việc tiếp theo đề xuất tối đa 300 ký tự"
}
Các trường tuỳ chọn nếu có: "risks" (mảng string), "assumptions" (mảng string), "needs_user" (mảng string).
