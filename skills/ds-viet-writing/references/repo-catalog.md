# Repo catalog — DS Viết

Cập nhật: 2026-10-22. Star chỉ là tín hiệu phổ biến, không phải chất lượng. Kiểm tra license trước khi dùng thương mại.

**Cảnh báo license:** `moyin-creator` là AGPL-3.0 (copyleft); `AI-Novel-Writing-Assistant` là NOASSERTION (không rõ); `chinese-poetry`, `lapian-notes`, `jtydhr88`, `shanyin-*`, `screen-creative-skills`, `zenstory`, `Fountain.js`, `dramaxis` là MIT. Không dùng AGPL/không rõ cho sản phẩm thương mại kín nếu chưa kiểm tra.

## 0. Cách chọn

1. Xác định lane: văn học/thơ, kịch bản/điện ảnh, nội dung dài.
2. Chọn **1 repo phân tích** + **1 repo checklist/craft**.
3. Chỉ thêm **1 repo sản xuất** nếu cần xương; rewrite 100%.
4. Cài tối đa 3–5 skill. Cài nhiều = loãng context + công thức.

## 1. Nâng kỹ năng — phân tích / checklist / bài tập

### `bkingfilm/lapian-notes` — 拉片
- Link: https://github.com/bkingfilm/lapian-notes
- 731★, MIT, TypeScript, cập nhật 2026-10.
- Làm gì: import phim →抽帧/subtitle/AI analysis package → timeline, structure tree, emotion curve, segment deep-dive; local, không cần API key.
- Dùng khi: học dựng cảnh, nhịp phim, cấu trúc; phân tích 1 phim/scene.
- Cài: tải release, chạy `run.command` (Mac) / `run.bat` (Windows); bản online `bkingfilm.github.io/lapian-notes`.
- Cạm bẫy: cần phim có quyền xem; phim dài tốn thời gian; AI免费 có thể “làm tắt”.

### `jtydhr88/screenwriting-skills`
- Link: https://github.com/jtydhr88/screenwriting-skills
- 1.745★, MIT, Python/skills, cập nhật 2026-10.
- Làm gì: 26 skill biên kịch, đúc từ 47 sách craft + 23 tập kịch bản.
- Chọn: `sw-story-structure`, `sw-scene-craft`, `sw-dialogue`, `sw-writers-room`.
- Dùng khi: sửa cấu trúc, scene, thoại; room notes.
- Cài: `npx skills add jtydhr88/screenwriting-skills` hoặc clone `plugins/screenwriting/skills/*` vào `~/.claude/skills/`.
- Cạm bẫy: body tiếng Trung; ví dụ Trung/Mỹ; không copy thoại/giọng.

### `Shanyin-ai/shanyin-director-master`
- Link: https://github.com/Shanyin-ai/shanyin-director-master
- 593★, MIT, cập nhật 2026-05.
- Làm gì: agent đạo diễn: script →定调 →节奏 →分镜 9 cột xlsx; template phong cách.
- Dùng khi: chuyển script thành storyboard/shot plan; học nhịp hình.
- Cài: theo README (skill/agent).
- Cạm bẫy: tiếng Trung; template đạo diễn Tây/Trung; cần Việt hóa bối cảnh.

### `Shanyin-ai/shanyin-screenwriting-master`
- Link: https://github.com/Shanyin-ai/shanyin-screenwriting-master
- 1.367★, MIT, cập nhật 2026-10.
- Làm gì: viết kịch bản đa định dạng: concept 1–3 phút, short 5–10 phút, phim 90 phút, series nhiều tập.
- Dùng khi: xem format/nhịp ở nhiều độ dài; lấy template.
- Cạm bẫy: tiếng Trung; formular ngắn gọn dễ sáo; không copy.

### `VanGong1999/screen-creative-skills`
- Link: https://github.com/VanGong1999/screen-creative-skills
- 469★, MIT, Python, cập nhật 2026-10.
- Làm gì: 31 skill影视创作/评估: IP改编, 情节提炼, 人物小传, 拉片, 大纲, 剧集五元素.
- Dùng khi: đánh giá dự án, phát triển outline, phản biện.
- Cạm bẫy: nặng quy trình; dùng 2–3 skill, không cài hết.

