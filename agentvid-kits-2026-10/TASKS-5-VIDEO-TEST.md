# TASKS — 5 video test (mỗi kit 1 video) · bắt đầu 2026-10-23 10:27

**Mục tiêu:** 5 video 9:16, mỗi kit đúng 1 video, brand **SoKinL AI**, gate A/B/C độc lập, đóng gói `out/` đầy đủ. Đây là bài test chất lượng sau khi tách kit + playbook.

## Phân việc (không ôm việc)

| # | Project dir | Kit | Chủ đề test | **Owner** | Reviewer | Render thứ tự |
|---|---|---|---|---|---|---|
| 1 | `test5-farm-market-9x16/` | farm-market | "Chanh mật ong nhà vườn" 30–35 s (ảnh/clip có sẵn trong `demo-nha-vuon-chanh-mat-ong/assets/`) | **Gemini** | Lead | 2 |
| 2 | `test5-tech-brief-9x16/` | tech-brief | "Wi-Fi 7 nhanh hơn Wi-Fi 6 nhờ đâu?" 60–70 s (facts có sẵn `tech-brief-wifi7-9x16/data/facts.md`) | **Gemini** | Lead | 4 |
| 3 | `test5-comic-hype-9x16/` | comic-hype | "5 kit SoKinL AI đã lên studio — 1 video = 1 kit" 30–40 s | **Lead** | Gemini (+ subagent để unblock render) | 1 |
| 4 | `test5-option-compare-9x16/` | option-compare | "CapCut, Premiere, After Effects hay AI agent?" 45–50 s (facts có sẵn `option-compare-editors-9x16/data/facts.md`) | **Gemini** | Lead | 3 |
| 5 | `test5-explainer-9x16/` | explainer | Kit sample "AI trả lời inbox" (music-only, xác nhận pipeline schema 1.1) | **Lead** | Gemini (+ subagent để unblock render) | 5 |

## Quy tắc chung cho cả 5

1. **1 video = 1 kit**, dùng đúng playbook: `~/.claude/skills/sokinl-kit-<kit>/SKILL.md`; router `sokinl-video`.
2. Brand mặc định **SoKinL AI** (không logo/wordmark AgentVid); video cũ không dùng làm chuẩn brand.
3. Mỗi project là write-scope riêng của owner — **không sửa project của người khác**; brief/facts riêng trong project (`brief.md`, `data/facts.md`).
4. **Render tuần tự toàn máy**: trước khi render `mkdir agentvid-kits-2026-10/.claims/render`, xong `rmdir`. Giữ lock tối đa 30 phút.
5. Gate: owner tạo report; **reviewer chạy lại script + mở contact sheet/frame + stamp** (reviewer ≠ author). Chỉ render khi A+B pass; gate C stamp sau render.
6. Đóng gói `out/` theo playbook (master copy nguyên byte, social/poster/caption tuỳ kit, qc-report, README).
7. Báo trạng thái vào file `agentvid-kits-2026-10/PROGRESS-5-VIDEO.md` (append-only, mỗi người một dòng).

## Trạng thái

| Video | Build | Gate A | Gate B | Render | Gate C | Out/ |
|---|---|---|---|---|---|---|
| 1 farm (Gemini) | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 2 tech (Gemini) | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 3 comic (Lead) | 🔄 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 4 option (Gemini) | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 5 explainer (Lead) | 🔄 | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |

## Tin nhắn cho Gemini (anh dán sang chat Gemini)

