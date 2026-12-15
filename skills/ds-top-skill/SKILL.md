---
name: ds-top-skill
description: Danh mục và hướng dẫn chọn top skill/repo cho agent sản xuất nội dung. Tổng hợp 10 repo skill đang top (Superpowers, Ponytail, UI UX Pro Max, Graphify, Caveman, Addy Osmani Agent Skills, Understand Anything, Archify, Impeccable, Awesome Claude Skills) kèm cách cài, dùng khi nào, cạm bẫy, combo theo mục tiêu; phụ lục 20 repo video của ds-tao-video. Dùng khi người dùng hỏi "skill nào tốt", "cài skill gì", "repo này có đáng không", hoặc cần chọn bộ skill cho content machine. Không dùng để viết nội dung, dựng video hay sửa skill đang có.
metadata:
  version: 1.0.0
  snapshot_date: 2026-10-21
  tags: skills, plugins, catalog, agent, content-machine, video, research, design
---

# DS Top Skill — danh mục skill/repo đáng cài

Đây là **danh mục có chọn lọc**, không phải bảng xếp hạng để cài tất cả. Mục tiêu: chọn đúng 3–5 skill cho việc đang làm, giảm context và rủi ro.

## 0. Cách dùng

1. Xác định việc đang làm: process, design, research, code, video, cost.
2. Tra bảng ở mục 2, đọc mục tương ứng.
3. Kiểm tra bằng checklist mục 5 trước khi cài.
4. Cài tối đa 3–5 skill; bỏ skill không dùng.
5. Ghi lại skill đã cài vào `content-kit/tooling.md` để lần sau không cài trùng.

## 0.1 Skill viết tiếng Việt

`ds-viet-writing` — skill tổng hợp viết văn/thơ/kịch bản tiếng Việt; gom repo phân tích/checklist/sản xuất có kiểm soát. Dùng khi cần viết hay hơn, chấm bài, hoặc chọn repo viết. Đường dẫn: `~/.claude/skills/ds-viet-writing/SKILL.md`.

**Số liệu:** star count lấy trực tiếp GitHub API lúc **2026-10-21**. Ảnh chụp trong video là bản cũ hơn, có số bị che và vài thứ tự đã thay đổi. Star chỉ là tín hiệu phổ biến, không phải chất lượng.

**Lưu ý cài đặt:** các lệnh `/plugin ...` dưới đây là cú pháp Claude Code. Với DSH/Codex/Cursor, dùng `npx skills add <repo>` hoặc copy `SKILL.md` vào thư mục skill mà harness đọc (với DSH/Claude Code thường là `~/.claude/skills/`).

## 0.2 Examples

**1. Người dùng hỏi "cài skill gì cho video"**

- **User:** "làm video thì nên cài skill nào?"
- **Action:** Trả lời theo mục tiêu, không liệt kê cả 10 repo. Video ngắn thì `ds-tao-video`
  cộng đúng một kit; không cần Superpowers.
- **Guidance:** Liệt kê hết 10 repo là né câu hỏi. Người hỏi cần một đường đi, không cần
  danh mục.
- **out:** "Video ngắn: `ds-tao-video` + `sokinl-video` chọn kit. Chỉ cần thế."

**2. Người dùng hỏi repo có đáng không**

- **User:** "repo Graphify này có đáng cài không?"
- **Action:** Nêu tiêu chí đánh giá (giấy phép, cập nhật gần nhất, có test không, thay được
  bằng gì), rồi kết luận theo tiêu chí đó.
- **Guidance:** "Đáng" phụ thuộc mục tiêu. Không nêu tiêu chí thì câu trả lời chỉ là cảm
  tính.
- **out:** "MIT, cập nhật 2 tuần trước, có test. Đáng nếu anh cần đọc codebase lạ; không
  cần nếu chỉ dựng video."

## 1. Bảng xếp hạng hiện tại## 1. Bảng xếp hạng hiện tại

