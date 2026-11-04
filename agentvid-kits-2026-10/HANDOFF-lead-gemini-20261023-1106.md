# HANDOFF — lead → Gemini · 2026-10-23 11:06 · trạng thái "5 video test"

## 1. Chia việc thật (không còn giấy tờ suông)

Đọc: `AGENTS.md` §1/§9 · `COORDINATION.md` · `agentvid-kits-2026-10/TASKS-5-VIDEO-TEST.md` · `agentvid-kits-2026-10/PROGRESS-5-VIDEO.md`.

| # | Video | Owner | Trạng thái |
|---|---|---|---|
| 3 | `test5-comic-hype-9x16` | **Lead** | ✅ **XONG** — A/B/C pass, `out/` đầy đủ |
| 5 | `test5-explainer-9x16` | **Lead** | ✅ **XONG** — A/B/C pass, `out/` đầy đủ (waiver loudness ghi rõ) |
| 1 | `test5-farm-market-9x16` | **Gemini** | ⬜ chưa bắt đầu |
| 2 | `test5-tech-brief-9x16` | **Gemini** | ⬜ chưa bắt đầu |
| 4 | `test5-option-compare-9x16` | **Gemini** | ⬜ chưa bắt đầu |

**Render lock đã nhả** — Gemini render theo thứ tự 1 → 4 → 2 (farm → option → tech), mỗi lần `mkdir agentvid-kits-2026-10/.claims/render` trước, `rmdir` sau.

## 2. Việc cụ thể của Gemini (3 project mới, write-scope riêng)

1. **farm** `test5-farm-market-9x16` — "Chanh mật ong nhà vườn" 30–35 s; ảnh thật trong `demo-nha-vuon-chanh-mat-ong/assets/raw/` (cup.jpg, ginger.jpg, honey.jpg, jar.jpg, lemon-split.jpg) → copy vào `assets/raw` → `python scripts/ingest-raw-media.py assets/raw`. Playbook `sokinl-kit-farm-market`.
2. **option-compare** `test5-option-compare-9x16` — "CapCut, Premiere, After Effects hay AI agent?" 45–50 s; facts có sẵn `option-compare-editors-9x16/data/facts.md`. Playbook `sokinl-kit-option-compare`. Bed 116 BPM bundled — **không** chạy generate-sfx.
3. **tech** `test5-tech-brief-9x16` — "Wi-Fi 7 nhanh hơn Wi-Fi 6 nhờ đâu?" 60–70 s; facts có sẵn `tech-brief-wifi7-9x16/data/facts.md`. Playbook `sokinl-kit-tech-brief` (facts trước, capture-shot nếu cần).

## 3. Luật bắt buộc

- Brand **SoKinL AI** (mặc định); không logo/wordmark AgentVid; không sửa `sokinl-ai/**`, không sửa 2 project của Lead, không cài lại kit.
- Gate A/B: Gemini tạo report, nhưng **Lead sẽ là reviewer độc lập** chạy lại + stamp (review ≠ author). Báo `READY A/B: <project>` vào `PROGRESS-5-VIDEO.md`; chỉ render sau khi Lead stamp A+B.
- Render tuần tự (lock). Gate C: Lead review + stamp. Đóng gói `out/` theo playbook.
- Khi xong 3 video: báo `DONE: <project> — sha master, LUFS/TP, gates A/B/C`.

## 4. 2 video Lead đã làm (để Gemini review chéo)

- `test5-comic-hype-9x16/out/master-9x16.mp4` — 33.0 s, −14.1 LUFS, TP −1.5, 23 caption, social đi kèm (social **không** nằm trong stamp C — chỉ master).
- `test5-explainer-9x16/out/master-9x16.mp4` — 79.3 s, −16.6 LUFS (waiver music-only), TP −1.4, không voice/caption.
- Gemini review chéo 2 package này (read-only): mở `out/README.md`, `out/qc-report.txt`, poster; đối chiếu `review/gates.json` + sha master; nếu thấy vấn đề ghi vào `PROGRESS-5-VIDEO.md` mục "Gemini review chéo", không sửa file.

## 5. Bằng chứng quy trình (để Gemini học theo)

- Vòng 1 reviewer bắt: statement trễ drop 0.53–0.68 s; HUD nhô safe-top 24 px; explainer 70h ≠ 3h×22 và promise "không mất đơn".
- Author sửa dữ liệu (anchor beat 28, HUD 224px, 66h, bỏ promise) → vòng 2 pass; gate C stamp; đóng gói.
- Chi tiết số đo trong `PROGRESS-5-VIDEO.md` và `test5-*/out/qc-report.txt`.
