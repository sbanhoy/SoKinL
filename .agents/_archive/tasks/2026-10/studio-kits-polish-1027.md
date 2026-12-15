# Task: Polish studio sau khi thêm 2 kit — route/style nhất quán khi người dùng chọn kit tay

<!-- meta
mode=accept-edits
effort=high
qoder_model=DeepSeek-Flash
qoder_max_turns=120
timeout_min=35
risk=normal
approved_by=anh
approved_at=2026-10-27T10:30+07:00
resource=normal
subagents=no
write_scope=sokinl-ai/**
qc=node --check sokinl-ai/app/server.mjs
qc=node --check sokinl-ai/app/router.mjs
qc=node --check sokinl-ai/app/tools/self-test-kits.mjs
qc=node sokinl-ai/app/tools/self-test-kits.mjs
qc=grep -q "profile-intro" sokinl-ai/app/tools/self-test-kits.mjs
-->

## Mục tiêu

Sửa lỗi nhất quán phát hiện khi verify tích hợp 8 kit vào editor: khi người dùng **chọn kit tay** (`body.kit`) nhưng prompt không chứa tín hiệu của kit đó, response `/api/quickstart` (và `/api/route` nếu có nhận kit) trả `route.mode` theo auto-router (vd `farm`) trong khi project tạo đúng kit `profile-intro` → UI hiển thị nhãn/look sai ("mặc định nhà vườn"). Phải để **kit đã chọn thắng**: route.mode/label/style/styleWhy/voice/runtime/aspect khớp kit.

## Bối cảnh (đã verify — không cần khảo sát lại từ đầu)

- Test thực tế trên port 4391: `POST /api/quickstart {"kit":"profile-intro","title":"zz-test-profile-intro","prompt":"kiểm thử tự động profile-intro"}` → `ok:true`, `route.kit="profile-intro"` nhưng `route.mode="farm"`, `route.styleWhy="mặc định nhà vườn/hàng làm tay"`, `route.runtime=35`. Với `english-learning` thì đúng (mode=english-learning).
- Code liên quan: `sokinl-ai/app/server.mjs` route `POST /api/quickstart` (~line 546) và `POST /api/route` (~511); `sokinl-ai/app/router.mjs` `routeRequest()` (~139) + `decideStyle()` (~110) + map `localised` (~216) + `VOICES`/runtime map; `sokinl-ai/web/simple.js` (wizard) và `sokinl-ai/web/app.js` dùng `r.label`, `r.mode` để hiển thị.
- `kits.mjs` đã có 8 kit; không thêm/bớt kit.

## Việc phải làm

1. Trong `router.mjs`: thêm hàm export thuần (không I/O) để suy ra route **khi biết kit** — vd `routeForKit(kitId, prompt, opts)` hoặc `routeRequest(request, {..., forcedKit})` — trả object cùng shape với routeRequest hiện tại (mode, label, style, styleWhy, runtime, language, voice, aspect, confidence, reasons...), dùng `decideStyle(kitId, text)` cho style và runtime default theo kit (profile-intro 30–45s default ~38; english-learning 60–90s default ~75; các kit khác giữ như cũ; đọc `kits.mjs` để lấy styleDefault/outputLength).
2. `server.mjs` `/api/quickstart`: nếu `body.kit` hợp lệ → dùng `routeForKit` (kit thắng); nếu không có kit thì giữ auto `routeRequest`. `/api/route`: nếu body có `kit` hợp lệ → trả route nhất quán kit đó (hoặc là route theo prompt + field `kit` khớp; không được để mode != kit khi kit đã chọn). Đảm bảo response vẫn backward-compatible các field cũ.
3. Kiểm tra UI: `web/simple.js` / `web/app.js` hiển thị `r.label`/`r.mode` đúng khi chọn kit tay; nếu wizard gửi kit thì tận dụng field mới; không nhá "Farm market" khi đang làm profile-intro.
4. Tạo `sokinl-ai/app/tools/self-test-kits.mjs` (offline, không HTTP, không ghi project): assert cho **cả 8 kit**: `routeForKit(kit).mode === kit`, style thuộc `KITS[kit].styles`, runtime trong khoảng outputLength (parse số phút/giây từ `kits.mjs`), aspect đúng (profile-intro 16:9, còn lại 9:16), không kit nào throw. In PASS/FAIL từng kit, exit 0 khi tất cả pass.
5. Test local port **4393** (KHÔNG đụng 4317/4318 live): boot với `SOKINL_ACCESS_TOKEN` bất kỳ, `curl /login` 200, POST quickstart cho `profile-intro` + `english-learning` → assert `route.mode === kit` và `route.styleWhy` nhắc đúng kit/style; **xoá project test đã tạo** (chỉ xoá thư mục test có tiền tố `zz-test-` trong workspace, kiểm tra đường dẫn tuyệt đối trước khi xoá), kill pid đã boot.
6. Cập nhật ghi chú ngắn trong `sokinl-ai/README.md` hoặc docs nếu có mục kiến trúc route/kit.

## Acceptance

- [ ] Tất cả `qc=` pass (gồm self-test 8 kit).
- [ ] Không đổi hành vi khi người dùng không chọn kit (auto-router như cũ).
- [ ] Không tạo rác trong workspace (project test đã xoá; xác nhận `ls -d zz-test-*` trống).
- [ ] Báo cáo JSON đúng schema, có evidence curl thật.

## Ràng buộc

- Chỉ ghi `sokinl-ai/**` (+ `/tmp`). Không đụng `sokinl-ai-flow/**`, `~/.claude/skills/**`, không restart service live, không đổi passcode, không in token/passcode.
- Không bịa: field nào chưa xác minh ghi rõ.