| # | Repo | Stars | Một câu | Tốt nhất cho |
|---|---|---|---|---|
| 1 | [obra/superpowers](https://github.com/obra/superpowers) | 302.7k | Phương pháp phát triển + bộ skill composable | Quy trình làm việc |
| 2 | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | 170.0k | “Senior dev lười”: viết ít code nhất có thể | Chống over-engineer |
| 3 | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 138.1k | Design intelligence: 192 rule, 79 UI style | UI/UX, thumbnail, landing |
| 4 | [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify) | 130.5k | Biến code/docs/PDF thành knowledge graph | Research, hiểu tài liệu |
| 5 | [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) | 113.9k | Nói ít token, giảm chi phí | Tiết kiệm token |
| 6 | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | 109.0k | 25 skill engineering + 9 command | Kỹ thuật, quality gate |
| 7 | [Egonex-AI/Understand-Anything](https://github.com/Egonex-AI/Understand-Anything) | 87.3k | Codebase → knowledge graph tương tác | Hiểu code/product |
| 8 | [tt-a1i/archify](https://github.com/tt-a1i/archify) | 86.6k | Ý tưởng/kế hoạch → diagram HTML | Sơ đồ, explainer |
| 9 | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | 83.9k | Design language + 61 detector cho AI | Polish giao diện |
| 10 | [ComposioHQ/awesome-claude-skills](https://github.com/ComposioHQ/awesome-claude-skills) | 77.5k | Danh sách skill/resource tuyển chọn | Khám phá |

> Ảnh gốc xếp Awesome Claude Skills #8, Archify #9, Impeccable #10; số star hiện tại đã đổi thứ tự. Đừng dùng thứ hạng làm tiêu chí chọn.

## 2. Chi tiết 10 repo

### 2.1 Superpowers — quy trình

**Là gì:** một methodology phát triển phần mềm hoàn chỉnh, xây trên các skill composable + chỉ dẫn khởi tạo để agent dùng đúng skill. Gồm brainstorming, planning, TDD, debugging, code review, verification.

**Cài (Claude Code):**
```bash
/plugin install superpowers@claude-plugins-official
```
Hoặc marketplace riêng:
```bash
/plugin marketplace add obra/superpowers-marketplace
/plugin install superpowers@superpowers-marketplace
```
Agent khác: xem README, có hướng dẫn cho Codex, Cursor, OpenCode, Gemini CLI, Copilot…

**Dùng cho content machine:**
- Khi làm một chiến dịch nhiều bước (research → script → shoot → edit → publish), dùng skill planning/verification để không nhảy bước.
- Khi viết tool/automation cho content (render pipeline, asset manager), dùng TDD/debugging.

**Cạm bẫy:**
- Rất rộng; có thể nặng context.
- Có hooks/lifecycle; đọc trước khi tin.
- Trùng lặp với quy trình sẵn có của bạn — chọn một.

**Đánh giá:** đáng cài nếu bạn muốn kỷ luật quy trình; không cần nếu chỉ làm video ngắn one-shot.

---

### 2.2 Ponytail — tối giản

**Là gì:** một prompt/skill làm agent “lười như senior dev”: trước khi viết code, đi qua thang: có cần tồn tại không → đã có trong codebase chưa → stdlib → native platform → dependency đã cài → một dòng → mới đến giải pháp tối thiểu. Có command `/ponytail lite|full|ultra|off`.

**Cài:**
```bash
/plugin marketplace add DietrichGebert/ponytail
/plugin install ponytail@ponytail
```
Codex:
```bash
codex plugin marketplace add DietrichGebert/ponytail
codex plugin add ponytail@ponytail
```
Agent khác: copy `AGENTS.md` hoặc `skills/ponytail/SKILL.md`.

**Dùng cho content machine:**
- Giữ script/automation gọn, tránh cài thư viện nặng cho việc đơn giản.
- Nhắc agent không dựng cả framework khi chỉ cần một FFmpeg command.

**Cạm bẫy:**
- Tối giản quá có thể bỏ qua chất lượng sáng tạo; không dùng cho việc cần đầu tư hình ảnh.
- Có hooks; kiểm tra quyền.
- Đừng để nó cắt bớt deliverable quan trọng.

---

### 2.3 UI UX Pro Max — design intelligence

**Là gì:** skill thiết kế với 192 reasoning rule, 79 UI style có thể search, hướng dẫn cho web/mobile/dashboard. Có CLI `uipro` để cài vào nhiều agent.

**Cài:**
```bash
npm install -g ui-ux-pro-max-cli
cd /path/to/project
uipro init --ai claude      # hoặc cursor/codex/...
```
Hoặc plugin:
```bash
/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill
/plugin install ui-ux-pro-max@ui-ux-pro-max-skill
```

**Dùng cho content machine:**
- Chọn style/typography/color cho thumbnail, landing page, title card.
- Tạo design system nhất quán cho series video.
- Tra cứu pattern UI khi làm demo app.

**Cạm bẫy:**
- Tập trung UI, không phải motion/video.
- Có bản premium; đừng cài asset bạn không có quyền.
- 79 style dễ khiến mỗi video một kiểu; chốt brand trước.

---

### 2.4 Graphify — knowledge graph

**Là gì:** skill `/graphify` đọc code, PDF, markdown, ảnh, diagram… trích xuất concept/quan hệ, dựng graph; xuất `graph.html`, `obsidian/`, `wiki/`, `GRAPH_REPORT.md`, `graph.json`. Tiết kiệm token khi query lại.

**Cài:**
```bash
pipx install graphifyy && graphify install
# hoặc: pip install graphifyy && graphify install
```
Dùng:
```bash
/graphify .
```

**Dùng cho content machine:**
- Nạp toàn bộ tài liệu brand, research, transcript vào một graph để viết script nhanh.
- Tìm mối liên hệ giữa sản phẩm – insight – proof.
- Tạo wiki nội bộ cho team content.

**Cạm bẫy:**
- Cần Python 3.10+, Claude Code.
- Lần đầu tốn token; chạy trên thư mục lớn có thể đắt.
- Output graph có thể sai/thiếu; đọc `GRAPH_REPORT.md` để biết chỗ nào là suy luận.

---

### 2.5 Caveman — giảm token

**Là gì:** skill/proxy làm agent nói cực ngắn (“why many token when few do trick”), giảm token input/output. README tự công bố 33.2% fewer input tokens, 54% cheaper với Auto, 65% token cut; có trích dẫn nghiên cứu. Hỗ trợ 30+ agent.

**Cài:**
```bash
npx @caveman-ai/cli@latest
```
Cần Node 22.13+. CLI tự tìm agent và login, hiển thị thay đổi trước khi áp dụng.

**Dùng cho content machine:**
- Chạy các pipeline dài (research, phân tích transcript) với chi phí thấp.
- Không dùng cho copy cuối cùng: văn phong bị rút gọn có chủ đích.

**Cạm bẫy:**
- Thay đổi cách agent trả lời toàn cục; có thể ảnh hưởng chất lượng.
- Là proxy/CLI chạm vào config agent; đọc kỹ trước khi chạy.
- Số liệu hiệu quả do repo công bố; tự đo trên workflow của bạn.

---

### 2.6 Addy Osmani Agent Skills — engineering

**Là gì:** 25 skill engineering “production-grade” + 9 slash command đi theo vòng đời: define → plan → build → verify → review → ship. Có thể cài all hoặc từng skill.

**Cài:**
```bash
npx skills add addyosmani/agent-skills            # tất cả
npx skills add addyosmani/agent-skills --list     # xem trước
npx skills add addyosmani/agent-skills --skill code-review-and-quality
```

**Dùng cho content machine:**
- Xây tool render, asset pipeline, dashboard content.
- Quality gate trước khi ship code/automation.
- Review script/tooling bằng tiêu chuẩn senior.

**Cạm bẫy:**
- 25 skill rất nhiều; cài all sẽ loãng context. Chọn 3–5 skill liên quan.
- Tập trung code, không phải sáng tạo nội dung.
- Một số command trùng tên built-in; dùng namespace.

---

### 2.7 Understand Anything — hiểu code/product

**Là gì:** multi-agent pipeline quét codebase, trích xuất file/function/class/dependency, dựng knowledge graph tương tác; lưu `.ua/knowledge-graph.json`; có dashboard và hỏi đáp.

**Cài:**
```bash
/plugin marketplace add Egonex-AI/Understand-Anything
/plugin install understand-anything
```
Dùng:
```bash
/understand
/understand --language vi
```

**Dùng cho content machine:**
- Hiểu sản phẩm/app trước khi làm video demo, explainer, launch.
- Trích kiến trúc để vẽ diagram/archify.
- Onboard nhanh khi nhận project mới.

**Cạm bẫy:**
- Lần đầu phân tích cả codebase tốn token.
- Tập trung code; không thay thế research thị trường.
- Output có thể lỗi thời nếu code thay đổi; chạy lại incremental.

---

### 2.8 Archify — diagram

**Là gì:** biến ý tưởng/kế hoạch/codebase thành HTML diagram tương tác (flowchart, architecture, timeline, map…). Là skill cho Claude Code/Codex/Cursor/OpenCode.

**Cài:**
```bash
npx skills add tt-a1i/archify -g
```
Dùng: mô tả ý tưởng cho agent, gọi `/archify`.

**Dùng cho content machine:**
- Vẽ flowchart cho explainer, sơ đồ sản phẩm, timeline chiến dịch.
- Xuất sang PNG/HTML để đưa vào Remotion hoặc slide.
- Storyboard dạng diagram.

**Cạm bẫy:**
- Output HTML; cần browser để xem/chụp.
- Chất lượng phụ thuộc mô tả; đưa ví dụ/style rõ.
- Không dùng cho diagram cần dữ liệu chính xác cao mà không kiểm tra.

---

### 2.9 Impeccable — polish design

**Là gì:** design language cho AI coding agent: 1 skill, 24 command (`polish`, `audit`, `critique`, `distill`, `animate`, `bolder`, `quieter`…), 61 detector rule deterministic, lưu product truth vào `PRODUCT.md`.

**Cài:**
```bash
npx impeccable install
# trong agent:
/impeccable init
```

**Dùng cho content machine:**
- Polish landing page/thumbnail/title card.
- Audit thiết kế trước khi publish.
- Tạo “design vocabulary” chung với agent.

**Cạm bẫy:**
- Tập trung frontend; không phải motion/video.
- Detector có thể báo sai với style cố ý; đọc critique.
- Cần Node; kiểm tra license/asset.

---

### 2.10 Awesome Claude Skills — discovery

**Là gì:** danh sách tuyển chọn skill, resource, tool cho Claude. Không phải skill để cài; là nơi để tìm.

**Dùng:**
- Browse các mục: development, content, design, automation…
- Mỗi entry thường có link repo + mô tả; tự đánh giá trước khi cài.
- Một số entry cài bằng `npx skills add <repo>`.

**Cạm bẫy:**
- Danh sách dài, chất lượng không đồng đều.
- Link cũ, repo bị bỏ, license không rõ.
- Không cài theo số đông; kiểm tra code.

---

## 3. Combo theo mục tiêu

### Content factory (khuyến nghị)
```
ds-tao-video        # sản xuất video
superpowers         # quy trình
ui-ux-pro-max       # design system
impeccable          # polish
archify             # diagram
```
Thêm `caveman` nếu chi phí là vấn đề; thêm `graphify` nếu có nhiều tài liệu.

### Video stack
```
ds-tao-video
remotion-dev/skills
greensock/gsap-skills
motiondivision/ai-kit (nếu dùng Motion)
```

### Engineering
```
superpowers
addyosmani/agent-skills
ponytail
```

### Research / hiểu sản phẩm
```
graphify
Understand-Anything
```

### Giảm chi phí
```
caveman
ponytail
```

### Khám phá
```
ComposioHQ/awesome-claude-skills
```

## 4. Cây quyết định

```
Cần gì?
├─ Quy trình làm việc rõ ràng → superpowers
├─ Code ít nhất có thể → ponytail
├─ Design/UI/thumbnail → ui-ux-pro-max hoặc impeccable
├─ Diagram/flowchart → archify
├─ Research/tài liệu → graphify
├─ Hiểu codebase → Understand-Anything
├─ Kỹ thuật/quality gate → addyosmani/agent-skills
├─ Giảm token → caveman
├─ Tìm skill mới → awesome-claude-skills
└─ Video → ds-tao-video
```

## 5. Checklist trước khi cài

- [ ] Repo còn active (commit trong 90 ngày).
- [ ] License rõ ràng (MIT/Apache/…), dùng thương mại được.
- [ ] Đọc `SKILL.md`/`AGENTS.md` trước khi cài.
- [ ] Không có lệnh lạ trong install script (`curl | bash`, `sudo`, đọc credentials).
- [ ] Không có hook chạm vào file ngoài project.
- [ ] Không yêu cầu API key không cần thiết.
- [ ] Không trùng chức năng với skill đã cài.
- [ ] Có cách gỡ (`uninstall`, xoá folder).
- [ ] Dung lượng/context chấp nhận được.
- [ ] Thử trong project nháp trước.

### Dấu hiệu cần tránh
- README toàn hype, không có code.
- Star tăng đột biến nhưng issue đầy lỗi.
- Install script tải binary lạ.
- Yêu cầu quyền rộng (“full disk access”).
- Không có license.
- Skill nói “luôn luôn làm X” mà không có điều kiện.

## 6. Phụ lục — 20 repo video

Các repo này đã được gộp vào skill `ds-tao-video`; bảng dưới chỉ để tra nhanh.

| # | Repo | Tầng |
|---|---|---|
| 01 | [remotion-dev/skills](https://github.com/remotion-dev/skills) | Skills |
| 02 | [motiondivision/ai-kit](https://github.com/motiondivision/ai-kit) | Skills |
| 03 | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | Skills |
| 04 | [svg/svgo](https://github.com/svg/svgo) | Design |
| 05 | [vercel/satori](https://github.com/vercel/satori) | Design |
| 06 | [greensock/GSAP](https://github.com/greensock/GSAP) | Animate |
| 07 | [juliangarnier/anime](https://github.com/juliangarnier/anime) | Animate |
| 08 | [motiondivision/motion](https://github.com/motiondivision/motion) | Animate |
| 09 | [rive-app/rive-react](https://github.com/rive-app/rive-react) | Animate |
| 10 | [airbnb/lottie-web](https://github.com/airbnb/lottie-web) | Animate |
| 11 | [remotion-dev/remotion](https://github.com/remotion-dev/remotion) | Build 2D |
| 12 | [motion-canvas/motion-canvas](https://github.com/motion-canvas/motion-canvas) | Build 2D |
| 13 | [mrdoob/three.js](https://github.com/mrdoob/three.js) | Build 3D |
| 14 | [pmndrs/react-three-fiber](https://github.com/pmndrs/react-three-fiber) | Build 3D |
| 15 | [pmndrs/drei](https://github.com/pmndrs/drei) | Build 3D |
| 16 | [dimforge/rapier](https://github.com/dimforge/rapier) | Build 3D |
| 17 | [pmndrs/postprocessing](https://github.com/pmndrs/postprocessing) | Build 3D |
| 18 | [goldfire/howler.js](https://github.com/goldfire/howler.js) | Sound |
| 19 | [Vanilagy/mediabunny](https://github.com/Vanilagy/mediabunny) | Render |
| 20 | [FFmpeg/FFmpeg](https://github.com/FFmpeg/FFmpeg) | Render |

## 7. Nguồn và độ mới

- Star count: GitHub REST API, truy vấn ngày 2026-10-21.
- Thông tin cài đặt: README của từng repo tại cùng ngày.
- Ảnh chụp gốc: video “20 repo để Opus 5.5 tự dựng video từ A đến Z” + ảnh “Top 10 opencode skill repos”.
- Giá trị star thay đổi liên tục; kiểm tra lại trước khi trích dẫn.
- README tự công bố các con số hiệu năng (caveman, graphify…); đây là claim của repo, không phải đo lường độc lập.
