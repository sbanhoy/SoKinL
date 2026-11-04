# Plan: 3 kit mới dựng từ video-shotcraft (không đụng 9 kit cũ)

**Nguồn nguyên liệu (read-only):** `writings/rd-repos/video-shotcraft-2026-11/` — HEAD `1266a3e` 2026-10-30, Apache-2.0, 125 card / 226 demo / template Ink Press 16 tsx · 2.886 dòng.
**Ngày viết:** 2026-11-01 · **Trạng thái:** chờ anh chọn 1 kit để giao worker.

## Nguyên tắc bất di bất dịch

1. **Không sửa 9 kit cũ**, không sửa `sokinl-video/SKILL.md` router, không sửa studio ở giai đoạn 1. Kit mới là **thư mục mới** — bật/tắt được, xoá không di chứng.
2. Shotcraft là **source library**, không phải kit: vendor chọn lọc card + giữ `ATTRIBUTION.md` (repo tự ghi rõ card là "học手法, viết lại", nhãn hiệu trong demo là placeholder — không bê nguyên văn vào).
3. **9:16 dựng mới**, không scale từ 16:9: dùng `aspect.json` chuẩn `portrait-9x16-universal` (safe top 360 / bottom 300 / right 180 / captions 52px, 5 từ).
4. Kit nào có giọng nói thì nối dây của mình: `sokinl-video/references/voice-audio-music.md` + `hypit-engine.md`. Shotcraft **không có** voice/karaoke.
5. Giai đoạn 2 (router + studio + golive) là **task riêng, risk=high, anh duyệt** — chỉ mở sau khi kit đã render ra proof.

## 3 kit — so sánh để chọn

| # | Kit | Engine | Ra gì | Voice | Tái dùng từ shotcraft | Công | Rủi ro |
|---|---|---|---|---|---|---|---|
| 10 | `kinetic-type` | `agentvid-motion-kinetic-type-9x16` | 9:16 · 12–25 s · chữ động (quote/insight/số liệu) | không | 22 card typography + 8 rhythm, 0 capture, 0 ảnh | **Thấp** | Thấp — thuần code |
| 11 | `saas-demo` | `agentvid-motion-saas-demo-9x16` (+ `-16x9`) | 9:16 & 16:9 · 20–40 s · demo web/app thật | tuỳ chọn (VieNeu Hải Đăng) | Ink Press + 21 ui-entrance + 10 camera + Playwright capture | **Trung bình** | Trung bình — phụ thuộc Playwright + trang khách |
| 12 | `app-teardown` | `agentvid-motion-app-teardown-9x16` | 9:16 · 20–30 s · thiết bị/sản phẩm tech bung máy | không | 10 camera (CSS 3D thuần, không three.js) + 15 effects + packshot đã có | **Trung bình** | Thấp–TB — cần ảnh packshot đạt |

## Thứ tự đề xuất

**10 → 12 → 11.** Lý do: kit 10 chứng minh được toàn dây chuyền (engine + playbook + gate + render) với chi phí thấp nhất và không phụ thuộc mạng/Playwright; kit 12 chỉ thêm lớp ảnh; kit 11 nặng nhất vì phải có `capture-pages.mjs` chạy ổn định trên trang khách (và là kit đụng quyền/riêng tư trang web → cần luật rõ).

Nếu ưu tiên doanh thu: đảo thành **11 → 10 → 12**, vì `saas-demo` mở mảng khách mới (SaaS/indie/app launch) mà 9 kit hiện tại không phục vụ được.

## Cái gì chắc chắn tái dùng được (đo trên bản 2026-11)

- **Script hạ tầng copy nguyên** từ `agentvid-motion-tech-brief-9x16/scripts/`: `new-project.mjs`, `arrange-music.mjs`, `snapshot-scenes.mjs`, `render-and-verify.mjs`, `make-cover.mjs`, `fit-beat-grid.py`. Không viết lại — đã chạy thật trong 9 kit.
- **Template Ink Press** (`template/src/`, 16 tsx / 2.886 dòng) làm xương cho kit 11; kit 10 và 12 viết scene mới nhưng lấy `template/src/themes/` + `Root.tsx` pattern.
- **QC**: `aesthetic-rules.md` (27 luật) → `references/craft.md`; `final-review.md` → `references/review-gates.md`; `music-beat-sync.md` → `references/music-and-mix.md`.

## Không làm

- Không port cả 125 card. Mỗi kit 6–10 card, chọn theo `aspect.json` 9:16 đã có.
- Không fork repo, không symlink vào `~/.claude/skills` (kit phải tự chứa, copy 1 lần).
- Không đăng ký studio/router trước khi có proof render + gate B pass.
- Không đụng `agentvid-kits-2026-10/` (tầng đóng băng) ở giai đoạn 1.

## File spec

- `.agents/tasks/kit10-kinetic-type-spec.md`
- `.agents/tasks/kit11-saas-demo-spec.md`
- `.agents/tasks/kit12-app-teardown-spec.md`

Mỗi spec đã có meta sẵn (`approved_by=pending-anh`) — anh chọn kit nào, em đổi `approved_by` + `approved_at` rồi `bash .agents/bin/gem-task run <file>`.
