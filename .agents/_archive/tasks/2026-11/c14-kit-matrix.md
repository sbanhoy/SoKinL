# Task: Ma trận KỸ THUẬT của 41 kit (chỉ đọc + đo) — dữ liệu để dồn kit theo kỹ thuật dựng

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=30
risk=normal
approved_by=anh Long (lệnh trực tiếp tối 13/11/2026: "dồn kit theo dạng kỹ thuật… đánh giá lại và cho giải pháp tối ưu")
approved_at=2026-11-13T19:50+07:00
resource=light
subagents=no
write_scope=tools/kit-matrix/**
write_scope=.agents/reports/claude-2026-11-13/kit-matrix/**
write_scope=.agents/runs/c14-kit-matrix/**
qc=node --check tools/kit-matrix/build.mjs
qc=node tools/kit-matrix/build.mjs --out .agents/reports/claude-2026-11-13/kit-matrix
qc=node tools/studio-ci/checks/check-kit-matrix.mjs
-->

## Mục tiêu
Anh Long muốn dồn 41 kit theo KỸ THUẬT DỰNG (kit nào thật ra dùng chung một cỗ máy thì là một), không phải gộp thẻ theo việc như bản 13/11. Claude sẽ thiết kế kiến trúc mới; task này chỉ cung cấp SỐ ĐO. Không sửa kit, không sửa studio, không dựng video, không gọi LLM để "đoán" số liệu: mọi con số do script tính.

## Việc phải làm
1. Viết `tools/kit-matrix/build.mjs` (Node thuần, không thêm thư viện, chạy lại được, không ghi gì ngoài `--out`). Nguồn: registry `sokinl-ai/app/kits.mjs` (`KITS`, `skillDir`, `stepsFor`…), thư mục template của từng kit (tự dò theo registry: `~/.claude/skills/<skillName>`, `kits/kit-<id>`, `sokinl-ai/kits/<id>`, `sokinl-ai/kits/_shared`… — đọc mã registry để biết đúng luật dò, đừng đoán), và `.studio/jobs/*.json`.
2. Ra `kit-matrix.json` dạng:
```json
{
  "generatedAt": "...", 
  "kits": [{
    "id": "tech",
    "templateDir": "<đường dẫn tuyệt đối hoặc tương đối workspace; null thì kèm templateMissingReason>",
    "steps": ["voice","align","music","timeline","snapshots","gateA","gateB","render","deliver"],
    "renderer": "hyperframes | puppeteer-custom | ffmpeg-only | remotion | ... (đọc từ lệnh render + mã script render)",
    "libs": ["gsap","three","katex","lottie","d3","maplibre","roughjs", "..."],
    "sceneTypes": ["hook","explain","..."],
    "voice": "tts | vo | footage | music-only",
    "aspect": "9:16",
    "scripts": [{"name":"align-voiceover.mjs","path":"scripts/align-voiceover.mjs","sha256":"<64 hex>","lines":123}],
    "ownLines": 0,
    "sharedLines": 0,
    "dataSchema": {"sceneKeys": ["..."], "topKeys": ["..."]},
    "jobs": {"n": 0, "done": 0, "failed": 0, "medianBuildSec": null},
    "styles": 2
  }],
  "scriptFamilies": [{"name":"align-voiceover.mjs","copies":0,"distinct":0,"variants":[{"sha256":"...","kits":["..."],"lines":0}]}],
  "clusters": [{"id":"K1","technique":"<một câu: cỗ máy dựng chung là gì>","kits":["..."],"evidence":["<số đo cụ thể làm căn cứ>"]}]
}
```
   - `libs`: dò trong `index.html`, `*.js|mjs|css` của template (import/script src/tên hàm đặc trưng). `sceneTypes`: tên scene mà engine của kit nhận (đọc mã, thư mục `scenes/`, hoặc `type` trong dữ liệu mẫu).
   - `scripts`: MỌI file trong `scripts/` của template (tên, đường dẫn tương đối so với `templateDir`, sha256 nội dung, số dòng).
   - `sharedLines` = tổng dòng của các script mà sha256 trùng với ít nhất 1 kit khác; `ownLines` = tổng dòng mã còn lại của kit (script riêng + html/css/js engine riêng, không tính `node_modules`, `assets`, `renders`, `out`, dữ liệu).
   - `jobs`: đếm job `auto-build` trong `.studio/jobs/*.json` có `meta.kit` = id (job cũ không ghi kit thì bỏ qua, ghi tổng số bỏ qua vào `generatedNote`).
   - `scriptFamilies`: gom theo TÊN file script trên cả 41 kit: bao nhiêu bản sao, bao nhiêu biến thể (sha khác nhau), kit nào dùng biến thể nào. Xếp giảm dần theo `copies`.
   - `clusters`: gom kit theo kỹ thuật bằng số đo (cùng renderer + cùng họ script chính + cùng kiểu engine/scene), mỗi kit đúng 1 cụm, 3–14 cụm. Đây là đề xuất của em; `evidence` phải là số đo (vd "12/12 kit chung sha build-timeline.mjs a1b2…", "đều dùng svg stroke-dashoffset + roughjs").
3. Viết `kit-matrix.md` ≤ 170 dòng, tiếng Việt, cho Claude đọc: (a) bảng 41 dòng gọn (id · cụm · renderer · voice · libs chính · dòng riêng/dòng chung · job 14 ngày n/done); (b) bảng họ script: tên · số bản sao · số biến thể; (c) từng cụm: kỹ thuật chung, kit thành viên, phần thật sự KHÁC nhau giữa các kit trong cụm (chỉ dữ liệu/style, hay khác cả engine); (d) 5 phát hiện bất ngờ nhất, có số; (e) giới hạn của lần đo.

## Cấm
- Chỉ ghi trong `write_scope`. Không sửa `sokinl-ai/**`, `kits/**`, `~/.claude/skills/**`, `tools/studio-ci/**`.
- Không dựng/render, không gọi gflow, không gọi LLM ngoài phiên này, không restart gì.
- Không nạp cả thư mục kit vào ngữ cảnh: để script đo, em chỉ đọc mã registry và 2–3 kit mẫu để viết script cho đúng.
- Số nào script không đo được thì ghi `null` + lý do, không bịa.

## Acceptance
- [ ] 3 lệnh `qc=` pass (bộ kiểm `check-kit-matrix.mjs` do Claude viết, tự tính lại sha256 để đối chiếu).
- [ ] RESULT.md ≤ 40 dòng: số cụm, 5 phát hiện có số, giới hạn.
