# KIT STATUS — 5 kit AgentVid + studio

**Xác minh:** 2026-10-23 09:30 (+07) · **Người xác minh:** `lead` (DeepSeek Harness)

> **Trả lời câu hỏi "cài 5 bộ kit AgentVid":** đã cài **xong** ở tầng skill. **Không cài lại.**
> Việc còn thiếu là **đăng ký 3 kit mới vào studio `sokinl-ai`** (phương án 1). Phương án 2 đã xong, phương án 3 không có zip mới.

---

## 1. 5 kit đã cài — `~/.claude/skills/`

| # | id đề xuất | Kit | Skill dir | Version | Look / style | Voice | Dài | Zip nguồn |
|---|---|---|---|---|---|---|---|---|
| 1 | `farm` | Farm market | `agentvid-motion-farm-market-9x16` | 1.3.0 | kraft / gift / fresh | VieNeu VI | 25–45 s | `~/Downloads/agentvid-motion-farm-market-9x16.zip` (5.8 MB) |
| 2 | `tech` | Tech brief | `agentvid-motion-tech-brief-9x16` | 1.0.1 | night-teal / grid-whiteboard | VieNeu VI | 60–240 s | `~/Downloads/agentvid-motion-tech-brief-9x16.zip` (1.0 MB) |
| 3 | `comic` | Comic hype | `agentvid-motion-comic-hype-9x16` | 1.3.0 | comic-halftone (1 look) | VieNeu VI — default `Thanh Bình` | 20–60 s | `~/Downloads/agentvid-motion-comic-hype-9x16 (1).zip` (1.4 MB) |
| 4 | `option-compare` | Option compare (Basic) | `agentvid-motion-option-compare-basic-9x16` | 1.1.0 | crt-signal-hud (1 look) | VieNeu VI — default `Hải Đăng` | 40–56 s | `~/Downloads/agentvid-motion-option-compare-basic-9x16.zip` (2.5 MB) |
| 5 | `explainer` | Explainer AI (music-only) | `explainer-ai-for-business-music` | 1.1.0 | pencil-notebook (1 look) | **không voice** — chỉ nhạc nền | 60–90 s | `~/Downloads/agentvid-explainer-ai-for-business-music.zip` (7.4 MB) |

Kiểm chứng nhanh:

```bash
ls ~/.claude/skills | grep -E "agentvid|explainer"     # đúng 5 dòng
for d in ~/.claude/skills/agentvid-* ~/.claude/skills/explainer-*; do grep -m1 '^name:' "$d/SKILL.md"; done
```

## 2. 2 skill pack dây chuyền (đã cài, không phải kit)

| Skill | Vai trò | Vị trí |
|---|---|---|
| `ds-agentvid-video` | Quy trình 10 bước dùng cả 5 kit: brief/facts → voice → align → music → timeline → gate A/B → render → gate C → đóng gói. 22 file. | `~/.claude/skills/ds-agentvid-video/` + backup `ds-agentvid-video-skill.zip` (56 KB, workspace root) |
| `ds-viet-writing` | Biên tập kịch bản tiếng Việt | `~/.claude/skills/ds-viet-writing/` |

## 3. Vì sao không được "cài lại" kit

- `install-kit.sh` có guard: dest đã tồn tại → `✗ đã tồn tại` và exit 1.
- Muốn cài lại phải xoá `~/.claude/skills/<kit>` — trong lúc agent kia đang render bằng kit đó thì **hỏng bản render** và mất template/scripts.
- Zip gốc vẫn còn trong `~/Downloads` → dựng lại được trên máy khác, không cần tải lại.
- **Tầng kit là read-only** khi 2 agent chạy chung.

## 4. Việc còn thiếu: studio đăng ký **2/5** kit

Đã trace toàn bộ bề mặt tích hợp (~7 file, ~48 chỗ nhắc `farm`/`tech`):

