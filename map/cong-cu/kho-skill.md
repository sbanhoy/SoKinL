---
loai: cong-cu
cap_nhat: 2026-12-14
nguon: .agents/handoff/HO-20261209-thong-nhat-4-agent.md phần C (anh Long duyệt 09/12); tools/skill-sync.sh; đo `command-code skills list -d` 09/12
chu_so_huu: chi-huy
---
# Kho skill chung: một nguồn cho 4 bên

Anh cài một skill thì chỉ huy, Pro, Gem, DSH đều thấy. Nguồn duy nhất: **`$WS/skills/<thư-mục>/SKILL.md`** (git theo dõi).

## Vì sao chọn `skills/` (không chọn `.agents/skills/`)
- Đã có sẵn `skills/minimal-talking-head/` và luật §16 trỏ đúng đường này; không phải dời skill đang chạy.
- Thư mục thấy được ở gốc, Gem và người đọc mở bằng đường tương đối; `.agents/` là chỗ phiếu/hộp thư, không trộn.
- `.agents/skills/` trong repo sẽ bị command-code đọc như skill dự án, thành nguồn thứ hai chồng lên link.

## Ai thấy bằng cách nào
| Bên | Đọc ở đâu | Cách |
|---|---|---|
| Chỉ huy, Team, Pro (Claude Code) | `~/.claude/skills/<name>` | symlink về kho |
| DSH (command-code) | `~/.commandcode/skills/<name>` | symlink về kho; thắng bản trùng tên ở `~/.agents/skills` |
| Gem | `skills/SKILLS.md` | đọc bảng đầu phiếu, mở `SKILL.md` theo cột «đường» |

Tên link = `name:` trong frontmatter (vd. `skills/minimal-talking-head/` → `dsh-talking-head`; skill này chỉ Claude Team sửa, §16). Bản trùng tên còn nằm ở `~/.agents/skills` được thay bằng link (khử hai nguồn).

## Cài, gỡ, kiểm
- **Cài:** thả thư mục vào `skills/` (hoặc `bash tools/skill-sync.sh --import <đường>`), chạy `bash tools/skill-sync.sh`; cần ghi «ai dùng» khác «cả 4» thì thêm 1 dòng `skills/.ai-dung.tsv`. Commit cả `skills/SKILLS.md`.
- **Gỡ:** chuyển thư mục khỏi `skills/` (vào `_archive/`), chạy `bash tools/skill-sync.sh --prune-broken`.
- **Kiểm:** `bash tools/skill-sync.sh --check` (link 3 đích + SKILLS.md); pre-commit tự chạy `--check-repo` khi commit đụng `skills/`.
- Không bao giờ xoá: bản bị thay chuyển vào `~/.agents/skill-archive/skill-sync-<giờ>/`.

## Ngoài kho (cố ý)
- `sokinl-motion-*`, `sokinl-brand`: tầng đóng băng (§9), giữ nguyên ở `~/.claude/skills`.
- `impeccable`: skill hãng có file chạy nhị phân, là máy của bộ kiểm §14.4; giữ ở `~/.agents/skills/impeccable`.
- `tools/skill-tiers.py` (HOT/LIBRARY) vẫn chạy được: nó chỉ chuyển link, kho không đổi.

## Mốc 09/12/2026
Nhập 78 skill + minimal = 79 skill; 207 link đổi; 19 link hỏng (bộ emilkowalski `x-*`, `cua-driver`) chuyển vào archive. `mobile-native` sửa YAML (DSH trước bỏ qua). DSH liệt kê 86 skill toàn cục.

Xem [[chon-skill]], [[goc-repo]], [[gemini]], [[vung-cam]], [[00-bat-dau]].

## Skill đã cài: nguồn và ghi chú bảo trì
Chuyển từ `AGENTS.local.md` mục 5 ngày 14/12/2026 (báo cáo Gem `toi-uu-load-token-agent`, anh Long duyệt) để DSH không phải nạp ở mọi phiên.

| Nhóm | Skill | Nguồn / ghi chú |
|---|---|---|
| Gu thẩm mỹ | 14 skill `emilkowalski/skills` | Bỏ `write-swift`, `animate-expo`. Đã gỡ cờ `disable-model-invocation` ở `prototype` + `pick-ui-library` để DSH tự nạp. Cập nhật: clone `--depth 1` rồi `cp -R` đè |
| Motion | `motion-design` | Của LottieFiles (MIT), có `director/`, `patterns/`, `reference/` |
| Design DNA | `design-dna` | Của zanwei (MIT). Đo màu: `node scripts/measure-colors.mjs ref.png`; selftest `node --test scripts/test/` = 9/9 |
| GSAP | 8 skill `gsap-*` | Mirror sang `~/.agents/skills` vì DSH chỉ nạp thư mục này |
| 3D | `threejs-webgl` | Của freshtechbro (MIT), có `assets/starter_scene` (three 0.160 qua importmap CDN) |
| Impeccable | `impeccable` | Của pbakaus (Apache 2.0). Cài/cập nhật bằng `bash tools/impeccable-install.sh`, không dùng `npx impeccable install` (`~/.npm/_cacache` có file root-owned, sandbox chặn ghi `$HOME`). Quét slop: `~/.agents/skills/impeccable/scripts/impeccable detect <path>`. Cầu cho worker: `bash tools/impeccable-agent.sh context\|floor\|check` |
| Superpowers | 15 skill `obra/superpowers` v7.0.1 | Mirror 2 nơi. Bootstrap: plugin Host `@local/dsh-superpowers` (nguồn `tools/dsh-superpowers`) đọc `using-superpowers/SKILL.md` và bơm vào `agent/created`. Gỡ: `plugin_manager remove_bundle @local/dsh-superpowers` |
| Viết tài liệu | `writing-for-agents`, `pr` | Của mattpocock (MIT, commit `4ae2317`). Gốc giữ nguyên, kèm `INSTALL-NOTE.txt`. Không lấy `grill-me`, `tdd`, `to-spec`, `handoff` (trùng skill đã có) |
| Video | `dance-lyric-fx-9x16` | Nguồn `~/Downloads/dance-lyric-fx-9x16.zip`. Đã vá lỗi `-nostdin` trong `scripts/dfx.py`. Chạy lite với `DFX_HOME="$PWD/tmp/dfx-home"` |

- Remotion + R3F: dùng `<ThreeCanvas>` + `useCurrentFrame()`. `useFrame()` chạy realtime nên nhấp nháy khi render.
- Skill mới vào catalog ngay sau khi copy vào `~/.agents/skills`.
- Phân tầng: `python3 tools/skill-tiers.py` (HOT 31, PLAYBOOK 35, LIBRARY 25). Ngân sách và phép thử: `map/quy-trinh/chuan-harness.md`.
