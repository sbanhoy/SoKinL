---
loai: cong-cu
cap_nhat: 2026-12-17
nguon: kiểm `bash tools/skill-router.sh --stats` và `--list` 04/12/2026 (200 skill); AGENTS.md §1, §13.1, §14; anh Long lệnh 04/12 "làm map để biết còn dùng"
chu_so_huu: chi-huy
---
# Chọn skill: việc nào dùng skill nào

Agent chọn skill theo mô tả trong danh sách nạp đầu phiên, nên dễ bỏ sót khi có hơn 180 skill. Cách chống bỏ sót: **tra bảng này trước, rồi tra bộ định tuyến** nếu bảng chưa đủ.

**Kho:** skill của xưởng nằm ở `skills/` (một nguồn, 4 bên cùng thấy, danh sách `skills/SKILLS.md`): [[kho-skill]].

## Tra máy (luôn chạy được)
- `bash tools/skill-router.sh "<ý định>" [N]`: top N skill khớp ý định, có điểm và bậc (HOT/PLAYBOOK/LIBRARY/ARCHIVE).
- `bash tools/skill-router.sh --for-task <task.md|thư mục|câu mô tả>`: bó skill cho một task (DSH nhận bó này).
- `--list` liệt kê hết (khoảng 200); `--stats` đếm skill và token/turn của catalog.
- `.agents/catalog/SKILLS-TIERS.tsv` là bản chụp cũ (92 dòng) sinh bởi `tools/skill-tiers.py`: coi `--stats` là số thật.

## Bảng việc → skill (đã kiểm tên tồn tại 04/12/2026)
| Việc | Skill, theo thứ tự |
|---|---|
| Video talking-head | `minimal-talking-head` (gọi thẳng) |
| Video ngoài kit, cần tra thư viện | `ds-tao-video` (chỉ mở khi cần, không đọc trước; anh bỏ 18/12) |
| Video 9:16 theo kit SoKinL | `sokinl-video` (router) → đúng **1** `sokinl-kit-*` (16 kit: app-teardown, big-canvas, comic-hype, english-learning, explainer, farm-market, footage-bum, kinetic-type, life-problem, option-compare, product-promo, profile-intro, property, review, saas-demo, tech-brief) |
| Format lạ ngoài kit | `sokinl-custom-formats` |
| Video bằng Google Flow | `ds-flow-video` |
| Có footage, cắt dựng | `video-editing`, `remotion-video-creation`, `ui-demo` |
| Explainer nhạc/giọng | `explainer-english-learning-voice`, `explainer-english-learning-music`, `explainer-ai-for-business-music` |
| Hiệu ứng chữ nhạc/lời | `dance-lyric-fx-9x16` |
| Chép lời, cắt gọt lời từ giọng (talking-head) | `sokinl-tach-loi` (skill con «Tách lời» của `minimal-talking-head`) |
| Thumbnail, intro thương hiệu SoKinL, intro từng video (câu sốc lên đầu) | `sokinl-thumbnail-intro` (skill con «Thumbnail» của `minimal-talking-head`; Opus thiết kế, Gem tạo) |
| Kịch bản, văn tiếng Việt | `ds-viet-writing`, `quy-luat-content-viet` (tâm lý người xem Việt) |
| Bài viết, social, đăng nhiều nền tảng | `content-engine`, `article-writing`, `crosspost`, `brand-voice` |
| Ảnh, thumbnail | `ds-tao-anh`, `fal-ai-media`, `impeccable`, `design-dna` |
| UI/web/HTML/CSS (kèm `qc=` §14.4) | `impeccable`, `apple-design`, `pick-ui-library`, `prototype`, `mobile-native`, `framejam` |
| Chuyển động, GSAP, 3D | `motion-design`, `gsap-core`, `gsap-timeline`, `gsap-plugins`, `gsap-utils`, `gsap-performance`, `threejs-webgl` |
| Xây tính năng/mới | `brainstorming` → `writing-plans` → `executing-plans` hoặc `subagent-driven-development` (§13.1) |
| Sửa lỗi | `systematic-debugging` → `test-driven-development` |
| Trước khi báo xong | `verification-before-completion` |
| Review code | `requesting-code-review`, `receiving-code-review`; nhiều nhánh: `dispatching-parallel-agents`, `using-git-worktrees`, `finishing-a-development-branch` |
| Bảo mật | `security-audit` |
| Cài/chọn thêm skill | `ds-top-skill`, `find-skills`; dọn: `skill-stocktake`; viết skill mới: `writing-skills`, `writing-for-agents` |
| Nhận xét thẩm mỹ của anh | nằm trong skill loại video (talking-head: `skills/minimal-talking-head/`); skill gu đã bỏ 09/12 (§14.3) |

## Quy tắc dùng
1. Việc có trong bảng thì gọi skill đó, không đoán theo tên.
2. Việc không có trong bảng: chạy `skill-router.sh "<ý định>"` rồi chọn skill điểm cao nhất bậc HOT/PLAYBOOK.
3. Sửa bảng khi thêm/gỡ skill: chạy lại `--list`, kiểm tên, đổi `cap_nhat`.
4. Skill ECC (agent `code-reviewer`, `tdd-guide`, `planner`...) vẫn là skill/agent thường: chọn theo bảng trên, không có router riêng. Xem [[ecc]].

Xem [[studio-kits]], [[day-chuyen-video]], [[ecc]], [[00-bat-dau]].