| File | Vị trí | Phải sửa |
|---|---|---|
| `sokinl-ai/app/kits.mjs` | 11–160 | Thêm 3 entry `comic`, `option-compare`, `explainer` (dữ liệu mục 5) |
| `sokinl-ai/app/server.mjs` | 449 | `["farm","tech"]` → nhận đủ 5 kit (hoặc bỏ hardcode, dùng `KIT_LIST`) |
| `sokinl-ai/app/server.mjs` | 342 | `ensureProjectBasics` chỉ xử lý `farm` (audio template) — kit mới cần nhánh riêng |
| `sokinl-ai/app/server.mjs` | 476–478 | `simple-draft.mjs --kit` + `ensureProjectBasics` phải nhận kit mới |
| `sokinl-ai/app/router.mjs` | 74–167 | Auto-router chỉ có mode farm/tech — thêm 3 mode hoặc chỉ cho chọn tay (giai đoạn 2) |
| `sokinl-ai/web/app.js` | 110, 222, 241, 310, 428, 455 | Badge `FARM`/`TECH` hardcode, style hint hardcode, nút ingest chỉ farm |
| `sokinl-ai/web/index.html` | 33–44 | Picker radio chỉ farm/tech/flow |
| `sokinl-ai/web/simple.js` | 361–363 | Copy hướng dẫn chỉ farm/tech |
| `sokinl-ai/app/preflight.mjs` | 68–72, 98 | Vòng `KIT_LIST` tự nhận kit mới OK; env whisper chỉ tech |
| `sokinl-ai/app/edit-validate.mjs`, `tools/simple-draft.mjs` | — | Cần rà luật theo kit trước khi sửa |

**Không phải chỉ thêm 3 entry vào `kits.mjs`.**

## 5. Dữ liệu registry đề xuất cho 3 kit mới (draft — chốt khi tích hợp)

### 5.1 `comic` — Comic hype

```js
comic: {
  id: "comic",
  name: "Comic hype",
  subtitle: "Video hype 20–60s kiểu truyện tranh halftone cho launch sản phẩm / tính năng / kho tài nguyên",
  skillName: "agentvid-motion-comic-hype-9x16",
  kind: "launch",
  languageDefault: "vi",                // theme.json mặc định "en" → studio phải set "vi"
  styleDefault: "comic-halftone",
  styles: [{ id: "comic-halftone", name: "Comic halftone", hint: "mực dày, chấm halftone, cyan/magenta lệch bản in" }],
  voiceDefault: "Thanh Bình",
  voices: ["Thanh Bình","Hải Đăng","Thiện Minh","Thiền Tâm Đức","Adam bựa","Minh Đức","Phạm Tuyên","Xuân Vĩnh","Quốc Tuấn","Ngọc Huyền","Trúc Ly","Mai Anh","Ngọc Linh","Đoan Trang","Quỳnh Anh","Quang Sơn","Ngọc Trân","Thái Sơn","Minh Triết","Đức Trí","Adam","Thùy Dung","Thục Đoan","Mỹ Duyên","Kim Thanh"],
  inputs: ["description", "release notes / changelog", "screenshots"],
  outputLength: "20–60 s",
  // music: KHÔNG có audio trong template → phải generate:
  //   node scripts/generate-sfx-and-music.mjs all → fit-beat-grid.py → arrange-music.mjs
  //   không có key ElevenLabs/multix → dùng CC0 make-cc0-music.py của ds-agentvid-video
  notes: [
    "Motion 2s/frame + starburst rơi đúng drop nhạc; 'POWER #01' feature panels.",
    "Không template audio: phải generate nhạc/SFX trước bước timeline.",
  ],
}
```

### 5.2 `option-compare` — Option compare (Basic)

```js
"option-compare": {
  id: "option-compare",
  name: "Option compare",
  subtitle: "Video 40–56s so sánh 3–4 lựa chọn dễ nhầm (công cụ/phương pháp/gói) → cuối cùng chọn cái nào",
  skillName: "agentvid-motion-option-compare-basic-9x16",
  kind: "compare",
  languageDefault: "vi",
  styleDefault: "crt-signal-hud",
  styles: [{ id: "crt-signal-hud", name: "CRT signal HUD", hint: "màn hình CRT, mỗi option một màu tín hiệu giữ xuyên suốt" }],
  voiceDefault: "Hải Đăng",
  voices: [/* cùng catalog VieNeu như mục 5.1 */],
  inputs: ["3–4 options", "facts + nguồn từng option"],
  outputLength: "40–56 s",
  // music: template có sẵn bed 116 BPM (bgm-default-a.mp3) + 3 SFX → arrange-music.mjs
  notes: [
    "Budget maxSeconds 54; limits: name≤12, chip≤19, answer≤28, bullet≤30, rule≤34, alert≤18.",
    "Option cuối luôn là 'chỉ khi…'; màu do engine gán theo index, không set trong data.",
  ],
}
```

### 5.3 `explainer` — Explainer AI (music-only)

