# Template — SoKinL custom format (style 03B, 9:16, Remotion 4)

Template **data-driven** cho 2 format đã duyệt: **Face-off** và **Myth vs Fact**.
**1 project = 1 video.** Toàn bộ chữ/nội dung nằm trong `data/video.json`; thời lượng/timing nằm trong
`data/timeline.json` (do script sinh ra, không sửa tay).

> **Không đổi style khi làm video mới.** Palette giấy–teal–mint–amber, Archivo 900, BeVietnamPro,
> JetBrains Mono, caption Tahoma, header ẩn sau hook, ticker static, criteria segmented bars,
> myth strike + BUSTED — tất cả là style 03B đã duyệt. Chỉ thay **text / số / level / id** bằng dữ liệu.

## Cấu trúc

```
<project>/
├── data/
│   ├── video.json            # NỘI DUNG — nguồn sự thật duy nhất (subagent sửa file này)
│   ├── video.example.*.json  # 2 mẫu tham chiếu (5G/6G) — copy ra video.json để test
│   ├── vo-timing.json        # sinh bởi make-voice.mjs (giây/line, đo bằng ffprobe)
│   └── timeline.json         # sinh bởi build-timeline.mjs (frames 30fps)
├── public/
│   ├── audio/bed-face.m4a · bed-myth.m4a   # nhạc bed theo format (đã có sẵn)
│   ├── audio/vo/<lineId>.wav               # voice, sinh bởi make-voice.mjs
│   ├── brand/logo-light.png · logo-dark.png
│   └── fonts/ (Archivo, Be Vietnam Pro, JetBrains Mono, Tahoma)
├── src/
│   ├── index.jsx / Root.jsx  # Root chọn composition FaceOff | MythFact theo video.json.format
│   ├── data.js               # đọc video.json + timeline.json
│   ├── ui.jsx                # style 03B primitives (KHÔNG sửa khi làm video)
│   ├── fonts.js
│   ├── FaceOff.jsx           # composition FaceOff (format faceoff)
│   └── MythFact.jsx          # composition MythFact (format mythfact)
└── out/                      # master-raw.mp4, master-9x16.mp4, poster.jpg, captions.srt, qc/
```

## Quy trình (subagent builder)

```bash
SKILL=~/.claude/skills/sokinl-custom-formats

# 0) Scaffold từ template + data đã viết
node "$SKILL/scripts/new-video.mjs" \
  --format faceoff --target "<workspace>/<project-slug>" --data "<path>/video.json"

cd "<workspace>/<project-slug>"
npm install                       # 1 lần / project (template không auto-install)

# 1) Sửa data/video.json (theo schema dưới) + data/facts.md (nguồn) — KHÔNG sửa src/
# 2) Voice + timing
node "$SKILL/scripts/make-voice.mjs" .          # gọi VieNeu, ghi public/audio/vo/*.wav + data/vo-timing.json
                                                # (--measure-only: chỉ đo lại wav có sẵn, không gọi TTS)
# 3) Timeline + kiểm tra
node "$SKILL/scripts/build-timeline.mjs" .      # ghi data/timeline.json
node "$SKILL/scripts/verify.mjs" .              # exit 0 = PASS (schema, ids, timing, duration, placeholder)
                                                # --strict: bắt buộc có timeline + voice (dùng trước render)
# 4) Render + hậu kỳ + QC
bash "$SKILL/scripts/finish.sh" .               # build-timeline → render → loudnorm −14 → SRT → poster → QC
```

`finish.sh` **tự giữ render lock** `agentvid-kits-2026-10/.claims/render` khi tìm thấy thư mục
`.claims` cạnh project (project trong workspace); xong tự trả lock. Chạy ngoài workspace thì không cần lock.
Nếu lock đang bận, script chờ tối đa `RENDER_LOCK_WAIT_SECONDS` (mặc định 1800s) rồi báo lỗi — **không tự xoá
lock của người khác**. Nếu bạn đã tự giữ lock theo `COORDINATION.md` thì chạy `RENDER_LOCK_HELD=1 bash finish.sh .`
để script không chờ/claim lại.

`finish.sh` nhận thư mục project (mặc định `$PWD`); có thể chạy `SKIP_RENDER=1 bash finish.sh .`
để bỏ bước render (dùng `out/master-raw.mp4` có sẵn — tiện retry hậu kỳ).

Chỉ render full video khi đã giữ `agentvid-kits-2026-10/.claims/render`; xong trả lock.
QC mục tiêu: **10/10 PASS** (`out/qc/qc-report.txt`).

## Schema `data/video.json` (tóm tắt)

