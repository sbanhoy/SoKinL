# SKILLS-MAP — 3 tầng skill của workspace này

**Cập nhật:** 2026-10-30 · **Người làm:** DSH (lead) theo lệnh anh Long · **Trạng thái:** đã thực thi & verify

> Bối cảnh: workspace từng nạp **108 entry skill vào mọi turn** (~7.1k token mô tả/turn), 42% là rác với công việc content/video
> (`source-command-*` của Claude cũ, security/laravel/django…), mô tả không có câu "dùng khi nào" → agent chọn sai skill.
> Đã dọn thành 3 tầng, cắt còn **41 entry (~5,652 token/turn)** mà vẫn tra/dùng được 100% skill cũ.

---

## 0. Sự thật kỹ thuật quan trọng nhất (đo được, 2026-10-30)

| Câu hỏi | Kết quả đo |
| --- | --- |
| Catalog skill của DSH đọc từ đâu? | **Chỉ `~/.agents/skills/`** (glob `*/SKILL.md` một cấp) + skill đóng gói sẵn của DSH (`office*`, `cordis*`, `dsh-badge`, `agent-experience`) |
| `~/.claude/skills/` có được DSH nạp? | **KHÔNG nạp vào catalog DSH.** Đây là tầng cho Claude Code + nơi giữ bản thật → dùng làm **STORE** |
| Skill có cần frontmatter đủ không? | **Có.** Thiếu `name:` / `description:` / hoặc `description` chứa `": "` không quote (YAML hỏng) → **skill bị loại khỏi catalog âm thầm** (đã gặp đúng 3 ca, xem §4) |
| `disable-model-invocation: true` | Skill **không xuất hiện** trong catalog (chỉ gọi tay được nếu agent tự đọc file) |

Hệ quả: muốn một skill nằm trong catalog → phải có mặt ở `~/.agents/skills/<tên>` (thư mục thật hoặc symlink đều được).

---

## 1. Ba tầng

| Tầng | Nơi lưu | Vào catalog? | Số lượng | Chi phí/turn | Nhận diện |
| --- | --- | --- | --- | --- | --- |
| **HOT** | `~/.agents/skills/` (symlink) → bản thật `~/.claude/skills/` | ✅ | **27** | **~2,601 token/turn** | `[HOT]` |
| **PLAYBOOK** | giữ nguyên `~/.claude/skills/<kit>/` (KHÔNG dời, KHÔNG sửa) | ❌ | **15** | 0 | `[PLAYBOOK]` |
| **LIBRARY** | `~/.agents/skill-library/<tên>/` | ❌ | **55** | 0 | `[LIBRARY]` |
| **ARCHIVE** | `~/.agents/skill-archive/<tên>/` | ❌ | **56** | 0 | `[ARCHIVE]` |

Nguồn sự thật từng skill: [`.agents/catalog/SKILLS-TIERS.tsv`](SKILLS-TIERS.tsv) (cột `tier · name · paths · note`).

### HOT — 27 skill (nạp mọi turn)
- **Dây chuyền video (4):** `ds-tao-video`, `ds-flow-video`, `sokinl-video` (router, mô tả đã liệt kê sẵn 9 kit), `sokinl-custom-formats`
- **Nội dung/tiếng Việt (5):** `article-writing`, `content-engine`, `crosspost`, `brand-voice`, `quy-luat-content-viet`, `ds-viet-writing`
- **Gu motion/UI — bộ Emil (8):** `emil-design-eng`, `animate`, `review-animations`, `animation-vocabulary`, `animation-performance`, `find-animation-opportunities`, `improve-animations`, `remove-animations`, `break-ui`
- **Design/tools (6):** `apple-design`, `remotion-video-creation`, `video-editing`, `ui-demo`, `fal-ai-media`
- **Vận hành skill (3):** `ds-top-skill`, `skill-stocktake`, `find-skills` (tìm & cài skill từ hệ sinh thái qua `npx skills` — bổ trợ cho `skill-router` vốn chỉ tra skill **local**)

### PLAYBOOK — 15 kit (ngoài catalog, file nguyên vẹn)
8 × `agentvid-motion-*` (engine) + 7 × `sokinl-kit-*` (playbook). Vì sao không để trong catalog: 15 mô tả của chúng chiếm **3,135 token/turn** (kit product-promo 1.582 ký tự ≈ 440 token).
Cách dùng **không cần catalog** (đúng như AGENTS.md §1 vốn quy định):
```bash
read ~/.claude/skills/sokinl-kit-farm-market/SKILL.md      # playbook của kit
read ~/.claude/skills/agentvid-motion-farm-market-9x16/SKILL.md  # engine
# hoặc tra: bash tools/skill-router.sh "video bán nông sản"  -> in ra path
```
Khôi phục vào catalog khi cần: `python3 tools/skill-tiers.py --restore sokinl-kit-farm-market` (chỉ tạo 1 symlink, không sửa file kit; `--hide` để rút ra lại).

### LIBRARY — 56 skill (tra khi cần, không tốn token)
Gồm ECC/harness infra (`agent-*`, `blueprint`, `council`, `eval-harness`, `verification-loop`…), research/outbound (`market-research`, `lead-intelligence`, `seo`…), media phụ trợ (`video-shotcraft`, `videodb`, `manim-video`, `google-flow-scripting`, `anatomy`, `img2threejs`, 3 × `explainer-*`), social API (`scrapecreators-api`, `x-api`).

