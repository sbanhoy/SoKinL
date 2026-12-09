# Cài 2 kit mới — dance-lyric-fx (skill) + website-build-reel (house kit)

- Ngày: 2026-11-06
- Người yêu cầu: anh Long
- Nguồn: `~/Downloads/dance-lyric-fx-9x16.zip`, `~/Downloads/website-build-reel.zip`
- Khuôn tham chiếu: port `kinetic-type` / `app-teardown` của Gemini 4
  (`docs/superpowers/plans/2026-11-05-kit-kinetic-type-port.md`)

## Ý định

Anh tải 2 gói kit từ cộng đồng AgentVid/ReelCrew. Cài để dùng được trong workspace,
đồng thời giữ đúng cách Gemini 4 đã dựng kit: có thư mục nguồn, có entry trong
`sokinl-ai/app/kits.mjs`, qua cổng kiểm.

Khác biệt căn bản giữa 2 gói:

| Gói | Kiến trúc | Cài thế nào | Vì sao |
|---|---|---|---|
| `dance-lyric-fx-9x16` | Python `dfx.py`: RVM tách người, faster-whisper, OpenCV bám đầu, Chrome chụp frame, ffmpeg | **Skill** ở `~/.agents/skills` + mirror `~/.claude/skills` | Port sang HyperFrames sẽ mất tách người/bám đầu; bản house chỉ còn overlay chữ, là kit khác chất |
| `website-build-reel` | HTML + GSAP (`build-reel.js`), chuỗi lệnh `reelcrew` | **House kit** `kits/kit-website-build-reel` (16:9) | Engine vốn là DOM+GSAP đúng hệ HyperFrames; thay `reelcrew` bằng Chrome/Puppeteer + ffmpeg của house |

## Quyết định (anh đã chọn)

1. Hướng lai: website port house, dance cài skill.
2. Làm dance trước, website sau.

## Phase A — dance-lyric-fx-9x16 thành skill

1. `scope-claim` hai thư mục đích (đường dẫn tuyệt đối, ngoài workspace).
2. Copy nguyên gói vào `~/.agents/skills/dance-lyric-fx-9x16` và
   `~/.claude/skills/dance-lyric-fx-9x16`; `chmod +x` cho `scripts/*.py`, `*.mjs`.
3. Kiểm frontmatter `name`/`description`; thêm ghi chú cài đặt máy này
   (`uv` chưa có, Python 3.12 sẵn) vào `AGENTS.local.md` mục mới.
4. Setup môi trường lite chạy nền, log `/tmp/dfx-setup.log`:
   `python3.12 scripts/dfx.py setup` (hoặc `uv` nếu cài được). Không chặn turn.
5. Smoke test tối thiểu, không cần clip thật:
   - `dfx.py --help` exit 0
   - tạo clip 5s bằng ffmpeg (`testsrc` + sine) → `dfx.py init` → có `media/base.mp4`
   - `dfx.py analyze` với `data/loi-bai.txt` giả → có `data/lyrics.txt`
   - `dfx.py shots` → có `renders/shots/sheet.jpg`
6. Ghi `README-CAI.md` trong thư mục skill: lệnh setup, chỗ đặt model, cách gọi.

**Không làm:** không sửa SKILL.md gốc ngoài phần ghi chú cài đặt; không tải model
vào workspace; không commit thư mục skill vào repo.

## Phase B — website-build-reel thành house kit 16:9

1. **G0** thêm slot #41 vào `.agents/state/kit-roadmap.md`.
   **G1** `sokinl-ai/docs/research/KIT-website-build-reel.md` ≥3 nguồn URL
   (trang gốc AgentVid/ReelCrew + 2 video tham chiếu).
2. Scaffold `kits/kit-website-build-reel/` từ `kits/kit-kinetic-type`:
   `index.html` 1920×1080, `website-build-reel.css`, `scenes/*.js`, `runtime/`,
   `scripts/` house, `.npmrc cache=/tmp/npmcache`.
3. Port engine `build-reel.js` (giữ timeline, wireframe, cursor, counter, accent);
   thay `reelcrew render/music/mix/deliver/check` bằng:
   - render: `scripts/render-and-verify.mjs` của house
   - nhạc: dùng `music/bed-synth-104bpm.mp3` + `score.json` đóng trong gói (CC0/ReelCrew)
   - mix/check: `ffmpeg` + `qc-kit.mjs`
4. 3 style đổi bằng `#root[data-style]` (`wire-blue`, `night-grid`, `paper-build`).
5. `data/theme.json` (`narration:"none"`, `voices:{}`), `storyboard.json`,
   `timeline-config.json` 20s; `node scripts/build-timeline.mjs`.
6. `kits.mjs`: entry `website-build-reel` (aspect 16:9, `createMode:"kit-copy"`),
   không thêm vào `HIDDEN_KITS`.
7. 7 cổng: render master 20s 1920×1080 → `qc-kit.mjs` PASS → `theme-gate --strict`
   PASS → `power-gate` PASS → `impeccable check` PASS → POST `/api/projects` 201 →
   `/api/kits` +1.

## Không làm

- Không sửa 40 kit đang live, không đụng `kits/kit-kinetic-type`, `kit-beat-motion`.
- Không cài `reelcrew` (không có license/key trên máy).
- Không đổi `TYPES`/UI công khai khi chưa có anh duyệt riêng.

## Rủi ro và cách hạ

| Rủi ro | Cách xử |
|---|---|
| Studio chưa từng render house kit 16:9 | Thử POST + render thật ở Phase B; fail thì giữ kit ở mức skill 16:9, báo anh |
| Setup dance tải ~600 MB, mạng yếu | Chạy nền, log rõ; fail thì vẫn dùng được phần analyze/shots bằng ffmpeg |
| Worker Gemini đang lỗi đăng nhập Antigravity | Phase B làm bằng script local; nếu cần LLM thì dùng `command-code` free |

## Verify cuối

```bash
# dance
python3.12 ~/.agents/skills/dance-lyric-fx-9x16/scripts/dfx.py --help
ls ~/.cache/dance-lyric-fx

# website
node tools/kit-gate/theme-gate.mjs --strict | tail -3
node tools/kit-gate/qc-kit.mjs kits/kit-website-build-reel/renders/master-16x9.mp4 --kit website-build-reel --expect-sec 20
curl -s http://127.0.0.1:4317/api/kits | python3 -c "import sys,json;print(len(json.load(sys.stdin)))"
```
