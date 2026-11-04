# Skill đã lưu — `ds-agentvid-video`

> ⚠️ **ĐÃ TÁCH (2026-10-23):** skill này không còn trong `~/.claude/skills`. Thay bằng router `sokinl-video` + 5 playbook `sokinl-kit-*`. Archive: `~/.claude/skills-archive/ds-agentvid-video-20261023-1020/`. Xem `KIT-STATUS.md` mục 10. File này giữ làm lịch sử.

**Ngày lưu:** 2026-10-23 · **Vị trí:** `~/.claude/skills/ds-agentvid-video/` · **Backup:** [`ds-agentvid-video-skill.zip`](../ds-agentvid-video-skill.zip) (60 KB, 23 file)

## Trả lời câu hỏi: kit có sẵn hay em làm?

**Kit cho engine — em làm nội dung + vận hành.** Cụ thể:

| Kit AgentVid cung cấp | Em/team làm (không có trong zip kit) |
|---|---|
| Render engine HyperFrames, scene system, template look, font/art/prop, timing/voice/music plumbing, gate scripts, example data | Chọn chủ đề + góc kể; viết `data/facts.md` + kiểm license từ nguồn gốc; viết script/storyboard/cues (không copy example); đạo diễn voice + sửa lời để align; soạn nhạc/SFX CC0 (video A); chọn arrangement/anchors/mix; patch môi trường (4 patch); điều phối reviewer độc lập; QC bằng ffprobe/ebur128/frame; đóng gói + báo cáo |
| Template có sẵn sample data, **không có video render sẵn** | 3 video thật được render trong phiên: receipts/gates/sha ghi trong từng project |

Bằng chứng: 3 zip kit trong `~/Downloads` chỉ có `template/ + scripts/ + references/` (không có file `.mp4`/`renders/`); mỗi project có `review/render-receipt.json` (artifactSha) + `review/gates.json` (reviewer `gate-reviewer`, 2026-10-22) + `renders/agentvid.mp4` do chính phiên này render.

## Skill chứa gì

```
ds-agentvid-video/
├── SKILL.md                       # quy trình 10 bước, chọn kit, gate A/B/C, delivery, anti-patterns
├── references/
│   ├── kit-matrix.md              # 5 kit: dùng khi nào, limit, audio/voice, snapshot đặc thù
│   ├── pipeline-motion.md         # farm/tech/comic/option-compare: lệnh + thứ tự + rebuild
│   ├── pipeline-explainer.md      # explainer music-only: scripts dir, validate/sync/render
│   ├── review-gates.md            # protocol A/B/C, stamp, stale, receipt, "phải fail" list
│   ├── voice-audio-music.md       # VieNeu, align, CC0 generator, mix/loudness, license 9+4 nguồn
│   ├── troubleshooting.md         # 10 nhóm lỗi + patch chính xác (review-ui pin, ASR, watermark...)
│   ├── content-briefing.md        # input → brief → facts → script theo từng kit
│   ├── format-strategy.md         # kit = vertical (không luân phiên), intent→kit, custom format + duyệt gu
│   └── case-studies.md            # 4 video chuẩn + số đo + bài học
├── templates/                     # BRIEF, FACTS, builder-task, reviewer-task
├── scripts/
│   ├── install-kit.sh             # cài zip kit mới vào ~/.claude/skills + smoke test
│   ├── lead-qc.sh                 # QC độc lập: probe/loudness/black/sha/frames/gates
│   └── make-cc0-music.py          # nhạc 110 BPM + 9 SFX CC0 (deterministic)
└── licenses/CC0-audio.md
```

## Cách dùng

- Gõ tự nhiên: **"dùng skill ds-agentvid-video, thêm kit này và dựng video demo"** / **"làm video option compare về …"** / **"QC lại video …"**.
- Khi nhận zip kit mới, workflow chuẩn:
  1. `bash ~/.claude/skills/ds-agentvid-video/scripts/install-kit.sh <zip>` → cài + smoke test.
  2. Đọc `SKILL.md` + `references/kit-matrix.md` + references pipeline tương ứng.
  3. Viết `brief.md` + `data/facts.md` → dựng → gate A/B/C → đóng gói.
- Cài trên máy khác: `cd ~/.claude/skills && unzip ds-agentvid-video-skill.zip`.
- **Skill không bundle nội dung kit AgentVid** (license AgentVid: dùng video cá nhân/thương mại, không chia sẻ lại kit). Máy mới cần cài 5 kit + môi trường Node/FFmpeg/HyperFrames/VieNeu như trong `SKILL.md` mục 2.

## Đã test khi lưu skill

- `bash -n` cả 2 script OK; `py_compile` generator OK.
- `lead-qc.sh` chạy lại trên video C: 1080×1920@30 OK, AAC 48k stereo OK, −14.1 LUFS / TP −2.3, gates A/B/C pass, contact sheet tạo được.
- Cấu trúc 23 file / dir 176 KB / zip ~60 KB, zip mở được; đã thêm `references/format-strategy.md` (lưu trao đổi format 2026-10-23) và cập nhật case-studies (4 video).


## Custom formats (2026-10-23 11:58)
- Skill: `~/.claude/skills/sokinl-custom-formats/` (router 2 format Face-off/Myth vs Fact + template Remotion data-driven + scripts + content playbook insight-first).
- Zip: `sokinl-custom-formats-skillpack.zip` (workspace root).
- Kiểm chứng: template timeline khớp 100%; still RMSE ~0.009; render full myth 23.8s QC 10/10.
