# Task: Cài kit #9 big-canvas-mindmap + đăng ký studio + golive

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=60
risk=high
approved_by=luongthanhvanlong
approved_at=2026-10-27T16:00+07:00
resource=normal
subagents=allow
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16/**
write_scope=/Users/luongthanhvanlong/.claude/skills/sokinl-kit-big-canvas/**
write_scope=/Users/luongthanhvanlong/.claude/skills/sokinl-video/**
write_scope=sokinl-ai/**
write_scope=agentvid-kits-2026-10/backup/**
write_scope=agentvid-kits-2026-10/KIT-STATUS.md
write_scope=agentvid-kits-2026-10/STUDIO-KIT9-REPORT.md
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16/SKILL.md
qc=grep -q '"slug": "sokinl-ai"' /Users/luongthanhvanlong/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16/brand.default.json
qc=! grep -qi "agentvid" /Users/luongthanhvanlong/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16/brand.default.json
qc=test -f /tmp/kit9-smoke/data/script.json
qc=test -f /Users/luongthanhvanlong/.claude/skills/sokinl-kit-big-canvas/SKILL.md
qc=grep -q "big-canvas" /Users/luongthanhvanlong/.claude/skills/sokinl-video/SKILL.md
qc=node --check sokinl-ai/app/kits.mjs
qc=node --check sokinl-ai/app/router.mjs
qc=node --check sokinl-ai/web/app.js
qc=grep -q "big-canvas" sokinl-ai/app/kits.mjs
qc=grep -q "big-canvas" sokinl-ai/app/router.mjs
qc=grep -q "big-canvas" sokinl-ai/web/index.html
qc=grep -q "big-canvas" sokinl-ai/web/app.js
qc=grep -q "big-canvas" sokinl-ai/web/simple.js
qc=ls agentvid-kits-2026-10/backup/sokinl-ai-code-pre9kit-*.tgz
qc=test -f agentvid-kits-2026-10/STUDIO-KIT9-REPORT.md
qc=grep -qi "rollback" agentvid-kits-2026-10/STUDIO-KIT9-REPORT.md
qc=curl -s --max-time 10 -H "Cookie: sokinl=$(cat sokinl-ai/.access-token)" http://127.0.0.1:4317/api/kits | python3 -c "import sys,json; ids=[x['id'] for x in json.load(sys.stdin)]; assert 'big-canvas' in ids and len(ids)==9, ids; assert all(i in ids for i in ['farm','tech','comic','option-compare','explainer','product-promo','profile-intro','english-learning']), ids; print(ids)"
qc=kill -0 "$(cat /tmp/sokinl-main.pid)" && lsof -nP -iTCP:4317 -sTCP:LISTEN | grep -q node
qc=curl -s -o /dev/null -w '%{http_code}' --max-time 10 https://editor.kimminso.com/ | grep -qE '^(200|302)$'
-->

## Mục tiêu
Cài kit thứ 9 `agentvid-motion-big-canvas-mindmap-9x16` (big canvas mind map, 9:16, voice) từ zip `~/Downloads/agentvid-motion-big-canvas-mindmap-9x16.zip` vào tầng skill, white-label SoKinL AI, thêm playbook + cập nhật router, rồi đăng ký vào studio `sokinl-ai` và **golive** (server 4317 chạy lại + public `editor.kimminso.com` 200/302, `/api/kits` = 9 kit).

## Input
- Zip nguồn: `~/Downloads/agentvid-motion-big-canvas-mindmap-9x16.zip` (sha256 `987c08a8…`, **108 file**). Bản stage có sẵn: `agentvid-kits-2026-10/staging/agentvid-motion-big-canvas-mindmap-9x16/` (dùng bản này).
- **Bản trùng:** `~/Downloads/agentvid-motion-option-compare-basic-9x16 (1).zip` = kit option-compare **đã cài** (cùng v1.1.0, chỉ khác logo/brand AgentVid) → **KHÔNG cài lại**, không đụng kit này.
- Kit mẫu để noi theo cách white-label + đăng ký studio: `~/.claude/skills/agentvid-motion-product-promo-9x16`, playbook `~/.claude/skills/sokinl-kit-product-promo/SKILL.md`, task cũ `.agents/tasks/kit6-studio-register.md`.
- Brand chuẩn: `sokinl-brand/` (brand.default.json + assets/, có `apply-to-kits.sh|.mjs`).
- Studio đang **TẮT** (port 4317 không listen, `sokinl-ai/LIVE-URLS.txt` cũ) → golive bằng `bash sokinl-ai/go-live.sh`.

## Việc phải làm
1. **Cài kit**: copy từ stage vào `/Users/luongthanhvanlong/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16/` (đủ **108 file**, giữ nguyên scripts/references/licenses). Không sửa/xoá kit khác trong `~/.claude/skills/`.
2. **White-label SoKinL AI** theo đúng pattern kit #6: `brand.default.json` (name/slug/signature/hudLabel/tagline/url = SoKinL AI như kit #6), 3 logo trỏ về `sokinl-brand/assets/` (md5 khớp), `theme.json` hudLabel, text trong `SKILL.md`/references (thay AgentVid → SoKinL AI ở phần người dùng thấy; giữ colors gốc). Kiểm: `grep -ri agentvid` trong file video-visible = 0.
3. **Smoke test**: `node <kit>/scripts/new-project.mjs /tmp/kit9-smoke --language=vi` chạy exit 0, có `data/script.json`; `node --check` mọi file .mjs đã sửa.
4. **Playbook + router**: tạo `~/.claude/skills/sokinl-kit-big-canvas/SKILL.md` (noi cấu trúc `sokinl-kit-product-promo/SKILL.md`: khi nào dùng, input, story 90–180 s, pipeline lệnh cụ thể, gate A/B, render, lỗi thường gặp). Cập nhật router `~/.claude/skills/sokinl-video/SKILL.md`: 8 → 9 kit, thêm dòng bảng + nhánh chọn "giải thích một chủ đề nhiều nhánh / hệ sinh thái / mind map" → `big-canvas`; giữ luật 1 video = 1 kit.
5. **Backup studio** trước khi sửa: `tar czf agentvid-kits-2026-10/backup/sokinl-ai-code-pre9kit-$(date +%Y%m%d-%H%M).tgz sokinl-ai/app sokinl-ai/web`.
6. **Đăng ký studio** (id `big-canvas`, name "Big canvas mind map", kind explainer/voice, aspect 9:16, skillName `agentvid-motion-big-canvas-mindmap-9x16`, styles lấy từ `theme.json`/`--list-styles` của kit, steps copy skeleton motion kit nhưng **chỉ giữ lệnh có thật** trong `scripts/`): `app/kits.mjs`, `app/router.mjs`, `app/projects.mjs`, `web/index.html`, `web/app.js`, `web/simple.js`, `web/simple.css`. 8 kit cũ phải nguyên vẹn.
7. **Test local** `PORT=4399 node sokinl-ai/app/server.mjs` → `/api/kits` = 9, tạo thử project `big-canvas` OK, rồi tắt tiến trình test.
8. **Golive**: `bash sokinl-ai/go-live.sh` (bật server 4317 + named tunnel + ghi LIVE-URLS.txt). Verify `/api/kits` = 9 qua cookie `.access-token`, `https://editor.kimminso.com/` = 200/302, kit cũ vẫn 200.
9. Ghi `agentvid-kits-2026-10/STUDIO-KIT9-REPORT.md` (việc đã làm, bằng chứng, backup path, **rollback**, rủi ro) + append 1 mục vào `KIT-STATUS.md`.

## Acceptance (đo được)
- [ ] Kit cài đủ, brand SoKinL AI, smoke `new-project` OK.
- [ ] Playbook + router 9 kit.
- [ ] `/api/kits` = 9 (`big-canvas` + 8 kit cũ), local test 4399 pass.
- [ ] Live 4317 chạy (pid file `/tmp/sokinl-main.pid`) + public `editor.kimminso.com` 200/302.
- [ ] Backup `.tgz` tồn tại trước khi sửa studio; report có rollback.
- [ ] Tất cả `qc=` pass; không ghi ngoài `write_scope`.

## Ràng buộc
- Không đụng `sokinl-ai-flow/`, `sokinl-ai/.access-token`, `~/.cloudflared/config.yml`, 8 kit cũ, `.agents/` của phiên khác.
- Không cài lại/xoá kit đang có. Không đổi màu gốc của kit #9.
- 1 video = 1 kit; không trộn kit trong playbook/router.
- Không bịa số liệu/tính năng kit; chỉ ghi điều đọc được từ `SKILL.md`/scripts.
- Nếu `go-live.sh` fail: ghi log 20 dòng cuối vào report, KHÔNG pkill tunnel/server khác, báo `blocked` + rollback nếu cần.

## Gợi ý kỹ thuật
- Zip giải nén ra thư mục cùng tên; `unzip -q` rồi `mv`.
- Kit dùng HyperFrames + VieNeu (`scripts/setup-vieneu.py`) + `ELEVENLABS_API_KEY` cho music/SFX — chỉ cần cho render, không cần cho smoke.
- `sokinl-brand/apply-to-kits.sh` có thể tái dùng; kiểm md5 logo sau khi apply.
- Studio card list nằm trong `web/index.html` + `web/app.js` + `web/simple.js`; `router.mjs` map intent → kit.

## Báo cáo cần có
- Tóm tắt; file đã ghi; lệnh QC + kết quả; backup path; rollback; rủi ro; việc tiếp theo.
