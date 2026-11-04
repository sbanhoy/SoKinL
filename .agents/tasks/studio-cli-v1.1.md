# Task: studio-cli v1.1 — sửa check TTS + nối feedback về Telegram

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-31T16:25+07:00
write_scope=studio-cli/**
qc=node --test studio-cli/tests/
qc=node studio-cli/bin/studio.mjs doctor --json > /tmp/d2.json
qc=node -e "const d=require('/tmp/d2.json');const ids=d.checks.map(c=>c.id);if(new Set(ids).size!==ids.length)process.exit(1);if(ids.length!==19)process.exit(1);for(const id of ['tts_vi','tts_vieneu','keys']) if(!ids.includes(id)) process.exit(1)"
qc=node -e "const d=require('/tmp/d2.json');const v=d.checks.find(c=>c.id==='tts_vieneu');if(v.status!=='ok')process.exit(1)"
qc=STUDIO_HOME=$(mktemp -d) node studio-cli/bin/studio.mjs feedback "thử góp ý" --no-send --json > /tmp/fb.json
qc=node -e "const f=require('/tmp/fb.json');if(!f.saved)process.exit(1)"
qc=STUDIO_HOME=$(mktemp -d) node studio-cli/bin/studio.mjs feedback --list --json
qc=grep -q "api.telegram.org" studio-cli/bin/studio.mjs
qc=grep -q "vieneu-env" studio-cli/bin/studio.mjs
-->

## Mục tiêu

Sửa `studio-cli/` (đã có: `bin/studio.mjs` 1328 dòng, `tests/studio.test.mjs` 194 dòng) hai việc:

**A. Check TTS báo sai.** Bản v1 dò `python3 -c "import vieneu"` bằng Python hệ thống nên báo thiếu. **Sự thật: VieNeu đã cài**, trong venv dùng chung của các kit AgentVid: `~/.agentvid/vieneu-env/bin/python` (Python 3.12, `import vieneu` OK, thư mục 2,8 GB). Đây mới là engine giọng đọc chính của studio.

**B. Nối kênh góp ý về Telegram** để người nhận (DSH) đọc lại và lên kế hoạch sửa.

## Input

- `studio-cli/bin/studio.mjs`, `studio-cli/tests/studio.test.mjs`.
- Venv thật: `${AGENTVID_HOME:-$HOME/.agentvid}/vieneu-env/bin/python` (Windows: `Scripts/python.exe`).
- Bot API: `POST https://api.telegram.org/bot<TOKEN>/sendMessage` với `chat_id`, `text`.
- Không server riêng. Không thêm dependency.

## Việc phải làm

### A. TTS

1. Sửa check **`tts_vi`** (group `audio`, label "Giọng đọc tiếng Việt"). Dò theo **đúng thứ tự ưu tiên của pipeline**:
   1. `vieneu` trong venv `${AGENTVID_HOME:-$HOME/.agentvid}/vieneu-env/bin/python -c "import vieneu"` — engine chính, offline, miễn phí.
   2. `edge-tts` trong PATH (cloud, cần mạng).
   3. `gtts-cli` trong PATH (cloud).
   4. macOS `say` có giọng `Linh` / `vi_VN` (offline, giọng máy).
   - `ok` nếu mục 1 hoặc 2 có; `warn` nếu chỉ có 3 hoặc 4; `fail` nếu không có gì.
   - `detail`: engine sẽ dùng + phiên bản/đường dẫn ngắn. `fix`: lệnh cài engine còn thiếu.
2. Sửa check **`tts_vieneu`** (group `audio`, label "VieNeu TTS (local, offline)"):
   - `ok` khi venv import được `vieneu` (chạy thử bằng python của venv, timeout 15s).
   - `fail` khi không có venv hoặc import lỗi; `fix`: `python3 scripts/setup-vieneu.py` (ghi rõ ~1,1 GB, 2–5 phút).
   - Detail ghi đường dẫn venv và dung lượng thư mục nếu lấy được.
3. Tổng **đúng 19 check**, id duy nhất (giữ nguyên 17 check cũ còn lại: `node, python, git, jq, ffmpeg, ffprobe, loudnorm, chrome, vn_fonts, whisper, ram, disk, studio_home, keys, workspace_kits, render_lock, network`).

### B. Feedback → Telegram

4. Mọi lệnh ghi dùng gốc `$STUDIO_HOME` (mặc định `~/.studio`); test trỏ vào `mkdtemp`, không chạm `~/.studio` thật.
5. `studio feedback "<text>" [--no-send] [--json]`:
   - Luôn append JSONL vào `$STUDIO_HOME/feedback/inbox.jsonl` (`{id, ts, text, studioVersion, platform, sent}`).
   - Gửi Telegram **chỉ khi** đủ token + chat id và không có `--no-send`:
     - token: env `STUDIO_TG_TOKEN` → `$STUDIO_HOME/keys/telegram.token`
     - chat: env `STUDIO_TG_CHAT` → `$STUDIO_HOME/config.json` khoá `telegram.chat`
   - Thiếu cấu hình → **không gọi mạng**, in hướng dẫn `studio keys set telegram.token` + `studio config set telegram.chat <id>`, exit 0.
   - `--json` → `{saved:true, path, sent:boolean, reason?}`.
   - Nội dung gửi: `🎬 Góp ý studio v<ver>` + text + `· <os>/<arch>`, tối đa 3900 ký tự (cắt theo code point).
6. `studio feedback --list [--json] [--limit N]`: đọc inbox, in `ts · text`, `--json` trả mảng; mặc định 20 mục mới nhất.
7. `studio config set <key> <value>` / `studio config get <key>`: đọc/ghi `$STUDIO_HOME/config.json`.
8. Lỗi mạng: bắt, in gợi ý, **không crash**; entry giữ `sent:false`.
9. Timeout gửi 8s (`AbortSignal.timeout`).

### C. Test

10. Thêm test cho: `resolveTelegramConfig` (đủ/thiếu), `sendTelegram` (inject `fetchImpl`, không gọi mạng thật), `buildFeedbackEntry`, `readFeedbackEntries` với `--limit`, và map engine của `tts_vi` (truyền danh sách engine giả, không chạy lệnh thật). Tổng ≥ 12 test, pass hết, **zero network**.

### D. README

11. Cập nhật `studio-cli/README.md`: mục "Gửi góp ý về Telegram" (2 lệnh seed) + bảng 19 check.

## Acceptance (đo được)

- [ ] `doctor --json`: đúng 19 check, id không trùng, có `tts_vi`, `tts_vieneu`, `keys`.
- [ ] Trên máy này `tts_vieneu` phải là `ok` (venv tồn tại thật) — qc kiểm.
- [ ] `doctor` người đọc: không còn dòng nào nói thiếu VieNeu.
- [ ] `feedback --no-send --json` → `saved:true`, exit 0.
- [ ] `feedback --list --json` trả mảng.
- [ ] Mọi `qc=` pass; không file nào ngoài `studio-cli/**` bị sửa.

## Ràng buộc

- Tiếng Việt có dấu cho thông điệp người dùng; key JSON tiếng Anh.
- **Không bao giờ in token** ra stdout/stderr/log/test.
- Zero network trong `doctor`, `--no-send`, `--list`, và mọi test.
- Giữ nguyên hành vi cũ của `setup`, `report`, `keys`, `install.sh` trừ khi cần.
- macOS chính; Linux `skip` gọn, không crash.
- Tối đa 40 phút.

## Gợi ý kỹ thuật

- Dò venv: `existsSync(py)` rồi `execFileSync(py, ['-c','import vieneu'], {timeout:15000})`.
- Tách hàm thuần để test: `pickTtsEngine({hasVieneu, hasEdge, hasGtts, hasSayLinh})`, `resolveTelegramConfig`, `sendTelegram`.
- `say -v '?' | grep -i 'linh\|vi_VN'` timeout 3s, bọc try/catch.
- Cắt text an toàn theo code point.

## Báo cáo cần có

- Tóm tắt; file đã sửa; kết quả từng `qc=`; rủi ro; việc tiếp theo.