```jsonc
{
  "format": "faceoff" | "mythfact",          // bắt buộc; quyết định composition
  "slug": "faceoff-5g-vs-6g",                // bắt buộc, kebab-case
  "meta": { "title": "...", "sub": "...", "hookQuestion": "..." },  // title/sub hiện trên header hook
  "brand": { "name": "SoKinL AI", "url": "https://editor.kimminso.com" },
  "ticker": ["TRẠNG THÁI", "·", "TỐC ĐỘ", "·", "NGUỒN: ITU · 3GPP"],  // tự chèn "·" giữa các mục
  "sources": [{ "label": "ITU-R M.2410", "url": "https://..." }],     // >=1, có URL thật
  "voice": { "engine": "vieneu", "voice": "Hải Đăng" },
  "highlights": ["5G", "6G", "IMT-2030"],     // keyword tô amber trong caption (optional)
  "scenes": [{ "id": "hook", "pad": 0.57 }],
  "lines": [{ "id": "face-hook", "text": "...", "scene": "hook", "offset": 0.33 }],
  "content": { "faceoff": { ... } }  // hoặc { "mythfact": { ... } }
}
```

### scenes
- Thứ tự trong mảng = thứ tự video chạy.
- `pad` = số **giây sau khi dòng voice cuối của scene kết thúc** (style timing; xem số mẫu trong file example).
- Scene id **cố định theo format** — không đổi:
  - `faceoff`: `hook, five, six, criteria, insight, cta`
  - `mythfact`: `myth1, fact1, myth2, fact2, cta`
- Scene duration = `max(offset + frames của các line trong scene) + pad`, tối thiểu **2s**.

### lines
- Line id **cố định theo format** (đúng thứ tự trong mảng):
  - `faceoff`: `face-hook, face-5g, face-6g, face-crit-intro, face-crit-1, face-crit-2, face-crit-3, face-insight, face-cta`
  - `mythfact`: `myth-1, myth-fact-1, myth-2, myth-fact-2, myth-cta`
- `text` = câu voice (caption UI + SRT tự cắt từ đây, ≤7 từ/cụm).
- `offset` = giây từ đầu scene tới lúc bắt đầu voice (nên khai báo cho line đầu của scene; mặc định 0).
- Line **không có `offset`** sẽ tự nối sau line trước trong cùng scene + gap 14 frame (`0.47s`, style 03B).
  Đây là cách criteria scene xếp `face-crit-1..3` — **đừng hardcode offset** cho 3 line này, nếu không
  video mới sẽ lệch khi voice dài/ngắn khác.

### content.faceoff
```jsonc
"faceoff": {
  "hook": {
    "caption": "KHÁC NHAU Ở ĐÂU?",              // kicker Mono nhỏ
    "questionLines": ["CHỌN CÁI", "NÀO?"],     // dòng cuối tự tô teal
    "plates": [{ "name": "5G", "tag": "A · HÔM NAY", "color": "mint" },
               { "name": "6G", "tag": "B · THẾ HỆ KẾ", "color": "amber" }]
  },
  "definitions": [
    { "side": "a", "name": "5G", "color": "mint", "label": "A · HÔM NAY",
      "body": "...", "chips": ["ĐANG DÙNG"], "source": "ITU-R IMT-2020", "lineId": "face-5g" },
    { "side": "b", "name": "6G", "color": "amber", "label": "B · THẾ HỆ KẾ",
      "body": "...", "chips": ["IMT-2030"], "source": "ITU-R M.2160", "lineId": "face-6g" }
  ],
  "criteria": {
    "title": "SO 3 TIÊU CHÍ", "titleAccent": "3 TIÊU CHÍ",   // optional: phần tô teal trong title
    "source": "NGUỒN: ITU-R M.2410 · M.2160 · 3GPP REL-21",
    "rows": [
      { "label": "01 · TRẠNG THÁI", "note": "HIỆN TẠI",
        "a": { "value": "ĐANG DÙNG", "level": 10 },
        "b": { "value": "ĐANG CHUẨN HOÁ", "level": 4 } },
      // row thứ 2 (level 0) có thể "dashed": true cho cột B "chưa chốt"
      // row thứ 3...
    ],
    "footnote": "*20 Gbps là yêu cầu IMT-2020, không phải tốc độ thực tế."
  },
  "insight": {
    "lines": ["6G CHƯA PHẢI ĐỂ CHỌN.", "LÀ ĐỂ CHUẨN BỊ."],  // dòng cuối tô teal
    "timeline": [{ "t": "12/2026", "l": "ITU chốt yêu cầu kỹ thuật" },
                 { "t": "12/2028", "l": "3GPP freeze chuẩn 6G" },
                 { "t": "2029", "l": "ITU nhận hồ sơ công nghệ" }],
    "source": "..."   // metadata; layout hiện tại KHÔNG render (giữ cho tương thích)
  },
  "cta": { "lines": ["LƯU LẠI", "KHI CẦN QUYẾT ĐỊNH."],
           "source": "Nguồn: ITU-R M.2410 · M.2160 · 3GPP Rel-21\nĐọc ngày 23/10/2026" }
}
```
Quy ước layout cố định: `definitions[0]` (side `a`) → scene `five`; `definitions[1]` (side `b`) → scene `six`;
`criteria.rows[i]` animate theo line `face-crit-(i+1)`. `level` = 0–10 (số ô segmented bar đầy).
`\n` trong `source` = xuống dòng trên hình.

