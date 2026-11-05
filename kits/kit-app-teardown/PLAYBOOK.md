# PLAYBOOK — kit app-teardown (bóc máy phần cứng 9:16)

**Một dòng:** 5 cảnh bóc một thiết bị phần cứng ra thành lớp, đo thông số bằng HUD, chỉ nhạc — không voice,
không caption. 1080×1920, 30fps, 15,0s.

## Đầu vào bắt buộc

| Mục | Ghi chú |
|---|---|
| 1 ảnh packshot | PNG nền trong suốt, cạnh ≥1200px (luật Q2: zoom macro không vỡ hạt) |
| ≥3 thông số thật | `data/product.json` → `specs[]`, có `label`, `value`, `unit`; 1 cái đánh `hero: true` |
| 3–5 lớp bóc tách | `layers[]`, mỗi lớp có `index`, `label`, `short`, `z` (cao → thấp) |
| 1 câu chốt + URL | khối `outro` |

Không có packshot alpha thì **dừng**, không tự vẽ thiết bị: kit này bán cảm giác "mở thật".

## 5 cảnh (mốc cắt cố định)

| Cảnh | Thời gian | Nội dung |
|---|---|---|
| `at-hero` | 0–2,5s | thiết bị trôi lên khỏi bóng, sheen quét 1 lần (Q4), tên + category + giá |
| `at-exploded` | 2,5–6,5s | nghiêng `rotateX(54) rotateZ(-32)`, bung 5 lớp theo Z, callout từng lớp, **hold ≥0,8s** rồi đóng khớp hạ chấn |
| `at-hud` | 6,5–9,5s | reticle 4 góc khóa tâm, 4 specs hiện theo nhịp, spec hero slam 1 lần |
| `at-detail` | 9,5–12s | 2 cú crash zoom 6 frame + tia quét laser, tiêu đề macro |
| `at-outro` | 12–15s | hạt hội tụ thành logo, **hold ≥1,0s**, badge + tagline + URL |

## 3 style (`#root[data-style]`)

- `lab-steel` — than thép, lưới đo micromet, cyan băng. Chip, bo mạch, module AI.
- `studio-warm` — kem ấm, bóng mềm, hổ phách. Điện thoại, tai nghe, máy ảnh.
- `neon-teardown` — đen tuyệt đối, viền neon cyan/magenta, FUI. Gear gaming, drone.

Style đổi cả vật liệu nền, độ bo góc, cách dựng hình — không chỉ đổi màu chữ.

## Lệnh

```bash
npm_config_cache=/tmp/npmcache node scripts/build-timeline.mjs     # nhạc -14 LUFS + TIMING/STORYBOARD
node scripts/snapshot-scenes.mjs --at=0.5                          # 5 ảnh QC
node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4   # check + render + verify
```

`.npmrc` trong kit đã trỏ `cache=/tmp/npmcache` (vì sao: `~/.npm/_cacache` thuộc root, mọi `npx` trong kit chết EPERM).

## Luật cứng (từ template gốc, đừng bỏ)

- **R1** — exploded hold ≥0,8s, outro hold ≥1,0s.
- **R4** — hiệu ứng toàn màn hình ≤3 lần/video; chấn động chỉ trên phần tử.
- **Q3** — cấm rung lắc handheld.
- **Q4** — sheen chỉ 1 lần cho chủ thể chính.
- **Q2** — packshot ≥1200px.

## Đã port từ đâu

Template Remotion gốc: `~/.claude/skills/agentvid-motion-app-teardown-9x16` (5 scene TSX, 1.438 dòng).
Port sang HyperFrames: CSS 3D thuần thay `transform: rotateX/translateZ` của React, cùng nhịp cắt và cùng luật.
Khác biệt đã biết: bản gốc 15s chia 75/120/90/75/90 frame; bản này giữ đúng các mốc đó.
Hiệu ứng không port được: `@remotion/noise` grain generator (thay bằng grain CSS tĩnh) và `spring()` của Remotion
(thay bằng `back.out` / `power4.out` của GSAP).
