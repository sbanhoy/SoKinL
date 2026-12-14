# Task: Engine kit 13 `kids-story` — Kể chuyện thiếu nhi (9:16, 60–180 s, voice + caption)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=75
risk=normal
approved_by=anh
approved_at=2026-11-01T16:30+07:00
resource=normal
depends_on=
subagents=no
write_scope=~/.claude/skills/agentvid-kids-story-9x16/**
write_scope=out/kids-story/**
write_scope=.agents/runs/**
qc=test -f ~/.claude/skills/agentvid-kids-story-9x16/SKILL.md
qc=test -f ~/.claude/skills/agentvid-kids-story-9x16/scripts/new-project.mjs
qc=test -f out/kids-story/PROOF.md
qc=test -f out/kids-story/qc.json
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 out/kids-story/master-9x16.mp4 | grep -q 1080,1920
qc=python3 -c "import json,subprocess;d=json.loads(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','json','out/kids-story/master-9x16.mp4'],capture_output=True,text=True).stdout);t=float(d['format']['duration']);assert 55<=t<=185,t;print(t)"
-->

## Bối cảnh

Slot 13 trong `.agents/state/kit-roadmap.md`. Research bắt buộc đọc trước: `sokinl-ai/docs/research/KIT-KIDS-STORY.md`.
Luật: `sokinl-ai/docs/KIT-FORMATION-RULE.md`. **Không** đụng `sokinl-ai/app/kits.mjs` hay `~/.claude/skills/sokinl-video/`.

## Nguyên tắc chủ đề (không được phá)

- **Lặp lại có chủ đích**, KHÔNG cắt nhanh kiểu hype: nhịp 3–5 s/cảnh nhưng chuyển cảnh bằng nhạc, không whip-pan/SFX dồn.
- **Refrain** (câu lặp) phải xuất hiện **≥2 lần** đúng nguyên văn — đây là thứ giữ bé 3–5 tuổi.
- **Moral 1 câu** ở cảnh cuối, không CTA bán hàng, không link sản phẩm trong video.
- Chữ on-screen tối thiểu (bé chưa đọc): mỗi cảnh ≤ 6 từ, caption 2–4 từ.

## Việc phải làm

1. Clone **`~/.claude/skills/agentvid-motion-tech-brief-9x16`** → `~/.claude/skills/agentvid-kids-story-9x16`
   (giữ pipeline voice/caption/render + `make-cover.mjs`). **Không sửa kit nguồn**; checksum trước/sau ghi `PROOF.md`.
2. Look mới "storybook-pastel" (không dùng halftone của comic-hype, không dùng night-teal của tech-brief):
   nền giấy kem ấm, khối màu phẳng mềm (mây/cây/sông), typography tròn, góc bo lớn; nhân vật = **khối hình học + mắt chấm**
   (không nhân vật Disney/Pixar/Peppa, không ảnh trẻ thật).
3. Đúng 7 cảnh theo research: `hook-character` 0–3 s (giới thiệu nhân vật bằng 1 câu + hình) → `problem` →
   `beat-1` → `beat-2` → `beat-3` → `refrain` (câu lặp hiện to, đọc chậm) → `moral` (1 câu, chữ lớn, giữ 3 s) →
   `credit` (tên truyện + nguồn + giấy phép, 2 s cuối; có thể gộp vào `moral` nếu thời lượng ngắn).
4. Schema `data/story.json`: `title`, `source` (**bắt buộc**: nguồn + giấy phép, vd "Truyện dân gian VN – public domain, bản kể tự viết"),
   `ageTarget` (3-5 | 6-8), `characters[{name, desc, color}]`, `refrain` (câu lặp), `beats[3]{text}`, `moral`, `voice`, `music`.
   Kèm `data/story.example.json`.
5. **Gate A trong code (throw):** thiếu `source` → dừng; `refrain` xuất hiện <2 lần trong timeline → dừng;
   `moral` rỗng hoặc > 20 từ → dừng; caption cảnh > 6 từ → dừng; claim cấm
   (thông minh hơn|tăng IQ|chữa biếng ăn|chuyên gia khuyên dùng|% trẻ em) → dừng; có `cta` bán hàng/link sản phẩm → dừng.
6. Playbook `SKILL.md` `0.1.0`: look, 7 cảnh, schema, lệnh chạy, luật made-for-kids (phải ghi trong notes xuất bản: "Nội dung hướng trẻ em"),
   điều cấm (bản kể/dịch/tranh của người khác, nhân vật thương hiệu, ảnh trẻ thật).
7. Render **1 video mẫu** 60–120 s bằng **truyện dân gian VN public domain, bản kể tự viết** (ghi rõ trong `PROOF.md`),
   giọng kể chậm có ngữ điệu (khác giọng đọc tin), `out/kids-story/master-9x16.mp4` 1080×1920 30fps + `poster.jpg` +
   `captions.srt` + **`qc.json`** + 6 still.

## Acceptance

- [ ] 6 lệnh `qc=` xanh.
- [ ] `PROOF.md` ≤ 25 dòng: checksum, truyện + nguồn, refrain dùng mấy lần, thông số video.
- [ ] `qc.json` ≥8 khoá số đo thật.
- [ ] Không file ngoài 3 `write_scope`.
- [ ] RESULT.md ≤ 25 dòng.

## Ràng buộc

- Không dùng ảnh trẻ em thật; nếu dùng ảnh AI minh hoạ → disclosure "ẢNH TẠO BẰNG AI".
- Không bịa truyện có thật; hoặc truyện dân gian (ghi nguồn) hoặc tự viết (ghi "truyện tự viết").
- Không đụng `sokinl-ai/**`.
