---
loai: cong-cu
cap_nhat: 2026-12-09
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
- **Kiểm:** `bash tools/skill-sync.sh --check` (link 3 đích + SKILLS.md + gu đã che); pre-commit tự chạy `--check-repo` khi commit đụng `skills/`.
- Không bao giờ xoá: bản bị thay chuyển vào `~/.agents/skill-archive/skill-sync-<giờ>/`.

## Ngoài kho (cố ý)
- `ds-gu-anh-long`: gu riêng, chỉ anh mở (§14.3). Script đặt bản KHOÁ ở `~/.commandcode/skills/ds-gu-anh-long` để che bản gu nằm ở `~/.agents/skills` (09/12 đo thấy DSH liệt kê được gu: đã che).
- `agentvid-motion-*`, `sokinl-brand`: tầng đóng băng (§9), giữ nguyên ở `~/.claude/skills`.
- `impeccable`: skill hãng có file chạy nhị phân, là máy của bộ kiểm §14.4; giữ ở `~/.agents/skills/impeccable`.
- `tools/skill-tiers.py` (HOT/LIBRARY) vẫn chạy được: nó chỉ chuyển link, kho không đổi.

## Mốc 09/12/2026
Nhập 78 skill + minimal = 79 skill; 207 link đổi; 19 link hỏng (bộ emilkowalski `x-*`, `cua-driver`) chuyển vào archive. `mobile-native` sửa YAML (DSH trước bỏ qua). DSH liệt kê 86 skill toàn cục.

Xem [[chon-skill]], [[goc-repo]], [[gemini]], [[vung-cam]], [[00-bat-dau]].
