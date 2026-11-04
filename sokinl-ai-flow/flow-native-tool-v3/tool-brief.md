# Flow Film Director v3
Brief + refs → segment map + storyboard + prompt pack + clip plan, có credit guard

## Inputs
- **refs** — 1–3 ảnh tham chiếu: product / character / location (upload hoặc chọn từ Flow Gallery) · mặc định: bắt buộc · Ảnh càng rõ càng giữ được identity
- **brief** — 1 câu yêu cầu (VD: “quảng cáo 20s cho hũ chanh mật ong, tông ấm, có bàn tay rót mật”) · mặc định: bắt buộc · Tiếng Việt hoặc English
- **format** — Tự động / Quảng cáo sản phẩm / Phim ngắn / Mood film / Fashion / UGC · mặc định: mặc định Tự động · Suy ra từ brief
- **runtime** — 15 / 20 / 30 / 45 / 60s · mặc định: 20s · Ảnh hưởng số clip và credit
- **aspect** — 9:16 / 16:9 · mặc định: 9:16 · TikTok/Reels/Shorts
- **model** — Veo Lite / Fast / Quality / Omni Flash · mặc định: Fast · Quality chỉ hero 8s
- **budget** — credit tối đa được phép đốt · mặc định: 0 = chỉ prompt · Chặn trước khi gọi generate

## Outputs
- Segment map (runtime → số clip, beat, duration)
- Storyboard prompts + ảnh storyboard (Nano Banana Pro)
- Veo prompt 1 shot/clip (5-component + audio + negative)
- flow-pack/{prompt-pack.md,json,gflow-commands.sh,agent-brief.toml}
- Credit estimate + hero-first checklist
- QC checklist và handoff Add to Scene → post

## Guardrails (gate)
1. Không gọi video generation khi budget = 0 (v1/v2 từng đốt credit sai mục tiêu).
2. Storyboard phải được duyệt (label/shape/hands/geography/text-free) trước khi animate.
3. Hero clip trước, chưa duyệt thì không batch.
4. Không bịa số/claim/quote; mọi con số hiển thị lấy từ brief hoặc facts.
5. Không render text/logo/watermark trong frame; thêm ở post.
6. Không dùng ảnh người thật ngoài ref được cung cấp; không fake testimonial.
7. Credit estimate hiện trước mỗi lần chạy; lỗi phải dừng, không retry mù.

## UI
- Cột trái: refs (3 slot có role) + brief + format/runtime/aspect/model/budget
- Tab 1 Kịch bản: segment map dạng card, sửa từng clip
- Tab 2 Storyboard: prompt ảnh + nút tạo ảnh + trạng thái duyệt
- Tab 3 Prompt Veo: từng shot, copy nhanh, cảnh báo model/duration
- Tab 4 Credit: bảng estimate, nút “chỉ xuất pack” (0 credit) và “chạy hero”
- Footer: Agent brief đang bật (xem/tắt), link project Flow

## Upgrade checklist
- [ ] v1 kẹt engine 5 phút → planner deterministic, trả trong <50ms, không gọi AI ngoài
- [ ] v1 chỉ 3 card, 15s → runtime 15/20/30/45/60, số clip theo runtime
- [ ] v2 chỉ tạo 1 clip → queue hero-first rồi batch, mỗi clip 4/6/8s (10s omni-flash)
- [ ] chưa có credit guard → budget mặc định 0 (chỉ prompt), estimate trước mỗi lần chạy
- [ ] chưa giữ ref xuyên cảnh → refs có role + Agent brief card + prompt nhắc ref từng shot
- [ ] thiếu audio policy → ambience/practical only; nhạc/VO ở post
- [ ] thiếu gate → storyboard gate → hero gate → QC gate; ghi verdict trong Tool
