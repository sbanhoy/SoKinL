---
loai: luat
cap_nhat: 2026-12-08
nguon: $WS/AGENTS.md §9, §14.3, §16 (bản đầy đủ trước 28/11, .agents/backup/agents-chuan-7-khu-20261128/); plans/claudeteam-th-suy-ngh-polished-fox.md §7.1; plan docs/superpowers/plans/2026-11-27-sokinl-tu-chay.md mục 3 + progress P0.3 (anh duyệt 26/11)
chu_so_huu: anh-long
---
# Vùng cấm

Gặp việc đụng vùng cấm: dừng, ghi `status=blocked`, báo.

## 1. Dữ liệu RM ngân hàng
- **RM đã xoá 26/11/2026, không cào lại.** Bản còn trong lịch sử git `c44ed0f` (anh chọn để nguyên) và trong Trash: cấm đọc, cấm khôi phục.
- Đường dẫn vẫn cấm nếu xuất hiện lại: `rm-bridge`, `rm-snapshot`, `data/company`, `labs/vay-*` (trong `$WS`; `data/company` có thể nằm ở `$WS/data/company` hoặc `$WS/sokinl-house/data/company`, chưa xác minh, coi cả hai là cấm).
- Không đọc, không đo nội dung, không sao chép, không đưa vào log hay prompt.
- Chỉ ghi "vùng cấm". Dọn ổ chỉ đo dung lượng (không liệt kê nội dung).
- Bản gửi lên Google Drive loại hoàn toàn RM (`rsync --exclude`).
- Việc dính RM xử như RM. Anh cần xem: `kits/shinhan-mylife-9x16`, `writings/kich-ban-2pn-vinhomes-grand-park`, `out/{property,vinhomes,sunview-go-dua}`.
- Phản ứng: [[ngan-hang-ymyl]], [[bi-mat]].

## 2. `skills/minimal-talking-head/`
- Từ 09/12/2026: chỉ Claude Team sửa skill; Pro, Gem, DSH được dùng skill, đầu ra ghi vào `work/`. Xem [[pro-ca-nhan]].
- Không dọn `skills/minimal-talking-head/skill_knowledge/frames`. Cẩn thận lệnh `find -name frames`.

### 2.1 Phạm vi (lệnh anh Long 20/11/2026, sửa 01/12 và 09/12/2026, hiệu lực tới 15/12/2026)

- **Sửa skill** (`SKILL.md`, script, `checks/`, `skill_knowledge/`, `HANDOFF.md`): chỉ **Claude Team**, `scope-claim` trước. Bên khác cần sửa thì đề xuất cho Team.
- **Dùng skill** (đọc, chạy script, render): Pro, Gem, DSH khi đang cầm việc. Đầu ra ghi vào `work/<ngày>-<việc>/`, không ghi vào thư mục skill. Anh Long chốt 09/12: Gem làm tiếp video không phải sửa skill.
- Hàng đang dựng cũ còn nằm trong thư mục skill (`remotion/`, `output/`, `luot1-ban-giao/`, `logs/`): Team chuyển dần sang `work/`; tới lúc đó bên cầm việc chỉ ghi vào thư mục `work/` của việc.
- Ca tự động (sre-daemon, shift-run, auto-rescue, dọn tmp, backup): không dọn, không gỡ lock, không xoá bundle trong thư mục này.
- `tick` từ chối task đụng `skills/minimal-talking-head/**` tới 15/12/2026 (anh duyệt plan 26/11/2026).
- Gỡ luật: chỉ anh Long lệnh, hoặc tự hết hiệu lực sau 15/12/2026.

## 3. Tầng đóng băng
- `~/.claude/skills/**`: 6 kit video `sokinl-motion-*` (gồm `product-promo`) + `explainer-ai-for-business-music`, và brand chuẩn SoKinL AI `sokinl-brand/` (white-label 2026-10-23). Không cài lại, không sửa. `$WS/sokinl-ai/**` (studio) chỉ một agent được ghi; mỗi thư mục video thuộc về agent tạo ra nó.
- ECC không được ghi đè skill riêng của công ty (`sokinl-*`, `agentvid-*`, `ds-*` trong `~/.claude/skills`, `~/.dsh/skills`), kể cả khi cài hay nâng cấp ECC.
- **Mở riêng ngày 22/12/2026 (anh Long: «Mở và sửa»)** cho đúng hai kit `sokinl-motion-option-compare-basic-9x16` và `sokinl-motion-saas-demo-9x16`, trong một lượt sửa gốc lỗi. Các kit khác vẫn đóng băng; xong lượt này hai kit đóng băng lại. Bản trước khi sửa: `tmp/mo-bang-20261222/`.
- `sokinl-ai/**` (studio): chỉ một agent ghi, khi chat khác giữ claim thì cấm.
- Bộ kiểm Claude viết (hiện ở `~/claude-bridge/checks/`, `tools/night/checks/`, `tools/studio-ci/checks/`, `tools/kit-gate/`): DSH không sửa. `verify-task.sh` từ chối khi bị sửa. Thư mục `~/claude-bridge/gates/` theo kế hoạch là dự kiến, chưa tạo (kiểm 25/11).

### 3.1 Soi frontmatter skill (29/11/2026)

Bộ kiểm `node tools/night/checks/check-skill-frontmatter.mjs [thư-mục]` soi theo chuẩn rút từ
58 file thật của Anthropic. Đã sửa 6 lỗi: `sokinl-kit-life-problem` và `sokinl-house-review-9x16`
thiếu frontmatter hoàn toàn (DSH không nạp được, catalog không thấy), `skill-stocktake` thiếu `name`,
`pr` description 29 ký tự, và 4 skill `sokinl-motion-*` có description dài quá 900 ký tự
(đã tách cue sang `when_to_use`). Kết quả: 92/92 skill `~/.claude/skills` sạch, 64/64 `~/.agents/skills` sạch.

Mở tầng đóng băng lần này hợp lệ: `scope-claim` của `~/.claude/skills` trống, `render-lock` rỗng,
không tiến trình render nào. Chỉ sửa frontmatter, không đụng thân skill hay engine.

## 4. `AGENTS.md`
- Chỉ sửa khi anh duyệt. Mọi đề xuất vào `.agents/proposals/`.
- `AGENTS.local.md` (gitignored) là dữ kiện riêng máy.

## 5. Gu (bỏ 09/12/2026)
- Skill gu `ds-gu-anh-long` đã bỏ; nhận xét thẩm mỹ nằm trong skill loại video. Bề mặt `sokinl-ai/web/**`, kit chung, template giao khách theo `DESIGN.md` sản phẩm.

## 6. Khác
- Zalo `Database`: không đụng. Zalo media chỉ dọn bằng cài đặt trong app Zalo, anh bấm.
- Phiên Claude/DSH đang chạy, render đang chạy, backup (21:15 tới 21:50): không dọn.
- Dịch vụ HTTP đang chạy (house, vay, studio): chỉ gọi, không sửa file.
- Mac chỉ ĐỌC khi khảo sát; ghi phải `scope-claim` ([[giao-viec-dsh]]).