```js
explainer: {
  id: "explainer",
  name: "Explainer AI",
  subtitle: "Video 60–90s giải thích một việc làm tay → AI agent làm thay cho chủ doanh nghiệp (không voice, chỉ nhạc)",
  skillName: "explainer-ai-for-business-music",
  kind: "explainer",
  languageDefault: "vi",
  styleDefault: "pencil-notebook",
  styles: [{ id: "pencil-notebook", name: "Pencil notebook", hint: "robot phác chì + widget giấy bút, không jargon kỹ thuật" }],
  voiceDefault: null,
  voices: [],                            // KHÔNG có voice/align
  inputs: ["one manual business process", "số liệu trước/sau (có nguồn)"],
  outputLength: "60–90 s",
  // pipeline khác hẳn motion kit:
  //   validate-script.py → review-script.py (gate A) → sync-narration.py → review-ui.py --capture (gate B)
  //   → review-gate.py render (KHÔNG dùng render-and-verify.mjs) → deliver
  notes: [
    "Project KHÔNG có scripts/ → mọi lệnh phải gọi absolute <SKILL_DIR>/scripts/…",
    "Không caption; không voice; nhạc bed bundled (I≈−17 LUFS → video ≈−16.6, waiver có ghi chú).",
    "Style/palette trong theme.json (pencil-notebook); 10 widget: day-timeline, before-after, flow-3step, chat, stat, analogy, checklist, load-meter, fan-out, delegate-split.",
  ],
}
```

## 6. Ràng buộc kỹ thuật / rủi ro

1. **Restart bắt buộc** để nạp `kits.mjs` mới — studio đang live trên 4317 (`editor.kimminso.com`). Phải test trên `PORT=4399` trước, rồi user OK mới restart.
2. **Explainer khác kiến trúc**: không có `scripts/` trong project → step phải dùng đường dẫn tuyệt đối tới skill; render bằng `review-gate.py render`.
3. **Comic thiếu audio template** → bước music phải generate trước (hoặc CC0 fallback vì không có key).
4. **`ensureProjectBasics` chỉ copy audio cho `farm`** → phải thêm nhánh cho option-compare (bed bundled) và comic (generate).
5. **UI hardcode** badge/style/ingest theo farm/tech → phải tổng quát hoá theo `kit.styles` từ registry.
6. **Không đụng `sokinl-ai-flow`** (module 4318) trong đợt này.
7. Trước khi sửa: backup
   ```bash
   mkdir -p agentvid-kits-2026-10/backup
   tar -czf "agentvid-kits-2026-10/backup/sokinl-ai-code-$(date +%Y%m%d-%H%M).tgz" -C sokinl-ai app web package.json
   ```
   Test không cần server thật:
   ```bash
   cd sokinl-ai && node --check app/kits.mjs && PORT=4399 node app/server.mjs & sleep 2 && curl -s localhost:4399/api/kits | head -c 500
   ```

## 7. Definition of done cho "5 kit trong studio"

1. `GET /api/kits` trả **5** kit.
2. Wizard hiện 5 lựa chọn; chọn kit nào cũng tạo được project đúng template (`new-project.mjs` chạy OK).
3. `GET /api/projects/:id/plan` trả step đúng cho từng kit (explainer **không** có voice/align; comic có music-generate).
4. `preflight` báo 5 skill OK, không thiếu môi trường.
5. Không hồi quy farm/tech: tạo 2 project thử, chạy pipeline tới gate A (không render) pass.
6. Có ảnh chụp UI 5 kit + ghi chú bàn giao trong `HANDOFF-*.md`.

---

## 8. White-label SoKinL AI — đã áp (2026-10-23 09:50)

**Nguồn nhận diện:** [`sokinl-brand/`](../sokinl-brand/) — `brand.default.json`, 3 logo PNG, watermark 192×192, `make-assets.sh`, `apply-to-kits.sh`, `NOTICE.md`.

**Backup trước khi sửa:** `agentvid-kits-2026-10/backup/kits-pre-sokinl-20261023-0950.tgz` (18 MB, đủ 5 kit). Rollback: `tar -xzf` file backup vào `~/.claude/skills/`.

| Đã đổi | Kit | Ghi chú |
|---|---|---|
| `brand.default.json` → name/signature/HUD `SoKinL AI`/`SOKINL AI`, tagline, url `editor.kimminso.com`, logo SoKinL | 4 motion kit | **giữ nguyên `colors` gốc** để không lệch look |
| `template/assets/brand/logo-*.png` → SoKinL | 4 motion kit | wordmark 1200×307 + mark 449×384 |
| `template/assets/watermark.png` → SoKinL | explainer | template trước đây thiếu file này |
| `theme.json` name/hudLabel → SoKinL AI | tech, option-compare | copy sang `data/theme.json` của project mới |
| wordmark fallback + example data → SoKinL AI | tech, comic | script/storyboard mẫu không còn chữ AgentVid |
| `SKILL.md` description/author + explainer `README.md` | cả 5 | metadata hiển thị |

