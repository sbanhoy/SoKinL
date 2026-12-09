---
name: sokinl-custom-formats
description: "Router 2 custom format 9:16 của SoKinL AI (face-off, myth-vs-fact): chọn format, template, playbook và gate QC. Dùng khi cần video so sánh 2 bên hoặc bẻ hiểu lầm."
---

# sokinl-custom-formats

Skill router cho **2 custom format 9:16** của SoKinL AI, tách riêng khỏi 5 kit:

| Format | Dùng khi | Thời lượng | Template |
|---|---|---|---|
| **Face-off** | So sánh 2 bên, 3 tiêu chí đo/đối chiếu được | 35–45s | `template/` + `formats/faceoff/` |
| **Myth vs Fact** | Bẻ 2 hiểu lầm phổ biến, thay bằng sự thật có nguồn | 20–30s | `template/` + `formats/mythfact/` |

> **1 video = 1 format.** Không trộn kit, không dùng template như kit. 5 kit (`sokinl-video`) vẫn là đường khác; skill này chỉ dùng khi chủ đề thuộc Face-off / Myth vs Fact.

## Khi nào dùng

Dùng skill này khi:
- Cần so sánh **hai lựa chọn** (công nghệ, sản phẩm, cách làm) theo tiêu chí, có kết luận rõ.
- Cần **đính chính hiểu lầm** phổ biến và đưa bằng chứng.
- Muốn tái dùng đúng style 03B (Broadcast Paper) đã duyệt, không dựng lại visual từ đầu.

Không dùng khi:
- Chủ đề kể chuyện, bán hàng, explainer quy trình → dùng kit tương ứng hoặc `ds-tao-video`.
- Chưa có facts/nguồn cho các claim chính → dừng, làm research trước.
- Chủ đề quá rộng, không có 2 bên rõ ràng hoặc không có hiểu lầm cụ thể → chọn format khác.

## Đọc gì trước khi làm

1. `formats/<faceoff|mythfact>/FORMAT.md` — format card, cấu trúc beat, acceptance.
2. `references/content-playbook.md` — **bắt buộc**; đây là chuẩn nội dung để không lặp lỗi "fact dump / lệch trình độ người xem".
3. `references/style-03b.md` — visual/typography rules đã chốt.
4. `references/lessons-2026-10-23.md` — bài học build + QC.
5. `template/README.md` — cách dùng template, schema `data/video.json`.

## Quy trình chuẩn (có phân vai subagent)

### 1) Brief + chọn format (Lead)
- Viết `brief.md`: chủ đề, 2 bên, 3 tiêu chí (Face-off) hoặc 2 myth (Myth vs Fact), người xem mục tiêu (low-tech / high-tech), 1 câu **insight** muốn người xem nhớ.
- Chọn audience mode trong content playbook. **Mặc định low-tech-first** trừ khi brief nói khác.
- Viết `shotlist`/beat outline dựa trên format card.

### 2) Research facts (subagent researcher — review ≠ author)
- Viết `data/facts.md`: mỗi claim 1 dòng + URL nguồn chính thức + ngày đọc.
- Không đưa số chưa kiểm; ghi rõ đâu là **yêu cầu/tiêu chuẩn** và đâu là **thực tế triển khai**.
- Lead hoặc reviewer độc lập sign-off facts trước khi viết script.

### 3) Viết content data (subagent scriptwriter)
- Tạo `data/video.json` theo schema template + `data/facts.md`.
- Điền `lines` (voice) và `content` (text on-screen) — caption tự cắt từ `lines`.
- Chạy `node scripts/verify.mjs` trên project nháp.
- Tự kiểm content checklist trong playbook; **không được** chỉ liệt kê facts.

### 4) Dựng video (subagent builder)
```bash
# 1. scaffold từ template
node ~/.claude/skills/sokinl-custom-formats/scripts/new-video.mjs \
  --format faceoff --target "<workspace>/<project-slug>" --data "<path>/video.json"

cd "<project-slug>"
npm install
node ~/.claude/skills/sokinl-custom-formats/scripts/make-voice.mjs .
node ~/.claude/skills/sokinl-custom-formats/scripts/build-timeline.mjs .
node ~/.claude/skills/sokinl-custom-formats/scripts/verify.mjs .
node ~/.claude/skills/sokinl-custom-formats/scripts/make-srt.mjs .
bash ~/.claude/skills/sokinl-custom-formats/scripts/finish.sh .
```
- `finish.sh` **tự claim/release render lock** (`agentvid-kits-2026-10/.claims/render`); nếu bạn đã giữ lock thủ công thì chạy `RENDER_LOCK_HELD=1 bash finish.sh .`. Không render song song.
- `finish.sh` render → loudnorm −14 LUFS → SRT → poster → QC; mục tiêu **QC 10/10 PASS**.
- Không render full video song song với agent khác.

