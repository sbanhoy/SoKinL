# Nguồn & cách đọc lại — D92 Studio artifacts

Cập nhật: 22/10/2026

## 1. Nguồn

| Thư viện | URL | title (tab) | Ghi chú |
|---|---|---|---|
| Affiliate (31 QT) | https://claude.ai/artifact/6LJSk5C6prCaZUVgiQmRvi | D92 Affiliate | Trang chính, đã đọc đầy đủ |
| Kids (5 phim) | https://claude.ai/artifact/3oQrJuC8r8GKoKjGY7awbt | D92 Kids | Liên kết từ nav + QT12 |
| NotebookLM (6 video) | https://claude.ai/artifact/TseqpXwD1izrYDpEcgzdpJ | D92 NotebookLM | Liên kết từ nav |
| Code Video (41 video) | https://claude.ai/artifact/NTFoLoDTXVqZHxVYj2fhfz | D92 Code Video | Liên kết từ nav |

- Trang tự ghi **“Cập nhật 19/10/2026”** (footer), đọc ngày **22/10/2026**.
- Đây là **Claude Artifact** (share link công khai). Header viewer hiện: “Content is user-generated and unverified”, nút Share / Sign in.
- Branding trên trang: **D92 Studio** — sản phẩm của bên AgentVid theo xác nhận của chủ dự án. Tên **AgentVid** chỉ xuất hiện 1 lần trong nội dung: quy trình **C5 “Video giải thích kiểu AgentVid”** (thư viện Code Video).

## 2. Vì sao phải render mới đọc được

Artifact không trả nội dung trong HTML tĩnh. HTML ngoài chỉ có shell + iframe, iframe src do JS dựng:

```
https://<frame-uuid>.frame.claudeusercontent.com/_f/<bundle>/?__frame_v=manifest.<hash>.json
```

Toàn bộ nội dung nằm trong DOM của frame, dưới dạng:

```html
<script type="application/json" id="data">{ ... }</script>
```

- Bản ghi Affiliate: **190.518 ký tự JSON** (đã bỏ qua phần `thumbs` base64 khi lưu vào `data/`).
- Các bản Kids / NotebookLM / Code Video: 104–117 KB.

## 3. Cách đọc lại (Playwright + Chromium có sẵn)

```bash
# 1) cài playwright-core ở thư mục tạm (Chromium cache đã có sẵn trên máy)
mkdir -p /tmp/pwfetch && cd /tmp/pwfetch && npm init -y && npm i playwright-core

# 2) script tối thiểu: lấy JSON data + innerText + screenshot
cat > read.js <<'EOF'
const { chromium } = require('playwright-core');
const fs = require('fs');
const exe = process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1223/chrome-headless-shell-mac-arm64/chrome-headless-shell';
(async () => {
  const b = await chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1440, height: 1000 } })).newPage();
  await p.goto(process.argv[2], { waitUntil: 'load', timeout: 90000 });
  await p.waitForTimeout(12000);
  const f = p.frames().find(x => x.url().includes('frame.claudeusercontent.com'));
  const data = await f.evaluate(() => { const el = document.querySelector('script#data'); return el ? el.textContent : null; });
  fs.writeFileSync('data.json', data || '');
  fs.writeFileSync('text.txt', await f.evaluate(() => document.body.innerText));
  await p.screenshot({ path: 'top.png' });
  await b.close();
})();
EOF
node read.js https://claude.ai/artifact/6LJSk5C6prCaZUVgiQmRvi
```

Nếu `chromium_headless_shell-1223` không còn: chạy `npx playwright install chromium` hoặc trỏ `executablePath` sang Chrome thật:
`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` (thêm `channel: 'chrome'`).

## 4. Tải asset gốc

Asset host của frame (Affiliate):

```
https://2b2f9338-4402-425c-a35e-d52a1a522a3b.frame.claudeusercontent.com/_f/1792458702-2917/
├── p/qt01.jpg … qt31.jpg      # poster từng video
├── v/qt01.mp4 … qt31.mp4      # video thành phẩm
├── n/qtXX/<nodeId>.jpg        # thumbnail node AI (ảnh sinh)
└── i/<hash>.jpg               # ảnh đầu vào
```

Tải bằng curl, **bắt buộc** có header `X-Frame-CP: go` (không có sẽ 404):

```bash
BASE="https://2b2f9338-4402-425c-a35e-d52a1a522a3b.frame.claudeusercontent.com/_f/1792458702-2917"
curl -sS -H "X-Frame-CP: go" -o qt01.mp4 "$BASE/v/qt01.mp4"
curl -sS -H "X-Frame-CP: go" -o qt01.jpg "$BASE/p/qt01.jpg"
```

> Frame UUID / bundle hash là của bản artifact hiện tại; nếu bundle đổi, phải render lại để lấy URL mới.

## 5. Schema JSON (dùng lại cho việc khác)

```jsonc
{
  "page": "aff",                 // khóa thư viện
  "foot": "Cập nhật 19/10/2026",
  "nav": [ { "key","label","color","tint","count","blurb","href","thumbs"[3] } ],
  "hero": {
    "kicker": "Video mẫu AI",
    "title": "Video <em>Affiliate</em> cho shop thời trang",
    "sub": "31 quy trình dựng sẵn. Đổi KOL, đổi sản phẩm, giữ nguyên công thức.",
    "stats": [["31","quy trình"],["11","phút video mẫu"],["1080p","chất lượng gốc"]],
    "posters": [ { "code":"qt07", "p":"p/qt07.jpg" } ]
  },
  "sections": [{
    "id": "qt", "type": "rows", "chips": true,
    "title": "Quy trình <em>QT01 – QT31</em>",
    "desc": "Bấm từng bước để xem ảnh của bước đó.",
    "items": [{
      "code": "qt01", "tag": "QT01",
      "title": "…", "desc": "…",
      "nodes": [ { "id","k","label","col","img" } ],   // k: in|img|vid|ai|txt|ext|aud|out
      "edges": [ ["idFrom","idTo"] ],
      "m": { "v":"v/qt01.mp4", "p":"p/qt01.jpg", "dur":29.6, "w":1080, "h":1920 }
    }]
  }]
}
```

- Thư viện Kids/NotebookLM/Code Video dùng key khác cho item: `{ code, name, desc, nodes, edges, link?, videos[{code,tag,ttl,m}] }` — không có `title/m`.
- `data/workflows.csv` là bản phẳng 47 quy trình × 83 video, tiện đưa vào Excel/Sheets.
- `data/affiliate-qt-summary.json` là bản 31 QT đã gom `inputs`, `ops`, `video`, `poster`.

## 6. Kiểm chứng đã chạy

- `innerText` frame Affiliate: 13.039 ký tự → khớp 100% với bảng 31 QT và 3 thư viện anh em.
- Screenshot 1440px: hero, section QT, card QT01, trạng thái bấm node (video preview) — lưu trong `assets/`.
- `ffprobe` 2 video: H.264 1080×1920 @30fps + AAC 48kHz stereo (số liệu chi tiết trong README).
- Đếm asset: 31 poster + 31 MP4 + 315 ảnh node của Affiliate.