**Kiểm chứng:** `new-project.mjs` chạy OK cho 4 motion kit → `brand.json` = `SoKinL AI`, logo sha khớp SoKinL, 0 file video-visible còn `AgentVid`; explainer template 0 hit, watermark đúng.

**Còn sót (cố ý, không hiện trên video):**
- `agentvid-motion-tech-brief-9x16/template/scenes/tb-brand-logo.js` — comment + string fallback `"AgentVid"` (logic miễn trừ logo mặc định; đổi sẽ ẩn logo SoKinL + vỡ test `tb-brand-logo.test.mjs`).
- Tên thư mục `agentvid-motion-*`, env `AGENTVID_HOME`, `~/.agentvid`, `skill_name` trong theme.json — là **định danh kỹ thuật**, đổi sẽ vỡ studio/preflight/script.
- `licenses/**` + explainer `LICENSE.txt` — giữ để đúng license gốc (xem `sokinl-brand/NOTICE.md`).

**Chưa rebrand:** 4 project demo cũ (`comic-hype-free-music-sfx-9x16`, `option-compare-music-sources-9x16`, `option-compare-editors-9x16`, `explainer-ai-for-business-license-9x16`) vẫn có `brand.json` + watermark AgentVid trong bản đã render. Muốn sạch phải: sửa `brand.json` (copy từ kit brand.default) → `build-timeline --no-audio` → gate B → render → gate C. Nặng, cần claim render + user OK.

**Áp lại sau khi cài kit mới:** `bash sokinl-brand/apply-to-kits.sh` (tự backup). Kiểm tra không ghi: `bash sokinl-brand/apply-to-kits.sh --check`.

---

## 9. Studio 5 kit độc lập — đã tích hợp (2026-10-23 10:05)

Registry `sokinl-ai` từ **2 → 5 kit**; mỗi kit một pipeline riêng (không còn "gộp 2 kit thành 1 pipeline").

**File sửa (10 file):** `app/kits.mjs` (thêm comic, option-compare, explainer + VIEU_VOICES), `app/projects.mjs` (detect kit explainer, createProject template-copy, projectSummary/detail cho explainer, root-file whitelist, gateState input per kit), `app/server.mjs` (`<SKILL_DIR>` substitution, `DRAFT_KITS` guard cho quickstart/draft, aiReview/gateB/stamp/gate-status theo kit, ensureProjectBasics comic CC0 + explainer skip, `/api/kits` trả `kind`), `app/router.mjs` (3 mode mới + runtime/style/voice/music/missing riêng), `web/app.js` + `web/simple.js` + `web/index.html` + `web/advanced.html` + `web/style.css` (badge 5 kit, wizard 5 kit, copy theo kit, ẩn tab Edit cho explainer), `README.md`.

**Backup:** `agentvid-kits-2026-10/backup/sokinl-ai-code-pre5kit-20261023-0954.tgz`. Rollback:
```bash
cd "/Users/luongthanhvanlong/Documents/VScode/Content Creater"
tar -xzf agentvid-kits-2026-10/backup/sokinl-ai-code-pre5kit-20261023-0954.tgz -C sokinl-ai
pkill -f 'node sokinl-ai/app/server.mjs'
nohup env SOKINL_ACCESS_TOKEN="$(cat sokinl-ai/.access-token)" PORT=4317 node sokinl-ai/app/server.mjs > /tmp/sokinl-main.log 2>&1 &
```

**Bằng chứng test:**
- Cổng 4399 (server tạm): `/api/kits` = 5; `/api/preflight` 5 skill OK; tạo project `comic` / `option-compare` / `explainer` OK (explainer = copy template, 7 scene, root `script.json`); plan pipeline đúng từng kit; explainer step `validate` chạy OK qua `<SKILL_DIR>` (`7 scenes, music only -> about 89 s ... OK`); quickstart comic tạo khung (không tự draft farm); farm plan cũ không đổi.
- Live 4317/`editor.kimminso.com`: `/login` 200, one-tap 302, public `/api/kits` = 5. Project cũ nhận đúng kit: comic-hype-free-music-sfx → `comic`; option-compare-editors → `option-compare`; explainer-ai-music-license → `explainer`; farm → `farm`. Auto-route live: "so sánh…chọn cái nào" → option-compare, "comic hype…" → comic, "giải thích quy trình…doanh nghiệp" → explainer.
- Screenshot: `agentvid-kits-2026-10/qc/studio-5kit/landing-6-kit.png` + `advanced-5-kit.png`.

