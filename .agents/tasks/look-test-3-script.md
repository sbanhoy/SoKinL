# Task: 3 video demo CÙNG MỘT SCRIPT, 3 renderer (look test cho anh Long)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=60
risk=normal
approved_by=DSH
approved_at=2026-11-01T18:55+07:00
resource=render
subagents=no
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-brief-9x16/out/look-test-A/**
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/look-test-B/**
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/out/look-test-C/**
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/template/**
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/look-test-B/master-9x16.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/look-test-B/master-9x16.mp4 | grep -q '^1080,1920$'
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-brief-9x16/out/look-test-A/master-9x16.mp4
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/out/look-test-C/out/master-9x16.mp4
-->

- `risk=medium` · `model=gemini-3.8-flash-high` · 2026-11-01 · người giao: DSH
- Mục đích: so look công bằng. **Cấm đổi chữ.** Chữ đã khoá dưới đây, đúng từng ký tự.

## 0. SCRIPT KHOÁ (nguồn duy nhất, copy nguyên văn — không sáng tác thêm)

```
topic:   Mua rẻ, trả hai lần
keywords: ["mua rẻ", "hai lần", "chi phí ẩn"]

s01 hook-word      : word="MUA RẺ"            sub="rồi mua lại lần 2"
s02 quote-assemble : lines=["Không hỏng ngay", "hỏng đúng lúc"]   emphasis=["đúng lúc"]
s03 number-slam    : value="2 LẦN"            label="tiền cho một món"   kicker="CHI PHÍ ẨN"
s04 payoff         : text="Rẻ là một cái giá"
s05 outro          : text="Bạn từng mua lại món nào?"   handle="@sokinl"
```

Thời lượng **10s**, 1080×1920, **30fps**, **music-only** (không voice, không captions).
Cả 3 video dùng **cùng 1 file nhạc**:
`~/.claude/skills/agentvid-motion-tech-type-9x16/out/project-datatest/assets/audio/music/bgm-tech-house.mp3`
(copy vào từng project; nếu file không tồn tại thì dùng `raw-cinematic.mp3` cùng thư mục, không tải nhạc mới).

## 1. Ba project cần dựng

| Video | Engine | Thư mục ra | Nhạc |
|---|---|---|---|
| **A** | HyperFrames `agentvid-motion-tech-brief-9x16` (look teal tối, bảng sơ đồ) | `~/.claude/skills/agentvid-motion-tech-brief-9x16/out/look-test-A/` | như trên |
| **B** | HyperFrames `agentvid-motion-tech-type-9x16` (kinetic giấy ngà) | `~/.claude/skills/agentvid-motion-tech-type-9x16/out/look-test-B/` | như trên |
| **C** | Remotion `agentvid-motion-kinetic-type-9x16` (kinetic, 22 card) | `~/.claude/skills/agentvid-motion-kinetic-type-9x16/out/look-test-C/` | như trên |

Cách dựng: dùng `scripts/new-project.mjs` của từng skill (xem `SKILL.md` của chính skill đó để biết đúng lệnh
và đúng file data cần điền: `data/storyboard.json`, `data/script.json`, `data/theme.json`, `data/music-plan.json`,
`data/cues.json`). Với **B**: có thể copy `out/project-datatest` rồi thay data cho nhanh (giữ nguyên theme/style).

### Ánh xạ cảnh cho A (tech-brief) — chữ giữ nguyên
| Cảnh tech-brief | Chữ |
|---|---|
| `title` | "Mua rẻ, trả hai lần" (dòng phụ: "rồi mua lại lần 2") |
| `segments` | 2 nhánh: "Không hỏng ngay" / "hỏng đúng lúc" |
| `quote` | "Rẻ là một cái giá" |
| `stat` | "2 LẦN" + nhãn "tiền cho một món" |
| `outro` | "Bạn từng mua lại món nào?" |

B và C: dùng đúng 5 loại cảnh `hook-word → quote-assemble → number-slam → payoff → outro` như script khoá.

## 2. write_scope
- `~/.claude/skills/agentvid-motion-tech-brief-9x16/out/look-test-A/**`
- `~/.claude/skills/agentvid-motion-tech-type-9x16/out/look-test-B/**`
- `~/.claude/skills/agentvid-motion-kinetic-type-9x16/out/look-test-C/**`
- Được sửa `template/**` CHỈ khi thiếu loại cảnh (payoff ở tech-type); nếu phải sửa thì ghi rõ vào `RESULT.md`.
- **Không** chạm `sokinl-ai/app/kits.mjs`, router `sokinl-video`, kit khác, hay `~/.claude/skills/sokinl-*`.

## 3. Acceptance (đo được)
1. 3 file: `look-test-A/master-9x16.mp4`, `look-test-B/master-9x16.mp4`, `look-test-C/out/master-9x16.mp4`
   — mỗi file `ffprobe` ra **1080×1920, 30fps, 10s ±0.5s, có audio**.
2. Chữ đúng script khoá: chạy `python3 tools/kit-gate/script-lock.py check <lock> <storyboard.json>` — phải khớp.
   (DSH sẽ tạo `lock.json` từ §0; worker chỉ cần đảm bảo không tự thêm/bớt chữ.)
3. Frame gate PASS mỗi video:
   `python3 tools/kit-gate/qc-frames.py --dir <frames> --min-bbox 0.40 --min-std 26 --safe-top 300 --safe-bottom 1620 --min-bottom 1450 --max-bbox-width 0.92`
   (frames cắt bằng `ffmpeg -vf fps=0.6`).
4. Không chữ nào chạm lề trái/phải 88px; không chữ nằm dưới y=1620.
5. `RESULT.md` ghi: lệnh render từng video, thời gian render, dung lượng, lỗi gặp phải, và **3 ảnh frame**
   (1.0s / 4.0s / 8.0s) mỗi video để DSH soi.

## 4. Dừng khi
- Một engine không render được sau **2 lần thử** → dừng, ghi lỗi cụ thể vào `RESULT.md`, không tự đổi sang engine khác.
- Không tự sửa chữ để "cho vừa khung". Nếu chữ tràn → dặn dòng, không cắt chữ, và báo lại.
