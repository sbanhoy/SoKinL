# Facts — F7-B4a: video mẫu kit product-promo ("Starter kit video 9:16 của SoKinL")

Ngày ghi: 2026-11-04. Đây là video DEMO quảng bá sản phẩm của chính SoKinL AI, dùng ảnh **mock UI tự dựng** (không phải ảnh chụp studio thật, không phải ảnh AI).

## Số liệu xuất hiện trên hình và nguồn

| Số / chữ trên hình | Nguồn | Ngày đọc |
|---|---|---|
| "16 kiểu video dựng sẵn" | `sokinl-ai/app/kits.mjs` — đúng 16 định nghĩa kit: farm, tech, comic, option-compare, explainer, product-promo, profile-intro, english-learning, big-canvas, life-problem, property, review, kinetic-type, saas-demo, app-teardown, footage-bum | 2026-11-04 |
| "1080×1920" | `aspect.json` của kit `agentvid-motion-product-promo-9x16` (width 1080, height 1920); mọi kit 9:16 xuất 1080×1920. Ngoại lệ đã biết: profile-intro là 16:9 (1920×1080) — video này nói chuẩn dọc của starter kit, không nói "tất cả kit" | 2026-11-04 |
| "30 FPS" / "30fps" | Engine build ghi `fps: 30` vào `data/timeline-config.json` (build-promo.mjs); chuẩn chung workspace là 30fps | 2026-11-04 |
| "9:16" | aspect.json + mặc định workspace (TikTok/Reels/Shorts dọc) | 2026-11-04 |
| Cổng kiểm "A · B · C" | Playbook kit: gate A (nội dung, review-motion-script), gate B (UI frames, review-ui), gate C (render verify) — `~/.claude/skills/sokinl-kit-product-promo/SKILL.md` mục 4 bước 6–7 | 2026-11-04 |
| "−14 LUFS · TP ≤ −1 dBTP" | Target mix của kit: build-promo + render-and-verify check `lufs ≈ −14`, `truePeak ≤ −1` | 2026-11-04 |
| "MP4 · H.264", "AAC 48 kHz stereo" | Đầu ra render của engine (ffmpeg remux, AAC 48 kHz stereo — render-and-verify check `sample_rate === "48000"`) | 2026-11-04 |
| Tên 16 kit + thời lượng (Farm market 25–45s, Tech brief 60–240s, Comic hype 20–60s, Option compare 40–56s, Explainer AI 60–90s, Product promo 15–25s, Profile intro 30–45s · 16:9, English lesson 60–90s, Big canvas 90–180s, Vấn đề đời sống 40–70s, Chữ động 10–25s, Chạy thử phần mềm 20–40s, Bung máy 13–32s, Video tự quay 45–60s) | `sokinl-ai/app/kits.mjs` subtitle từng kit; Vị trí BĐS + Review nhà: không công bố thời lượng trên kits.mjs nên mock chỉ ghi "9:16" | 2026-11-04 |
| "editor.kimminso.com" | `brand.default.json` của kit (brand SoKinL AI, url) | 2026-11-04 |
| Timeline mẫu OPEN → CARD 1–3 → SLAM → RANGE → CONTACT | Cấu trúc scene thật của kit (promo-slots.mjs: open, card, slam, grid/RANGE, outro/CONTACT) | 2026-11-04 |
| 11 bước pipeline (Ghim mẫu → Điền nội dung → Voice → Align → Music → Timeline+mix → Snapshot → Gate A → Gate B → Render+verify → Đóng gói out/) | `sokinl-ai/app/kits.mjs` steps[] của các kit + playbook mục 4 | 2026-11-04 |

## Những gì video CỐT KHÔNG nói (đúng ràng buộc task F7-B4a)

- Không giá, không "giảm X%", không khuyến mãi.
- Không đánh giá khách hàng, không số người dùng, không số liệu kinh doanh.
- Không claim superlative ("rẻ nhất", "số 1", "hàng đầu"...), không hứa hẹn kết quả.
- Không hotline (chưa có số thật — chỉ hiển thị website studio).

## Ảnh & nhạc

- Ảnh trong `assets/products/mock-*.png` (và bản gốc `public/mock-*.png`): mock UI studio **tự dựng bằng HTML + Chrome headless** ngày 2026-11-04 — vẽ tay, không phải ảnh chụp sản phẩm, không phải ảnh AI generate. Nội dung mock chỉ chứa tính năng thật của `sokinl-ai/app/kits.mjs`.
- Logo SoKinL AI: `assets/brand/logo-dark-bg.png` + `logo-light-bg.png` (kèm theo kit, white-label sokinl-brand).
- Nhạc: track bundled `drive` của kit (`assets/audio/music/raw-drive.mp3`, bed ElevenLabs đo sẵn, dùng nội bộ/demo). Khi chạy quảng cáo trả phí phải thay track license rõ — xem `MUSIC-LICENSE.md` ở out/.

## Owner gate (duyệt nội dung trước khi build)

- Chủ sản phẩm quảng bá = SoKinL AI (sản phẩm của chính team). Nội dung video (3 cảnh: hook pain → 3 lợi ích → CTA nhẹ; cấm giá/đánh giá/số người dùng) được duyệt sẵn trong task spec **F7-B4a**, meta `approved_by=lead`, `approved_at=2026-11-03T17:42+07:00`.
- Trang duyệt `data/product-review.html` được sinh bằng `node scripts/review-product.mjs` để đối chiếu; không phát hiện claim rủi ro (script liệt kê tự động).