**Giới hạn có chủ ý:**
- Comic/option-compare/explainer **không có auto-draft** (quickstart chỉ tạo khung); phải viết `data/script.json` + `data/storyboard.json` (motion) hoặc `script.json` root (explainer) trước khi Build.
- Music step của comic/option là optional: chỉ hiện khi có `data/music-arrangement.json` + `bgm-raw.mp3`; comic được app tự chép bộ CC0 vào `assets/audio/` khi chạy pipeline.
- Explainer: không voice/caption, không có AI stamp tự động (schema khác) — stamp tay bằng form; render qua `review-gate.py render`.

---

## 10. Tách skill dây chuyền → 1 router + 5 playbook (2026-10-23 10:25)

Skill cũ `ds-agentvid-video` (1 skill mô tả cả 5 kit) đã được **tách** thành:

| Skill mới | Nội dung | Path |
|---|---|---|
| `sokinl-video` | Router: 1 video = 1 kit, bảng intent→kit, luật brand/facts/gate, **tài nguyên dùng chung** (templates, scripts, references, licenses), NOTICE license | `~/.claude/skills/sokinl-video/` |
| `sokinl-kit-farm-market` | Playbook 25–45 s: ingest ảnh/clip người bán, 3 look, nhạc license, gates | `~/.claude/skills/sokinl-kit-farm-market/` |
| `sokinl-kit-tech-brief` | Playbook 60–240 s: facts bắt buộc, capture-shot, synth CC0, gates | `~/.claude/skills/sokinl-kit-tech-brief/` |
| `sokinl-kit-comic-hype` | Playbook 20–60 s: cover→stats→power→statement drop→outro, CC0 110 BPM + 9 SFX, ASR patch | `~/.claude/skills/sokinl-kit-comic-hype/` |
| `sokinl-kit-option-compare` | Playbook 40–56 s: 3–4 lựa chọn, limits chữ, bed 116 BPM bundled, poster sau settle | `~/.claude/skills/sokinl-kit-option-compare/` |
| `sokinl-kit-explainer` | Playbook 60–90 s music-only: schema 1.1, widgets, gate qua script SKILL_DIR, render receipt, loudness waiver | `~/.claude/skills/sokinl-kit-explainer/` |

**Tài nguyên chuyển sang router (không nhân bản 5 lần):**
`references/{review-gates,voice-audio-music,troubleshooting,content-briefing,format-strategy,case-studies}.md` · `templates/{BRIEF-video,FACTS,builder-task,reviewer-task}.md` · `scripts/{install-kit.sh,lead-qc.sh,make-cc0-music.py,gen-srt.py}` (gen-srt.py là mới, chuẩn hoá caption SRT) · `licenses/CC0-audio.md` · `NOTICE.md`.

**Archive skill cũ:** `~/.claude/skills-archive/ds-agentvid-video-20261023-1020/` (gồm SKILL.md cũ + `references/{kit-matrix,pipeline-motion,pipeline-explainer}.md`). Backup zip: `agentvid-kits-2026-10/backup/ds-agentvid-video-skill-pre-split-20261023-1015.tgz`.

**Pack mới để chia sẻ/sao lưu:** `sokinl-video-kits-skillpack.zip` (workspace root, 32 file / 66 KB). `ds-agentvid-video-skill.zip` cũ = v1 archive, không dùng nữa.

**Kiểm chứng:** 6 skill frontmatter `name` khớp tên thư mục; mọi path `scripts/`, `templates/`, `references/` playbook trỏ tới đều tồn tại; `grep ds-agentvid-video` trong pack mới = 0 (ngoài NOTICE lịch sử); `~/.claude/skills/ds-agentvid-video` không còn.

**Rollback:**
```bash
mv ~/.claude/skills-archive/ds-agentvid-video-20261023-1020 ~/.claude/skills/ds-agentvid-video
rm -rf ~/.claude/skills/sokinl-video ~/.claude/skills/sokinl-kit-{farm-market,tech-brief,comic-hype,option-compare,explainer}
```

---

## 11. Go-live 5 kit lên web — parity "cơ chế kit ↔ studio" (2026-10-23 11:28)

