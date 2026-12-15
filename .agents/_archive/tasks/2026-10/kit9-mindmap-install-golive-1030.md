# Task: Cài kit #9 big-canvas-mindmap (bản 30/10) + đăng ký studio + golive

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=60
risk=high
approved_by=luongthanhvanlong
approved_at=2026-10-30T11:55+07:00
resource=normal
subagents=allow
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16/**
write_scope=/Users/luongthanhvanlong/.claude/skills/sokinl-kit-big-canvas/**
write_scope=/Users/luongthanhvanlong/.claude/skills/sokinl-video/**
write_scope=sokinl-ai/app/kits.mjs
write_scope=sokinl-ai/app/router.mjs
write_scope=sokinl-ai/app/projects.mjs
write_scope=sokinl-ai/web/index.html
write_scope=sokinl-ai/web/app.js
write_scope=sokinl-ai/web/simple.js
write_scope=sokinl-ai/web/simple.css
write_scope=sokinl-ai/LIVE-URLS.txt
write_scope=agentvid-kits-2026-10/backup/**
write_scope=agentvid-kits-2026-10/KIT-STATUS.md
write_scope=agentvid-kits-2026-10/STUDIO-KIT9-REPORT.md
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16/SKILL.md
qc=python3 -c "import json;b=json.load(open('/Users/luongthanhvanlong/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16/brand.default.json'));assert b['name']=='SoKinL AI' and b['slug']=='sokinl-ai' and b['hudLabel']=='SOKINL AI',b"
qc=! grep -qi "agentvid" /Users/luongthanhvanlong/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16/brand.default.json
qc=test -f /Users/luongthanhvanlong/.claude/skills/sokinl-kit-big-canvas/SKILL.md
qc=grep -q "big-canvas" /Users/luongthanhvanlong/.claude/skills/sokinl-video/SKILL.md
qc=node --check sokinl-ai/app/kits.mjs
qc=node --check sokinl-ai/app/router.mjs
qc=grep -q "big-canvas" sokinl-ai/app/kits.mjs
qc=grep -q "big-canvas" sokinl-ai/app/router.mjs
qc=grep -q "big-canvas" sokinl-ai/web/index.html
qc=grep -q "big-canvas" sokinl-ai/web/app.js
qc=ls agentvid-kits-2026-10/backup/sokinl-ai-code-pre9kit-*.tgz
qc=test -f agentvid-kits-2026-10/STUDIO-KIT9-REPORT.md
qc=grep -qi "rollback" agentvid-kits-2026-10/STUDIO-KIT9-REPORT.md
qc=curl -s --max-time 10 -H "Cookie: sokinl=$(cat sokinl-ai/.access-token)" http://127.0.0.1:4317/api/kits | python3 -c "import sys,json; ids=[x['id'] for x in json.load(sys.stdin)]; assert 'big-canvas' in ids and len(ids)==9, ids; print(ids)"
qc=curl -s -o /dev/null -w '%{http_code}' --max-time 12 https://studio.kimminso.com/ | grep -qE '^(200|301|302)$'
-->

## Mục tiêu
Cài kit thứ 9 `agentvid-motion-big-canvas-mindmap-9x16` (bản tải **30/10 09:52**, zip `agentvid-motion-big-canvas-mindmap-9x16 (1).zip`, sha256 `3ed4a55de69897118f805f72502280cf3a26cdf93128608c9d2428aa8c8a65a5`, **130 file**) vào tầng skill, white-label SoKinL AI, thêm playbook + cập nhật router, đăng ký vào studio `sokinl-ai` (registry 9 kit) rồi **golive** để site public sống lại và thấy 9 kit.

## Bối cảnh (đọc rồi làm, không hỏi lại)
- Task cùng tên bản 27/10 (`.agents/tasks/kit9-mindmap-install-golive.md`) **chưa bao giờ chạy xong** (run không có RESULT.md) → lần này làm từ đầu với **zip bản mới 30/10**. Dùng nó làm Task mẫu cho phần white-label/đăng ký studio nếu cần đọc thêm.
- **KHÔNG cài lại 2 zip trùng:** `agentvid-motion-product-promo-9x16 (1).zip` và `agentvid-explainer-ai-for-business-music (1).zip` tải hôm nay **byte-identical** với bản đã cài (md5 `81adcf88…` / `65e43ce8…`) → bỏ qua.
- Studio home hiện tại = `sokinl-ai/web/studio-3d-live.html` đang được DSH sửa song song. **TUYỆT ĐỐI KHÔNG sửa file này** (bố cục 8 thẻ đang đóng băng). Kit #9 vào registry + trang chuyên sâu, **không thêm thẻ thứ 9 lên lưới 2×4 trang chủ**.
- Server đang chạy pid `78972` (lsof 4317), tunnel public đang **chết (530)** → cuối task phải `go-live.sh` để public sống lại.
- Brand chuẩn: `sokinl-brand/` (brand.default.json + assets/ + `apply-to-kits.sh|.mjs`). Kit mẫu white-label: `~/.claude/skills/agentvid-motion-product-promo-9x16`.

## Việc phải làm
1. **Cài kit**: giải nén zip 30/10 → copy đủ **130 file** vào `/Users/luongthanhvanlong/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16/` (giữ scripts/references/licenses/template). Không sửa/xoá kit khác trong `~/.claude/skills/`.
2. **White-label SoKinL AI** theo pattern kit #6: `brand.default.json` = name/slug/signature/hudLabel/tagline/url giống product-promo (SoKinL AI, `editor.kimminso.com`, tagline "Làm video từ những gì bạn có."), logo 3 file trỏ về ảnh brand SoKinL (copy từ `sokinl-brand/assets/` vào `assets/brand/` của kit, md5 khớp), `theme.json` hudLabel = SOKINL AI, thay text người-dùng-thấy AgentVid → SoKinL AI trong SKILL.md/references/template (giữ colors gốc). Kiểm: `grep -ri agentvid` trong file hiển thị = 0.
3. **Smoke test**: `node <kit>/scripts/new-project.mjs /tmp/kit9-smoke-1030 --language=vi` exit 0, có `data/script.json`; `node --check` mọi file .mjs đã sửa; nếu kit có `--help`/`--list-styles` thì lấy styles thật.
4. **Playbook + router**: tạo `~/.claude/skills/sokinl-kit-big-canvas/SKILL.md` (noi cấu trúc `sokinl-kit-product-promo/SKILL.md`: khi nào dùng, input, story 90–180 s, pipeline lệnh cụ thể, gate A/B, render, lỗi thường gặp). Cập nhật `~/.claude/skills/sokinl-video/SKILL.md`: 8 → 9 kit (bảng + router, thêm nhánh "giải thích một chủ đề nhiều nhánh / hệ sinh thái / mind map"), giữ luật 1 video = 1 kit. Chỉ sửa đúng file này trong `sokinl-video/` (không đụng references khác nếu không cần).
5. **Backup studio** trước khi sửa: `tar czf agentvid-kits-2026-10/backup/sokinl-ai-code-pre9kit-$(date +%Y%m%d-%H%M).tgz sokinl-ai/app sokinl-ai/web`.
6. **Đăng ký studio** (id `big-canvas`, name "Big canvas mind map", aspect "9:16", kind phù hợp, skillName `agentvid-motion-big-canvas-mindmap-9x16`, outputLength "90–180 s", styles lấy từ `theme.json`): `app/kits.mjs` (entry KITS + steps chỉ dùng lệnh có thật trong `scripts/`), `app/router.mjs` (intent/emoji/music note), `app/projects.mjs`, `web/index.html`, `web/app.js`, `web/simple.js` (+`simple.css` nếu cần). 8 kit cũ phải nguyên vẹn. **Không sửa `web/studio-3d-live.html`, `web/advanced.html`, `web/workmap.html`, `app/server.mjs`, `app/tools/**`.**
7. **Test local**: `lsof -ti tcp:4399 | xargs kill` (nếu có) rồi `PORT=4399 node sokinl-ai/app/server.mjs` → `curl /api/kits` = **9** (big-canvas + 8 cũ), thử tạo 1 project `big-canvas` OK → tắt tiến trình 4399.
8. **Golive**: `lsof -ti tcp:4317 | xargs kill; sleep 1` rồi `bash sokinl-ai/go-live.sh` (bật server 4317 + named tunnel + ghi LIVE-URLS.txt). Verify: `/api/kits` = 9 qua cookie `.access-token`; `https://studio.kimminso.com/` = 200/301/302; 8 kit cũ vẫn 200 (`/`, `/advanced.html`, `/thumbs/farm.jpg`).
9. Ghi `agentvid-kits-2026-10/STUDIO-KIT9-REPORT.md` (việc đã làm, bằng chứng lệnh+kết quả, backup path, **rollback**, rủi ro) + append 1 mục vào `agentvid-kits-2026-10/KIT-STATUS.md`.

## Acceptance (đo được)
- [ ] Kit cài đủ 130 file, brand SoKinL AI, smoke `new-project` OK.
- [ ] Playbook `sokinl-kit-big-canvas` + router 9 kit.
- [ ] `/api/kits` = 9 (`big-canvas` + 8 kit cũ), local test 4399 pass.
- [ ] Live 4317 chạy + `studio.kimminso.com` 200/301/302.
- [ ] Backup `.tgz` tồn tại trước khi sửa studio; report có rollback.
- [ ] Tất cả `qc=` pass; không ghi ngoài `write_scope`; **studio-3d-live.html không bị sửa**.

## Ràng buộc
- Không đụng `sokinl-ai-flow/`, `sokinl-ai/.access-token`, `~/.cloudflared/config.yml`, `sokinl-ai/web/studio-3d-live.html`, 8 kit cũ, `.agents/`.
- Không cài lại/xoá kit đang có; không đổi màu gốc của kit #9; không bịa tính năng kit (chỉ ghi điều đọc được từ SKILL.md/scripts).
- 1 video = 1 kit; không trộn kit trong playbook/router.
- Nếu `go-live.sh` fail: ghi 20 dòng log cuối vào report, KHÔNG pkill tunnel/server của tiến trình khác, báo `blocked` + rollback nếu cần.
- Chạy song song: DSH đang sửa `sokinl-ai/web/studio-3d-live.html` — file đó ngoài scope, đừng chạm.

## Gợi ý kỹ thuật
- Zip giải nén ra thư mục `agentvid-motion-big-canvas-mindmap-9x16/`; `unzip -q` rồi `rsync -a` vào đích.
- Kit dùng HyperFrames + VieNeu (`scripts/setup-vieneu.py`), ELEVENLABS_API_KEY cho music/SFX — chỉ cần khi render, smoke không cần.
- `sokinl-brand/apply-to-kits.sh|.mjs` có thể tái dùng; nhớ cập nhật cả `template/assets/brand/` và `assets/brand/` nếu kit dùng.
- Registry UI cũ: `web/app.js` + `web/simple.js` là nơi render danh sách kit của trang chuyên sâu; đọc trước khi sửa, giữ style hiện có.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); backup path; rollback; rủi ro; việc tiếp theo.
