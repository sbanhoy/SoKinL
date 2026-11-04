# Patch 2026-11-01 — gắn `--profile` (voice-map.json) cho 8 kit AgentVid

## Vì sao

`ds-tao-video/scripts/voiceover.py` đã có `--profile` (chọn giọng theo loại video qua
`voice-map.json`), nhưng tầng kit thì không: mỗi kit tự hard-code một giọng trong
`theme.json` (`Hải Đăng`, `Ngọc Huyền`, `Thanh Bình`…) và playbook còn copy nguyên
`[--voice="Hải Đăng"]` vào lệnh scaffold → mọi video ra cùng một giọng, lệch bảng phân loại.

## Sửa gì (8 kit `~/.claude/skills/agentvid-motion-*`)

| File | Thay đổi |
|---|---|
| `scripts/lib/resolve-project-voice.mjs` | thêm `readVoiceMap()`, `profileVoice()`, `VOICE_MAP_PATH`; `resolveProjectVoice({ profile, voiceMap })` |
| `scripts/new-project.mjs` | thêm `--profile=<loại video>`, `--list-profiles`; truyền `profile: args.value("profile") \|\| theme.voiceProfile` |
| `theme.json` | `"voiceProfile": "<loại>"` (6 kit có voice; 2 kit music-only thì không) |
| `scripts/tests/resolve-project-voice.test.mjs` | +1 test thứ tự ưu tiên của profile |
| `sokinl-kit-*/SKILL.md` (5 playbook) | lệnh scaffold có `[--profile=…]`, bỏ `--voice="<tên cũ>"` cứng |

Thứ tự ưu tiên (thấp → cao): `theme.json` → **profile** (`voice-map.json`) → `~/.agentvid/voice.json`
→ `--voice/--region/--engine`.
Profile chỉ đổi **tên giọng VieNeu khi video tiếng Việt**; tempo/style của theme giữ nguyên.

## Kết quả

| Kit | profile | giọng |
|---|---|---|
| tech-brief | tech-brief | Mai Anh |
| big-canvas-mindmap | big-canvas | Thiện Minh |
| comic-hype | comic-hype | Adam bựa |
| farm-market | farm-market | Thùy Dung |
| option-compare-basic / -pro | option-compare | Minh Đức |
| product-promo, profile-intro | — | music-only, không có voice |

## Verify

```bash
node ~/.claude/skills/agentvid-motion-tech-brief-9x16/scripts/new-project.mjs --list-profiles
node ~/.claude/skills/agentvid-motion-tech-brief-9x16/scripts/new-project.mjs /tmp/x --language=vi   # -> voice Mai Anh
(cd ~/.claude/skills/agentvid-motion-tech-brief-9x16 && node --test scripts/tests/resolve-project-voice.test.mjs)  # 8/8
```

## Rollback

Bản gốc của **mọi** file đã sửa nằm ở `.agents/backup/kits-voice-profile-20261101/`
(giữ nguyên cây thư mục) — copy ngược về `~/.claude/skills/` là xong.

## Ghi chú

- `apply.py` (dry-run mặc định) là script đã dùng; `resolve-project-voice.mjs` là bản chuẩn
  được rải cho cả 8 kit (giữ EOL gốc từng file).
- `voice-map.json` vẫn là **nguồn duy nhất** — sửa giọng ở đó là mọi kit đổi theo, không sửa kit.
- Chưa xử lý: `product-promo` + `profile-intro` là music-only nên profile `product-promo`
  (Trúc Ly) chưa có chỗ dùng; nếu sau này thêm voice cho 2 kit đó thì chỉ cần điền `voiceProfile`.

## Lưới an toàn (thêm 2026-11-01 03:50, sau khi anh Long lo "lỡ chọn giọng không phù hợp")

| Lớp | Cách | Lệnh / biến |
|---|---|---|
| 1 | Cờ tay luôn thắng bảng profile | `--voice="Ngọc Huyền"`, `--region=nam` |
| 2 | Gu cá nhân thắng bảng profile | `~/.agentvid/voice.json` |
| 3 | Profile chỉ áp cho video VI + engine VieNeu | (tự động) |
| 4 | Tên giọng/loại video sai → dừng trước khi tạo project | (tự động) |
| 5 | **Tắt toàn bộ profile** (về đúng hành vi cũ) | `STUDIO_VOICE_PROFILE=off` |
| 6 | **Đo lại giọng sau render** (bắt ca rơi về giọng mặc định) | `python3 tools/voice-verify.py <project>` |
| 7 | **Rollback toàn bộ 8 kit** | `bash tools/voice-profile-rollback.sh --apply` |

Bằng chứng (2026-11-01): farm-market render thật → `✓ Thùy Dung, female 222 Hz` (mẫu gốc 214,6 Hz);
project giả khai `Thiện Minh` nhưng audio nữ 204 Hz → `✗ exit 1`; `STUDIO_VOICE_PROFILE=off` → farm-market
ra lại `Ngọc Huyền`; resolver test 8/8 × 8 kit.