- **5 kit live** trên `editor.kimminso.com` (registry + UI + pipeline riêng); brand SoKinL AI.
- **Sửa parity:**
  1. Explainer gate B: vá `explainer-ai-for-business-music/scripts/review-ui.py` capture → `snapshot ... -o snapshots --no-end` (trước đó web/CLI đều báo 0 frame).
  2. Web deliver motion: tự copy `sokinl-video/scripts/gen-srt.py` vào `scripts-local/` rồi sinh `out/captions.srt` (trước đó thiếu).
  3. Docs stale "2 kit" → 5 kit (`MERGED-METHOD.md`, `ROUTING.md`).
- **Tính năng mới:**
  - `POST /api/projects/:id/sample-draft` + nút **⚡ Tạo bản nháp mẫu** trong studio cho `comic`, `option-compare`, `explainer`; dữ liệu mẫu đã kiểm chứng nằm ở `~/.claude/skills/sokinl-video/templates/sample-draft/`.
  - Badge **MẪU / TEST** + field `sample` trong `/api/projects` cho project `test5-*`/`demo-*`.
- **Test:** explainer capture 0 error; deliver SRT qua API OK (23 cue); sample-draft 3 kit OK; option sample chạy voice→align→arrange→dry "all anchors spoken"; live `/api/kits`=5, public login 200, tunnel OK. Screenshot: `qc/go-live/studio-dashboard-5kit-sample.png`.
- **Backup code:** `backup/sokinl-ai-code-golive-YYYYMMDD-HHMM.tgz` (tar `sokinl-ai/{app,web,package.json}`).

## 12. Kit #6 `product-promo` — cài + white-label + playbook (2026-10-23 13:5x)

| Hạng mục | Kết quả | Bằng chứng |
|---|---|---|
| Nguồn | `~/Downloads/agentvid-motion-product-promo-9x16.zip` (4.55 MB, sha256 `48a822f9…`) | stage `agentvid-kits-2026-10/staging/agentvid-motion-product-promo-9x16/` (149 file) |
| Cài | `~/.claude/skills/agentvid-motion-product-promo-9x16/` (149 file) | `install-kit.sh`; bản cài = stage, khác 8 file white-label |
| White-label | SoKinL AI identity + 3 logo PNG (md5 = `sokinl-brand/assets/`), giữ colors gốc `#ff7a1a/#ffc21a/#ff4d2e` | `HANDOFF-kit-integrator-20261023.md`; reviewer PASS `HANDOFF-kit-reviewer-install-20261023.md` |
| Test kit | `cd kit && node --test`: 101 pass / 1 fail (môi trường: thiếu `python`+Pillow) / 5 skip; shim Python+Pillow → 102/0/5 (stage gốc y hệt) | reviewer chạy lại độc lập |
| Playbook | `~/.claude/skills/sokinl-kit-product-promo/SKILL.md` (148 dòng) + router `sokinl-video` 5→6 kit (v2.1.0), NOTICE, format-strategy | `HANDOFF-skill-author-20261023.md` |
| Demo video | `test6-product-promo-9x16/` — spec + task giao Gemini 4 (`.agents/tasks/kit6-demo-ready.md`, render `kit6-render.md`); **đang xếp hàng** sau task của phiên DSH khác (worker lock) | `.agents/queue/kit6-demo-ready.md` |
| Chưa làm | đăng ký kit #6 vào studio `sokinl-ai` (sau go-live, risk=high → cần anh duyệt); cập nhật AGENTS.md mục 1 + COORDINATION hiện trạng 5→6 kit | — |

### 12.1 Cập nhật 2026-10-23 14:59 — DEMO MP4 DONE + studio verified

- **Demo video kit #6: DONE.** `test6-product-promo-9x16/out/` đủ 8 file (master, master-social, poster, qc-report, shotlist, facts, CREDITS, README), không `captions.srt`; master `10442a5a…` = `renders/sokinl-ai.mp4`, 1080×1920@30, 18.100s, −14.0 LUFS, TP −2.4 dBFS, 0 black; social `357c1641…`. Gate A/B/C pass (`review/gates.json`, reviewer `kit-reviewer`, kind subagent; evidence `REVIEWER-AB.md`, `REVIEWER-C.md`). Bridge run `kit6-render__20261023-144603-27784` (done, wrapper QC 13/13).
- **Studio kit #6: DONE + verified độc lập** (reviewer: 6 kit trong registry + `/api/kits`, 5 kit cũ byte-identical, project `test6-product-promo-9x16` mở qua API/UI, public 302, backup `backup/sokinl-ai-code-pre6kit-20261023-1405.tgz`); evidence `HANDOFF-kit-reviewer-studio-verify-20261023.md`.
- **Còn / caveat:** (1) kit #6 template không có slot watermark → frame không có "SoKinL AI" (READY-AB mục 1 ghi sai, reviewer đã đính chính); (2) card-1 kicker + số "01" accent-on-accent kém tương phản (chữ phụ, đã accept); (3) API `/api/projects` trả `style=night-block` cho project pastel-band (chỉ metadata UI); (4) AGENTS.md mục 1 vẫn ghi 5 kit — cập nhật khi phiên khác thôi sửa file.

