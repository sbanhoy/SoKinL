# Task: Phát hành release 2026-10-23 — 5 video test kit + 1 demo kit #6

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=25
risk=normal
approved_by=lead
approved_at=2026-10-23T15:12+07:00
resource=normal
depends_on=kit6-render-v2
subagents=no
write_scope=releases/**
qc=test -f releases/2026-10-23/MANIFEST.json
qc=test -f releases/2026-10-23/README.md
qc=test -f releases/2026-10-23/PUBLISH-CHECKLIST.md
qc=test -f releases/2026-10-23/SHA256SUMS.txt
qc=python3 tools/verify-release-2026-10-23.py
-->

## Mục tiêu
Đóng gói **bản phát hành chính thức 6 master** (5 video test 5 kit + 1 demo kit #6) vào
`releases/2026-10-23/`: copy **NGUYÊN BYTE** từ `out/` các project (KHÔNG render lại,
KHÔNG re-encode), kèm MANIFEST + SHA256SUMS + README + PUBLISH-CHECKLIST để anh Long đăng
hoặc lưu trữ. Đây là bản "phát hành" đã được duyệt (gate A/B/C đều pass).

## Input (CHỈ ĐỌC — không sửa)
| order | kit | project nguồn | id đích | title |
|---|---|---|---|---|
| 1 | farm-market | `test5-farm-market-9x16` | `01-farm-market-chanh-mat-ong` | Chanh vàng ngâm mật ong rừng & gừng sẻ |
| 2 | tech-brief | `test5-tech-brief-9x16` | `02-tech-brief-wifi7` | Wi-Fi 7 nhanh hơn Wi-Fi 6 nhờ đâu? |
| 3 | comic-hype | `test5-comic-hype-9x16` | `03-comic-hype-5-kit-len-studio` | 5 kit SoKinL AI lên studio — 1 video = 1 kit |
| 4 | option-compare | `test5-option-compare-9x16` | `04-option-compare-editors` | CapCut, Premiere, After Effects hay AI agent? |
| 5 | explainer | `test5-explainer-9x16` | `05-explainer-ai-inbox` | AI trả lời inbox (music-only) |
| 6 | product-promo | `test6-product-promo-9x16` | `06-product-promo-nha-vuon` | Nhà vườn: Nông sản & Thảo mộc (music-only) |

Mỗi project nguồn có: `out/master-9x16.mp4`, `out/poster.jpg`, `out/qc-report.txt`,
`review/gates.json`; **social** `out/master-9x16-social.mp4` (5 project, TRỪ explainer);
**captions** `out/captions.srt` (4 project: farm, tech, comic, option — TRỪ explainer & product-promo).

## Cấu trúc đích
```
releases/2026-10-23/
├── README.md              # release notes + cách đăng + caveat + license pointers
├── PUBLISH-CHECKLIST.md   # checklist trước khi bấm đăng từng video
├── MANIFEST.json          # schema bên dưới
├── SHA256SUMS.txt         # sha256 mọi file trong release (trừ chính nó)
├── master/<id>.mp4        # 6 file, byte-identical với nguồn
├── social/<id>.mp4        # 5 file
├── poster/<id>.jpg        # 6 file
├── captions/<id>.srt      # 4 file
└── qc/<id>.txt            # 6 file (copy nguyên qc-report.txt)
```

## Luật bất biến
- Chỉ ghi trong `releases/**`. KHÔNG sửa project nguồn, kit, `sokinl-ai/**`, `.agents/**`,
  `tools/**`, `AGENTS.md`, `COORDINATION.md`; không cài package; không gọi mạng.
- Copy bằng `cp -p` (giữ byte) — không dùng ffmpeg để "convert/tối ưu"; không zip/nén.
- Số liệu trong MANIFEST/README phải đo thật bằng `ffprobe` (đọc-only) hoặc trích từ
  `out/qc-report.txt` / `review/gates.json` — **không bịa**.
- Thiếu file nguồn → dừng, ghi lỗi vào RESULT (không tự tạo file giả).

## MANIFEST.json — schema bắt buộc (đúng tên key; QC script đọc các key này)
```json
{
  "release": "2026-10-23",
  "generated_at": "<ISO8601>",
  "brand": "SoKinL AI",
  "workspace": "<absolute path workspace>",
  "counts": {"videos": 6, "with_social": 5, "with_captions": 4},
  "videos": [
    {"id": "01-farm-market-chanh-mat-ong", "order": 1, "kit": "farm-market",
     "title": "Chanh vàng ngâm mật ong rừng & gừng sẻ",
     "source_project": "test5-farm-market-9x16",
     "master": "master/01-farm-market-chanh-mat-ong.mp4",
     "social": "social/01-farm-market-chanh-mat-ong.mp4",
     "poster": "poster/01-farm-market-chanh-mat-ong.jpg",
     "captions": "captions/01-farm-market-chanh-mat-ong.srt",
     "qc_report": "qc/01-farm-market-chanh-mat-ong.txt",
     "files": [{"path": "<path trong release>", "sha256": "<hex>", "bytes": 0, "source": "<path nguồn tương đối>"}],
     "probe": {"duration_s": 0.0, "width": 1080, "height": 1920, "fps": "30/1",
               "video_codec": "h264", "audio_codec": "aac", "sample_rate": 48000, "channels": 2, "bytes": 0},
     "loudness": {"integrated_lufs": -14.1, "true_peak_dbtp": -1.5},
     "gates": {"A": "pass", "B": "pass", "C": "pass", "evidence": "test5-farm-market-9x16/review/gates.json"},
     "has_social": true, "has_caption": true, "music_only": false,
     "caveats": []}
  ]
}
```
Quy ước: `social`/`captions` = `null` nếu không có (explainer: cả hai null; product-promo: captions null).
`music_only` = true cho explainer + product-promo. `caveats` của kit #6 bắt buộc có 2 mục:
"template kit #6 hiện không có slot watermark SoKinL AI trên frame"; "card-1 chữ phụ accent-on-accent
kém tương phản (đã chấp nhận)". Explainer caveat: "loudnorm −16.6 LUFS waiver (music-only, đã chấp thuận)".

## Việc phải làm
1. Tạo cấu trúc + copy đúng bảng file ở trên (6 master / 5 social / 6 poster / 4 srt / 6 qc).
2. `ffprobe -v error -print_format json -show_streams -show_format` từng master để điền `probe`;
   đọc `Integrated`/`True peak` trong `qc-report.txt` điền `loudness`; `shasum -a 256` điền sha.
3. `MANIFEST.json` đúng schema; `SHA256SUMS.txt` phủ **mọi** file trong release dir (trừ chính nó),
   path tương đối so với `releases/2026-10-23/`, dạng `<sha>  <path>`.
4. `README.md` (tiếng Việt): bảng 6 video (id, kit, title, thời lượng, có social/caption);
   cách đăng (dùng `social/` để upload; `poster/` làm cover; upload `captions/` nếu có; explainer
   + kit6 music-only không SRT); caveat kit6 (watermark slot + contrast — bản polish đang chạy,
   nếu có bản mới sẽ phát hành v1.1); license/credit trỏ về `<project>/out/README.md` + `CREDITS`;
   lệnh verify `(cd releases/2026-10-23 && shasum -a 256 -c SHA256SUMS.txt)`; ghi rõ **chưa tự đăng
   lên nền tảng nào** (cần tài khoản/API của anh Long).
5. `PUBLISH-CHECKLIST.md`: checklist ngắn mỗi video (mở đúng file social; xem hook 3s/giữa/outro;
   caption khớp lời; poster 1080×1920; credit nguồn nếu license bắt buộc; hashtag lấy từ README project).
6. Tự chạy `python3 tools/verify-release-2026-10-23.py` trước khi báo xong (script chỉ đọc, do Lead viết);
   nếu có FAIL thì tự sửa trong `releases/**` rồi chạy lại tới khi 0 FAIL.

## Acceptance (đo được)
- [ ] `python3 tools/verify-release-2026-10-23.py` exit 0, 0 dòng FAIL.
- [ ] 6 master byte-identical với `<project>/out/master-9x16.mp4` (sha khớp).
- [ ] `MANIFEST.json` hợp lệ, 6 video, đủ key schema; `SHA256SUMS.txt` verify OK toàn bộ.
- [ ] Không file ngoài `releases/**` bị sửa.

## Báo cáo
JSON đúng `.agents/result.schema.json`: files đã ghi (đủ), kết quả verify script (số pass/fail +
2 dòng cuối), bảng 6 video (duration, sha ngắn), caveat/rủi ro, next (đề xuất cách đăng).