### content.mythfact
```jsonc
"mythfact": {
  "pairs": [
    { "n": 1, "myth": "6G sẽ thay 5G ngay khi ra mắt.",
      "fact": "3GPP dự kiến chốt chuẩn kỹ thuật 6G vào tháng 12 năm 2028.",
      "factType": "date", "date": "12/2028", "dateLabel": "STAGE-3 FREEZE\nTHEO 3GPP REL-21",
      "sourceLine": "NGUỒN: ITU · 3GPP (đọc 23/10/2026)",
      "mythLineId": "myth-1", "factLineId": "myth-fact-1" },
    { "n": 2, "myth": "6G chỉ là 5G nhanh hơn.",
      "fact": "...", "factType": "chips", "chips": ["IC", "HRLLC", "MC", "UC", "AIAC", "ISAC"],
      "sourceLine": "...", "mythLineId": "myth-2", "factLineId": "myth-fact-2" }
  ],
  "cta": { "lines": ["HIỂU ĐÚNG", "TRƯỜNG HỢP..."], "source": "Nguồn: ...\nĐọc ngày ..." }
}
```
`pairs[0]` → scene `myth1`/`fact1`; `pairs[1]` → `myth2`/`fact2`. `factType`: `date` | `chips`.

## Quy tắc nội dung (tóm tắt — chi tiết: `~/.claude/skills/sokinl-custom-formats/references/content-playbook.md`)
- Mỗi video phải có **1 insight**, không được fact dump.
- Claim chính có nguồn chính thức; phân biệt **yêu cầu/tiêu chuẩn** vs **thực tế**; chưa chốt thì ghi "chưa chốt".
- Không bịa số/nguồn/CTA; không đưa text mockup (`BẢN NHÁP`, `STYLE 03`, `SỐ LIỆU SẼ KIỂM`…) lên hình.

## Scripts (do new-video copy data, script gọi từ skill)
| Script | Việc |
|---|---|
| `new-video.mjs` | copy template → project, đặt `data/video.json`, tạo `out/`, kiểm tra format |
| `make-voice.mjs` | `video.json.lines` → VieNeu (voice trong `voice.voice`) → `public/audio/vo/*.wav` + `data/vo-timing.json` |
| `build-timeline.mjs` | `video.json` + `vo-timing.json` → `data/timeline.json` (30fps, scene/line starts) |
| `verify.mjs` | schema/ids/timing/duration/placeholder/sources → exit 1 nếu fail |
| `make-srt.mjs` | timeline + video.json → `out/captions.srt` (cùng chunker với caption trên hình) |
| `finish.sh` | build timeline → render → loudnorm −14 LUFS/TP −1.5 → SRT → poster → `qc-video.sh` → summary |

## Mốc parity (đã test 2026-10-23)
Template được test bằng 2 project dựng từ `video.example.*.json`, render still đối chiếu video gốc:
- `faceoff`: frame 90 / 340 / 700, `mythfact`: frame 60 / 160 / 480 — RMSE 0.0099–0.0125 (ngưỡng 0.05).
- Timeline khớp 100%: faceoff **1253 frames (41.77s)**, mythfact **713 frames (23.77s)**; line starts khớp từng frame.
- `poster.jpg` trùng byte-identical với poster 2 video gốc; SRT khớp (mythfact byte-identical).
- `finish.sh` (bỏ bước render) → QC 10/10 PASS cả 2 format.

## Lỗi thường gặp
- `Cannot find module '../data/timeline.json'` → chưa chạy `build-timeline.mjs`.
- Voice không khớp chữ → phải chạy lại `make-voice.mjs` **rồi** `build-timeline.mjs` sau khi sửa `lines[].text`.
- `verify.mjs` FAIL vì duration ngoài khoảng → faceoff 30–50s, mythfact 18–32s; kiểm tra `pad`/số line.
- Render chậm/lỗi font → `npm install` chưa chạy hoặc thiếu `public/fonts`.
- Đừng sửa `src/ui.jsx`, `src/fonts.js`, `src/data.js` và các layout constant trong `FaceOff.jsx`/`MythFact.jsx`.