### 12.2 Phát hành 2026-10-23 — 5 video test + demo kit #6

- **PHÁT HÀNH**: 5 master `test5-*/out/master-9x16.mp4` + `test6-product-promo-9x16/out/master-9x16.mp4` (1080×1920@30, gate A/B/C pass) — release record `agentvid-kits-2026-10/RELEASE-2026-10-23.md` (sha256, social/poster/SRT matrix, caveat, checklist đăng).
- Archive bundle `releases/2026-10-23/` (master/social/poster/captions/qc + `MANIFEST.json` + `SHA256SUMS.txt`) xếp hàng qua cầu: task `.agents/tasks/release-6-master.md`, QC `python3 tools/verify-release-2026-10-23.py`.
- `AGENTS.md` mục 1 + 9 đã cập nhật 5 → 6 kit. **Chưa đăng lên nền tảng nào** (cần tài khoản/API của anh Long).

### 12.3 Cập nhật 2026-10-23 15:46 — FIX 2 CAVEAT + MP4 v2

- **Đóng caveat (1) watermark:** kit #6 có `runtime/brand-signature.js` nhưng chưa wire — đã thêm `#sig` + `/*BRAND:BEGIN*/` + load runtime (`template/index.html`), inject `window.BRAND` (`scripts/build-promo.mjs` + `scripts/lib/promo-inject.mjs`), hook `PP.brand→MotionKit.brand` (`template/scenes/promo-kit.js`); smoke `/tmp/kit6-smoke-polish` có `#sig` + `window.BRAND`; kit↔project 4/4 file SAME; backup `backup/kit6-polish-kit-pre-20261023-1507.tgz`.
- **Đóng caveat (2) contrast:** `scripts/lib/templates/pp-card.html` tách `--card-ink` contrast-safe (kicker/tag/số), giữ band giá accent; card-1 kicker 7.29:1 (worker)/7.61:1 (reviewer), số 7.23:1; card-3 8.82–9.11:1.
- **MP4 v2:** `test6-product-promo-9x16/out/master-9x16.mp4` sha256 **`058ba8a3…`** (34.98 MB, 1080×1920@30, 18.100s, −14.0 LUFS, TP −2.4, 0 black) + social `5e6c8b7c…`; watermark rõ 6/6 frame MP4 từ 3.0s (contrast 5.5–14.6:1); out/ v2 đủ 8 file, không captions. Gate **A/B/C v2 pass** (`require --gates A,B,C --purpose channel` OK, C stamp 15:44:52 artifactSha `058ba8a3…`); evidence `review/REVIEWER-AB-v2.md`, `REVIEWER-C-v2.md`, `gates.json`.
- **Runs:** `kit6-polish__20261023-150642-40785` (done, QC 16/16, 724k token) → `kit6-render-v2__20261023-153653-62619` (done, QC 15/15, 157k token). Backup out v1 `backup/kit6-polish-out-v1-20261023-1507.tgz`. **Cần:** cập nhật `RELEASE-2026-10-23.md` sha #6 `10442a5a…` → `058ba8a3…` sau khi release archive chạy lại.

### 13. Kit #9 big-canvas-mindmap — cài + golive 2026-10-30 12:0x