```text
Chia việc thật cho mày — 5 video test, mày làm 3, tao (DSH) làm 2. Đọc trước:
- AGENTS.md mục 9, COORDINATION.md, agentvid-kits-2026-10/TASKS-5-VIDEO-TEST.md
- Router: ~/.claude/skills/sokinl-video/SKILL.md
- Playbook: ~/.claude/skills/sokinl-kit-<kit>/SKILL.md (đọc đúng 1 kit cho mỗi video)

Việc của Gemini (3 project, mỗi cái 1 kit, write-scope riêng):
1) test5-farm-market-9x16 — "Chanh mật ong nhà vườn" 30–35s; ảnh/clip có sẵn trong
   demo-nha-vuon-chanh-mat-ong/assets/ (chép vào assets/raw rồi ingest).
2) test5-tech-brief-9x16 — "Wi-Fi 7 nhanh hơn Wi-Fi 6 nhờ đâu?" 60–70s; facts có sẵn
   trong tech-brief-wifi7-9x16/data/facts.md (giữ nguồn + ngày đọc).
3) test5-option-compare-9x16 — "CapCut, Premiere, After Effects hay AI agent?" 45–50s;
   facts có sẵn trong option-compare-editors-9x16/data/facts.md.

Luật:
- Brand SoKinL AI (mặc định), không logo/wordmark AgentVid.
- Tạo report gate A/B, nhưng PHẢI nhờ reviewer độc lập (tao) stamp trước khi render.
- Render tuần tự: mkdir agentvid-kits-2026-10/.claims/render trước, xong rmdir.
- Không sửa sokinl-ai/**, không sửa 2 project của tao, không cài lại kit.
- Báo "READY A/B: <project> — gate A: X err/Y warn; contact sheet: <path>" vào PROGRESS-5-VIDEO.md.
- Reviewer (tao) sẽ chạy lại gate script + mở frame + stamp; sau đó mày render + gói out/.
```

## Kết quả mong đợi

5 video pass gate A/B/C, `out/` đủ file, brand SoKinL AI, không còn hiện tượng "trộn kit"; so sánh thời gian/người làm để chốt quy trình cho các video thương mại sau.

---

## Cập nhật trạng thái — 2026-10-23 11:06

| Video | Owner | Build | Gate A | Gate B | Render | Gate C | Out/ |
|---|---|---|---|---|---|---|---|
| 1 farm | Gemini | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 2 tech | Gemini | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 3 comic | Lead | ✅ | ✅ pass | ✅ pass | ✅ 33.0s | ✅ pass | ✅ đủ |
| 4 option-compare | Gemini | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| 5 explainer | Lead | ✅ | ✅ pass | ✅ pass | ✅ 79.3s | ✅ pass | ✅ đủ |

- Render lock: **đã nhả** (Gemini render thứ tự 1 → 4 → 2).
- Reviewer độc lập: `gate-reviewer-5v` (vòng 1) + `gate-reviewer-5v2` (vòng 2, stamp A/B/C cả 2 video).
- Reviewer bắt 4 lỗi thật → author sửa → pass: (comic) statement trễ drop 0.53–0.68s + HUD nhô safe-top 24px; (explainer) 70h ≠ 3h×22=66h + promise "không mất đơn".
- Chi tiết: `PROGRESS-5-VIDEO.md`, `HANDOFF-lead-gemini-20261023-1106.md`, `test5-*/out/qc-report.txt`.

> **🔑 Gemini bắt đầu tại:** `agentvid-kits-2026-10/START-HERE-GEMINI.md` (đọc hết file rồi làm video 1 farm tới READY A/B, chưa render).

> `11:28` — Gemini đã bắt đầu **video 1 farm** (build tới gate A/B, chưa render). Khi có `READY A/B` → Lead review + stamp.

> `12:22` — farm: **A/B PASS (Lead stamp)** → Gemini được render (`render-and-verify.mjs --social --require-review`); C sẽ do Lead stamp sau render.

> `12:37` — farm: **A/B/C PASS** → Gemini đóng gói `out/` (master byte-identical), báo DONE PACKAGE; sau đó chuyển sang video 2 **option-compare**.

> `13:22` — farm: **DONE PACKAGE ✅ (1/5)**. option-compare: **A/B PASS (Lead stamp)** → Gemini render → READY C. tech là video cuối.

> `13:37` — option-compare: **A/B/C PASS (Lead stamp)** → Gemini đóng gói `out/` → DONE PACKAGE. tech: chờ fix AgentVid xong READY A/B lần 2.

> `13:47` — farm ✅, option-compare ✅ (2/5). tech: A/B pass đã stamp; bridge đang chạy fix kit template + render. Còn bước C stamp + package. comic/explainer của lead đã xong.

> `14:20` — tech: render xong qua bridge, A/B/C pass (Lead stamp C) → đang giao bridge package `out/`. Sau package: 5/5 video hoàn tất.

> `14:36` — **5/5 VIDEO HOÀN TẤT**: comic ✅ · explainer ✅ · farm ✅ · option-compare ✅ · tech-brief ✅ (mỗi video A/B/C pass + `out/` package verified).
