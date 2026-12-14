# Task: Engine kit 15 `book-summary` — Tóm tắt sách 90 giây (9:16, 3 ý + 1 trích dẫn)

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
write_scope=~/.claude/skills/agentvid-book-summary-9x16/**
write_scope=out/book-summary/**
write_scope=.agents/runs/**
qc=test -f ~/.claude/skills/agentvid-book-summary-9x16/SKILL.md
qc=test -f ~/.claude/skills/agentvid-book-summary-9x16/scripts/new-project.mjs
qc=test -f out/book-summary/PROOF.md
qc=test -f out/book-summary/qc.json
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 out/book-summary/master-9x16.mp4 | grep -q 1080,1920
qc=python3 -c "import json,subprocess;d=json.loads(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','json','out/book-summary/master-9x16.mp4'],capture_output=True,text=True).stdout);t=float(d['format']['duration']);assert 55<=t<=95,t;print(t)"
-->

## Bối cảnh

Slot 15 trong `.agents/state/kit-roadmap.md`. Research bắt buộc đọc trước: `sokinl-ai/docs/research/KIT-BOOK-SUMMARY.md`.
Luật: `sokinl-ai/docs/KIT-FORMATION-RULE.md`. **Không** đụng `sokinl-ai/app/kits.mjs` hay `~/.claude/skills/sokinl-video/`.

## Việc phải làm

1. Clone engine **`~/.claude/skills/agentvid-motion-tech-brief-9x16`** → `~/.claude/skills/agentvid-book-summary-9x16`
   (giữ nguyên pipeline voice/caption/render). **Không sửa kit nguồn**; ghi checksum trước/sau vào `PROOF.md`.
2. Dựng **đúng 4 nhịp** theo research:
   `hook` 0–2 s mở bằng **một câu trích** của sách (không mở bằng câu hỏi) →
   `stakes` 2–6 s (nỗi đau người xem, 1 câu) →
   `payoff` 6–45 s: **3 ý, 3 khối**, mỗi khối = khái niệm 1 câu + ví dụ 1 câu + việc làm 1 câu (mỗi khối ~12–14 s) →
   `action` 3–10 s: 1 việc làm được trong 24 h + CTA "lưu".
   Giữ page/typography sạch: mỗi cảnh 1 ý, không nhồi 2 ý/cảnh; caption 2–5 từ.
3. Schema `data/book.json`: `title`, `author`, `year` (tuỳ chọn), `quote{text, chapter|page}`, `stakes`,
   `ideas[3]{concept, example, action}`, `doThis`, `voice`, `music`. Kèm `data/book.example.json`.
4. **Gate A trong code (throw):** `ideas.length !== 3` → dừng; `quote.text` > 25 từ → dừng;
   số trích > 2 (schema chỉ cho 1) → dừng; thiếu `author` hoặc `chapter|page` → dừng (luật Đ25.2 Luật SHTT: phải ghi tên tác giả + nguồn);
   claim cấm (đổi đời|giàu sau 1 đêm|chữa bệnh|100% hiệu quả|bí quyết thành công duy nhất) → dừng.
5. Playbook `SKILL.md` `0.1.0`: look "giấy sách" (nền giấy ấm #F7F4EC, ink #1B1A17, accent mực xanh), font Be Vietnam Pro + serif cho quote,
   safe top 300 / bottom 300, mô tả 4 nhịp + schema + lệnh chạy + điều cấm (không đọc nguyên chương, không spoil fiction).
6. Render **1 video mẫu** 55–95 s bằng một cuốn sách **public domain hoặc sách của chính anh Long** (ghi rõ trong `PROOF.md`),
   `out/book-summary/master-9x16.mp4` 1080×1920 30fps + `poster.jpg` + `captions.srt` + **`qc.json`** + 6 still.

## Acceptance

- [ ] 6 lệnh `qc=` xanh.
- [ ] `PROOF.md` ≤ 25 dòng: checksum, nguồn sách/trích, số cảnh, thông số video.
- [ ] `qc.json` có ≥8 khoá số đo thật.
- [ ] Không file ngoài 3 `write_scope`.
- [ ] RESULT.md ≤ 25 dòng.

## Ràng buộc

- Trích dẫn ≤ 25 từ, có tên tác giả + chương/trang trên hình ở cảnh hook.
- Không bịa nội dung sách: nếu không có bản đọc thật thì dùng sách public domain (Project Gutenberg) hoặc dừng và báo.
- Không đụng `sokinl-ai/**`.