### ARCHIVE — 56 skill (rác với workspace này, giữ file không nạp)
42 × `source-command-*` (lệnh Claude cũ đã migrate) + 14 × code-stack/security (`laravel`, `django`, `springboot`, `hipaa`, `defi-amm`, `evm-token-decimals`, `nodejs-keccak256`, `perl`, `typesafe-ai`, `security-*`…).

---

## 1b. Chuỗi 3 công cụ — dùng đúng thứ tự

| Bước | Công cụ | Trả lời câu hỏi |
| --- | --- | --- |
| 1. Tìm trong **hệ sinh thái** | skill `find-skills` → `npx skills find "..."` | "có skill nào làm được X chưa?" (mạng, cài được) |
| 2. Tra trong **máy** | `bash tools/skill-router.sh "..."` | "máy mình đã có skill nào khớp?" (local, 153 skill, gắn tầng) |
| 3. Phân tầng cái mới cài | `python3 tools/skill-tiers.py --plan` rồi `--apply` | "skill vừa cài nên vào HOT/LIBRARY/ARCHIVE?" |

⚠️ `find-skills` chạy `npx skills add` = **ghi file thật vào `~/.claude/skills`** → sau **mỗi lần cài**, chạy bước 3, nếu không catalog sẽ phình lại và mất cân bằng tầng.

## 2. Ba lệnh dùng hàng ngày

```bash
# 1) TRA skill theo ý định (deterministic, có IDF + đồng nghĩa, gắn nhãn HOT/LIBRARY/ARCHIVE)
bash tools/skill-router.sh "animation review"      # thử: "motion easing", "viết caption", "render Remotion"
bash tools/skill-router.sh --stats                 # đếm theo tầng + token/turn
bash tools/skill-router.sh --list                  # 153 skill + 1 dòng mô tả

# 2) KÉO một skill LIBRARY/ARCHIVE về catalog (1 lệnh, không copy file)
python3 tools/skill-tiers.py --restore write-swift

# 3) HẠ một skill HOT ra khỏi catalog
python3 tools/skill-tiers.py --hide animation-performance
```

Quản trị toàn cục: `python3 tools/skill-tiers.py --status` · `--plan` (xem trước) · `--apply` (hội tụ về đúng 4 tầng; idempotent, chạy lại an toàn).

Rollback 100% (đưa tất cả về catalog như trước 2026-10-30):
```bash
for d in ~/.agents/skill-library/* ~/.agents/skill-archive/*; do
  [ -d "$d" ] && ln -sfn "$d" ~/.agents/skills/"$(basename "$d")"; done
```
(Không xoá gì: mọi file gốc vẫn nằm nguyên trong `skill-library/` / `skill-archive/` / `~/.claude/skills/`.)

---

## 3. Quy trình thêm skill mới (để không phình lại)

1. Cài vào `~/.claude/skills/<tên>/` (hoặc `writings/rd-repos/…` + symlink) — **không** đặt thẳng vào `~/.agents/skills` trừ khi đã quyết là HOT.
2. Viết frontmatter **hợp lệ**: `name:` + `description:` có câu *"Dùng khi / Use when …"* (mô tả ~120–350 ký tự; >600 ký tự là lãng phí token mỗi turn).
3. Phân tầng: sửa `HOT`/`ARCHIVE` trong [`tools/skill-tiers.py`](../../tools/skill-tiers.py) rồi `--apply`; kiểm bằng `--status` (HOT tăng ⇒ token/turn tăng).
4. Cập nhật dòng tương ứng trong [`.agents/catalog/THIRD-PARTY-SKILLS.md`](THIRD-PARTY-SKILLS.md) nếu skill lấy từ repo ngoài.

---

## 4. Sửa frontmatter đã làm trong lần dọn này (có backup `.bak-20261030`)

| File | Lỗi | Sửa |
| --- | --- | --- |
| `~/.claude/skills/ds-viet-writing/SKILL.md` | `description` chứa `": "` không quote → YAML hỏng, skill bị loại âm thầm | bọc `"…"` |
| `~/.claude/skills/sokinl-custom-formats/SKILL.md` | **không có frontmatter** → không thể vào catalog | thêm `name` + `description` |
| `~/.agents/skills/skill-stocktake/SKILL.md` | thiếu `name:` | thêm `name: skill-stocktake` |
| `writings/rd-repos/emilkowalski-skills/skills/review-animations/SKILL.md` | `disable-model-invocation: true` → không hiện catalog | bỏ dòng đó (**khác upstream**, ghi ở THIRD-PARTY §2.7) |

---

## 5. Đo lại hiệu quả

| Chỉ số | Trước 2026-10-30 | Sau | Ghi chú |
| --- | --- | --- | --- |
| Entry skill nạp mỗi turn | ~108 | **27** (+12 builtin DSH) | −75% ứng viên ⇒ ít nhiễu chọn sai |
| Token mô tả/turn | ~7,074 | **~2,601** | −63% |
| Skill vẫn tra/dùng được | 153 | **153** | LIBRARY/ARCHIVE dùng qua `skill-router` + `--restore` |
| Skill bị loại âm thầm | 4 | **0** | xem §4 |

**Kit video KHÔNG bị sửa 1 byte nào** trong toàn bộ lần dọn: `sha1` của `sokinl-kit-farm-market/SKILL.md` và `agentvid-motion-product-promo-9x16/SKILL.md` trước/sau giống nhau; 15 kit chỉ bị *rút symlink* khỏi `~/.agents/skills/`.