### `chinese-poetry/chinese-poetry`
- Link: https://github.com/chinese-poetry/chinese-poetry
- 53.801★, MIT.
- Làm gì: corpus ~55k Đường thi, ~260k Tống thi, 21k từ.
- Dùng khi: học hình ảnh, thể, nhịp, điển cố thơ cổ Trung.
- Cạm bẫy: tiếng Trung; không dùng để suy ra nhịp lục bát Việt.

### `THUNLP-AIPoet/Datasets`
- Link: https://github.com/THUNLP-AIPoet/Datasets
- 245★, không rõ license, cập nhật 2020.
- Làm gì: dataset thơ của nhóm Jiuge.
- Dùng khi: research; không phải tool viết.

## 2. Sản xuất — draft engine, không phải thầy văn

### `zenstory-ai/drama-skills`
- Link: https://github.com/zenstory-ai/drama-skills
- 3.187★, MIT, Python, cập nhật 2026-10.
- Làm gì: 11 skill short drama: idea → tập → storyboard → prompt → edit.
- Dùng khi: pipeline phim ngắn/short drama; lấy xương.
- Cấm: lấy thoại/giọng; dùng nguyên xi.

### `MemeCalculate/moyin-creator`
- Link: https://github.com/MemeCalculate/moyin-creator
- 4.756★, **AGPL-3.0**, cập nhật 2026-08.
- Làm gì: sản xuất phim hàng loạt, script →成片, Seedance 2.0.
- Dùng khi: production tool; không phải craft.
- Cấm: final không rewrite.

### `PenglongHuang/chinese-novelist-skill`
- Link: https://github.com/PenglongHuang/chinese-novelist-skill
- 4.083★, MIT, Python.
- Làm gì: sinh 10–50 chương truyện Trung; memory, hooks, validation.
- Dùng khi: lấy outline; **không** dùng cho văn học Việt.
- Cấm: final; dễ网文公式.

### `ExplosiveCoderflome/AI-Novel-Writing-Assistant`
- Link: https://github.com/ExplosiveCoderflome/AI-Novel-Writing-Assistant
- 3.262★, license **NOASSERTION** (không rõ), cập nhật 2026-10.
- Làm gì: hệ sinh thái viết tiểu thuyết dài: agent, worldview, RAG.
- Dùng khi: research workflow; không final.

### `Agions/dramaxis`
- Link: https://github.com/Agions/dramaxis
- 439★, MIT, cập nhật 2026-10.
- Làm gì: multi-agent narrative/commentary, timeline, quality gates.
- Dùng khi: tham khảo pipeline; không thay craft.

### `Picrew/awesome-llm-story-generation`
- Link: https://github.com/Picrew/awesome-llm-story-generation
- 117★, không rõ license.
- Làm gì: danh sách paper/project story/novel/script generation.
- Dùng khi: research kỹ thuật; không dùng hằng ngày.
- Cạm bẫy: list cũ/không đều; kiểm tra từng project.

## 3. Kịch bản format / tooling

### `mattdaly/Fountain.js`
- Link: https://github.com/mattdaly/Fountain.js
- 271★, MIT.
- Làm gì: parser Fountain (format kịch bản).
- Dùng khi: parse/format script; không dạy viết.

### `theJayTea/WritingTools`
- Link: https://github.com/theJayTea/WritingTools
- 2.473★, GPL-3.0.
- Làm gì: sửa ngữ pháp toàn hệ thống.
- Dùng khi: bắt lỗi chính tả/ngữ pháp; không thay craft.

## 4. Không nên cài

- `NomNaOCR` (https://github.com/ds4v/NomNaOCR): OCR Hán-Nôm, không phải văn chương.
- Repo “AI writing assistant” generic: wrapper API, không có craft.
- Cài hết 26 + 11 + 31 skill: loãng context.
- Repo Trung Quốc dùng nguyên xi cho thoại Việt: sai giọng.

## 5. Cài tối thiểu

```bash
# 1. Craft kịch bản
npx skills add jtydhr88/screenwriting-skills

# 2. Short drama pipeline (optional)
npx skills add zenstory-ai/drama-skills -y -g

# 3. 拉片 app (không phải skill)
# tải release: https://github.com/bkingfilm/lapian-notes/releases/latest
```

Sau khi cài, chỉ dùng 3–5 skill. Ghi vào `content-kit/tooling.md`.