- **Kit #9 `agentvid-motion-big-canvas-mindmap-9x16` v1.3.0** cài từ zip tải 30/10 (`~/Downloads/agentvid-motion-big-canvas-mindmap-9x16 (1).zip`, sha256 `3ed4a55d…`, 130 file) → `~/.claude/skills/` **134 file** (21 file mới so staging 27/10: shared-audio, compose-synth-music, review_animatic/review_cuts, camera-transitions runtime…). White-label SoKinL AI đủ: brand.default.json, 3 logo + watermark (md5 khớp `sokinl-brand/assets`), SKILL.md/references/template 0 `AgentVid`; giữ identifier kỹ thuật.
- **Playbook** `~/.claude/skills/sokinl-kit-big-canvas/SKILL.md`; **router `sokinl-video` 8 → 9 kit**.
- **Studio**: `/api/kits` = **9** (`big-canvas` cuối danh sách); wizard `/index.html` thẻ 09 (nhóm Kiến thức & hướng dẫn → 5 kit); `app.js`/`simple.js` badge+style+placeholder; `web/studio-3d-live.html` **không đổi bố cục** (kit #9 không lên lưới 2×4). Smoke `new-project` OK, tạo project `big-canvas` qua API OK.
- **Golive**: `sokinl-ai/go-live.sh` 12:03 → https://studio.kimminso.com 200, `/advanced.html` 200, `/api/kits` public = 9. Tunnel named "sokinl-ai" + `caffeinate`.
- **Backup trước khi sửa studio**: `backup/sokinl-ai-code-pre9kit-20261030-1156.tgz`. Report chi tiết + rollback: `agentvid-kits-2026-10/STUDIO-KIT9-REPORT.md`.
- **Zip trùng bỏ qua**: `product-promo (1).zip` (md5 `81adcf88…`) + `explainer (1).zip` (`65e43ce8…`) = bản đã cài.
- **Video mẫu + poster thẻ 09 (30/10 12:5x)**: `big-canvas-sample-9x16/out/master-9x16.mp4` — 1080×1920 · 30 fps · 100,5 s · −14,2 LUFS · true peak −2,3 dBTP · 0 black frame; mix nhạc **5,3 dB dưới giọng** (`musicDb=-3`); `hyperframes check` 0 error/0 warning; `qc-video.sh` 9 pass 1 warn (bitrate thấp do giấy tĩnh). Poster `out/poster.jpg` (t=86,0 = cả bản đồ) → **`sokinl-ai/web/thumbs/big-canvas.jpg`** 618×1100, HTTP 200 cả local lẫn public. Nội dung: "Một video AI gồm những gì", 402 từ, 6 nhánh.
- **Safari thật cho Apple layer (30/10 12:5x)**: harness same-origin iframe chạy trong **Safari 27 / WebKit 605.1.15** → **26 PASS / 0 FAIL** (backdrop-filter blur(22px) saturate(180%) áp thật, `linear()` spring gate, apple-rise, `:has()`, focus-visible, 8 thẻ/4 cột, mobile 390 dồn 1 cột không tràn ngang). Bằng chứng: `sokinl-ai/docs/safari-1030-real-harness.png`, `safari-1030-home-1440.png`; harness: `tools/safari-apple-1030.html`. **iOS thật chưa test được** (máy không có Xcode/simulator, không có iPhone cắm) — audit CSS thấy 2 lỗ hổng iOS: không dùng `safe-area-inset`, input ở 390px là 15px (<16px → iOS tự zoom khi focus).
- **Poster thẻ 09 + fix iOS (30/10 13:0x, anh duyệt "b")**: wizard `web/index.html`+`web/simple.css` — thẻ 09 hiện poster 9:16 thật (cột preview 74→130 px, `grid-template-columns:132px minmax(0,1fr)`, plate `9:16`/`90–180s`), 8 thẻ khác không đổi. `web/studio-3d-live.html`: `text-size-adjust:100%`, input mobile **15→16 px** (hết iOS auto-zoom), `touch-action:manipulation`. Safari thật vẫn **26 PASS / 0 FAIL**; qc-ux-home PASS, qc-apple PASS, e2e-guide ALL PASS, qc-guide-data ok.
- **Review gate độc lập (30/10 13:38, Gemini Flash đã có lại credit)**: worker `gemini-3.8-flash-high` chạy **gate A + B** cho `big-canvas-sample-9x16` → stamp `A: pass`, `B: pass` (reviewer `gemini-3.8-flash-high (worker)`, kind model ≠ author `lead (DSH)`), checklist 6/6 + 5/5 đã tick kèm bằng chứng, `plain-retell.json` 8 scene. Verify độc lập: `python3 scripts/review-gate.py require --project . --gates A,B` → **review gates OK** (exit 0). **Gate C: pass** (30/10 13:53, cùng reviewer) — MP4 render lại bằng `render-and-verify --require-review` để có `review/render-receipt.json`, frame bundle `review/gatec/` (9 frame + 84 caption chunk); `status` = `A: pass; B: pass; C: pass`, `require --gates A,B,C` exit 0.
- **Dùng được cho demo bán**: `review-gate.py require --purpose sale` đã đủ 3 gate có reviewer-kind.
- **Còn lại của handoff cũ**: `HO-20261030-1146` đã đóng trước đó (picker + `files[]` ALL PASS). Kit #9 vẫn **chưa lên lưới 8 thẻ trang chủ** — chỉ hiện trong wizard (thẻ 09).