### 5) Review gate (subagent reviewer — khác người dựng)
Reviewer kiểm:
- `data/facts.md` vs on-screen text/voice: claim nào không có nguồn? số nào bị nói sai bản chất?
- Content checklist: có insight không? low-tech có hiểu không? high-tech có thấy đáng xem không?
- Kỹ thuật: đúng format/length, QC report, caption/SRT khớp, không còn placeholder.
- Ghi verdict PASS/FAIL + lý do; FAIL thì trả về bước 3 (content) hoặc 4 (kỹ thuật), **không tự sửa rồi tự duyệt**.

### 6) Đóng gói
- Deliverables: `out/master-9x16.mp4`, `poster.jpg`, `captions.srt`, `qc/qc-report.txt`, `README.md`, `brief.md`, `data/video.json`, `data/facts.md`.
- Copy byte-identical MP4 sang thư mục giao nếu cần; ghi sha256.
- Ghi 1–3 bài học vào `content-kit/learnings.md` của project.

## Phân vai / giao subagent (để không tốn token lặp lại)

| Vai | Làm gì | Không làm gì |
|---|---|---|
| **Lead** | Brief, chọn format/audience, acceptance card, điều phối, sign-off cuối | Không code lại template mỗi video |
| **Researcher** | `data/facts.md` có nguồn + ngày đọc | Không viết script, không sửa template |
| **Scriptwriter** | `data/video.json` + content checklist | Không tự thêm claim không nguồn |
| **Builder** | Scaffold, voice, timeline, render, QC | Không tự đổi style/facts |
| **Reviewer** | Kiểm facts + content + kỹ thuật độc lập | Không sửa file của builder rồi tự PASS |

**Nguyên tắc token:** template + schema + script lo phần format/render/QC; subagent chỉ đọc brief/facts/template và sửa `data/video.json`; không dán code Remotion vào prompt. Khi cần format mới: tạo template mới một lần, không fork mỗi video.

## Giới hạn template hiện tại (2026-10-23)

- Template cố định **3 criteria rows** (Face-off) và **2 cặp myth/fact** (Myth vs Fact); scene ids cố định theo format.
- Muốn 4 tiêu chí / 1 cặp / 3 cặp phải mở rộng layout + schema + scene ids — coi là **future work**, chưa làm trong bản này.
- `insight.source` reserved trong schema, chưa render; `new-video` không tự copy `facts.md`/`brief.md` (researcher/scriptwriter tự thêm vào project).
- `make-voice --measure-only` để đo lại wav; `verify --strict` kiểm cả wav; `SKIP_RENDER=1 bash finish.sh .` để retry hậu kỳ.

## Content standard (tóm tắt — chi tiết trong playbook)

Mỗi video phải trả lời được:
1. **1 insight** là gì? (không phải "có 3 tiêu chí" mà là "điều gì khiến người xem đổi cách nghĩ/hành động").
2. **Low-tech hiểu gì?** — có ví dụ đời thường, không quá 1 thuật ngữ mới mỗi 10s, giải thích ngay trên hình.
3. **High-tech thấy gì mới?** — hệ quả/trade-off/điểm ít người biết, không chỉ định nghĩa.
4. **So what?** — xem xong người xem làm gì khác? (quyết định, tránh lỗi, chờ/không chờ).
5. **Source?** — claim chính có nguồn chính thức; số liệu ghi đúng bản chất (yêu cầu ≠ thực tế).

Nếu không qua 5 câu này → chưa render.

## Lỗi tuyệt đối tránh
- **Fact dump:** liệt kê định nghĩa/tiêu chí mà không có insight. (Đây là lỗi của bản 5G/6G đầu tiên — xem lessons.)
- Trộn format/kit; đổi palette/font/typography 03B tùy tiện.
- Header tiêu đề không ẩn sau hook; ticker marquee tràn mép; line chéo trang trí; text meta/mockup lọt vào video.
- Dùng claim không nguồn hoặc nói "20 Gbps thực tế" khi đó là yêu cầu IMT-2020.
- Render song song toàn máy; render xong không loudnorm/không QC.

## Cấu trúc skill

```
sokinl-custom-formats/
├── SKILL.md
├── formats/{faceoff,mythfact}/FORMAT.md
├── references/{content-playbook,style-03b,lessons-2026-10-23}.md
├── template/            # Remotion 4, data-driven (video.json + timeline.json)
├── scripts/             # new-video, make-voice, build-timeline, make-srt, verify, finish.sh
└── examples/            # link tới 2 video mẫu trong workspace (không chứa MP4 nặng)
```
