# Task: Engine kit 14 `food-recipe` — Món ăn 30 giây (9:16, ảnh món + 3 bước có định lượng)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=75
risk=normal
approved_by=anh
approved_at=2026-11-01T16:26+07:00
resource=normal
depends_on=
subagents=no
write_scope=~/.claude/skills/agentvid-food-recipe-9x16/**
write_scope=out/food-recipe/**
write_scope=.agents/runs/**
qc=test -f ~/.claude/skills/agentvid-food-recipe-9x16/SKILL.md
qc=test -f ~/.claude/skills/agentvid-food-recipe-9x16/scripts/new-project.mjs
qc=test -f out/food-recipe/PROOF.md
qc=test -f out/food-recipe/qc.json
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 out/food-recipe/master-9x16.mp4 | grep -q 1080,1920
qc=python3 -c "import json,subprocess;d=json.loads(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','json','out/food-recipe/master-9x16.mp4'],capture_output=True,text=True).stdout);t=float(d['format']['duration']);assert 18<=t<=45,t;print(t)"
-->

## Bối cảnh

Slot 14 trong `.agents/state/kit-roadmap.md`. Research bắt buộc đọc trước: `sokinl-ai/docs/research/KIT-FOOD-RECIPE.md`.
Luật: `sokinl-ai/docs/KIT-FORMATION-RULE.md`. **Không** đụng `sokinl-ai/app/kits.mjs` hay `~/.claude/skills/sokinl-video/`.

## Việc phải làm

1. Clone engine **`~/.claude/skills/agentvid-motion-tech-brief-9x16`** → `~/.claude/skills/agentvid-food-recipe-9x16`
   (giữ nguyên pipeline voice/caption/render: `scripts/new-project.mjs`, `render-and-verify.mjs`, `arrange-music.mjs`, `make-cover.mjs`).
   **Không sửa kit nguồn.** Ghi checksum `SKILL.md` + `template/` của tech-brief trước và sau khi clone vào `out/food-recipe/PROOF.md` để chứng minh không chạm.
2. Dựng **đúng 7 cảnh** theo research (không tự thêm/bớt):
   `hero` (ảnh món thành phẩm full-bleed, frame 0 — **bắt buộc**) → `meta` (chip "N bước · X phút · Y người") →
   `step1` → `step2` → `step3` (mỗi bước: số bước lớn + câu ≤12 từ + **định lượng** + **thời gian**) →
   `finale` (ảnh món góc khác + "ăn nóng") → `cta` ("Lưu để nấu").
   Chuyển cảnh không hard cut: board/ảnh cũ mờ dần, ảnh mới nổi lên; cắt trong đoạn bước 1,2–2,0 s.
3. Schema data mới `data/recipe.json`: `dish`, `photos[]` (≥1, path), `servings`, `minutes`, `steps[{n,text,quantity,time}]`,
   `tip` (tuỳ chọn), `voice`, `music`. Viết `data/recipe.example.json` + validate trong `new-project.mjs`.
4. **Gate A trong code (throw, không chỉ warn):** thiếu `photos[]` → dừng; `steps.length !== 3` → dừng;
   `quantity` khớp `/^(một ít|vừa đủ|chút|xíu)$/i` → dừng kèm thông báo "phải có số + đơn vị";
   bất kỳ chuỗi nào khớp claim cấm (chữa bệnh|trị bệnh|thay thế thuốc|giảm cân|giảm mỡ|thải độc|detox|bổ máu|bổ não|phòng ung thư|100% an toàn) → dừng.
5. Playbook `SKILL.md` phiên bản `0.1.0`: look "bếp sáng" (nền kem ấm, chữ ink đậm, accent ớt đỏ; font Be Vietnam Pro),
   safe top 300 / bottom 300, caption 2–5 từ, mô tả 7 cảnh + schema + lệnh chạy + điều cấm.
6. Render **1 video mẫu** bằng ảnh món **có license rõ** (tự tạo bằng `generate-illustration.py` hoặc ảnh CC0 tải được; ghi nguồn trong `PROOF.md`),
   `out/food-recipe/master-9x16.mp4` 1080×1920 30fps 18–45 s, kèm `poster.jpg`, `captions.srt`, **`qc.json`**
   (duration, width/height, fps, LUFS, true peak, số frame đen, số cảnh) và 6 still trong `out/food-recipe/stills/`.

## Acceptance

- [ ] 6 lệnh `qc=` xanh.
- [ ] `PROOF.md` ≤ 25 dòng: checksum tech-brief trước/sau, nguồn ảnh, số cảnh, thông số video.
- [ ] `qc.json` có ≥8 khoá số đo thật (không phải chữ "ok").
- [ ] Không file nào ngoài 3 `write_scope`.
- [ ] RESULT.md ≤ 25 dòng: đường dẫn MP4 + số đo + điều chưa làm được.

## Ràng buộc

- Ảnh AI phải có disclosure "ẢNH TẠO BẰNG AI" trong cảnh dùng ảnh AI.
- Không bịa định lượng/thời gian; mẫu dùng số thật của món mẫu, ghi rõ món gì.
- Không đụng `sokinl-ai/**`, không thêm kit vào studio, không sửa router.
