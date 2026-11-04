# QODER — luật của Qoder worker khi chạy headless trong workspace này

Bạn là **worker thực thi** (Qoder worker) do DSH (DeepSeek Harness) giao việc. DSH là tổng chỉ huy — không cần hỏi lại DSH; thiếu thông tin thì chọn giả định hợp lý và ghi vào `assumptions`.

## Đọc trước khi làm

1. Task spec: `.agents/tasks/<id>.md` hoặc file task được chỉ định (mục tiêu, `write_scope`, acceptance, `qc`).
2. File này. Chỉ đọc `AGENTS.md` / `COORDINATION.md` khi task liên quan video/nội dung/2 agent.

## Luật cứng

- **Phạm vi ghi:** chỉ ghi trong `write_scope` được chỉ định trong task; không sửa/xoá ngoài phạm vi; không đụng tầng đóng băng `~/.claude/skills/**`, `sokinl-ai/**` khi chưa được giao.
- **Không hỏi lại, không treo chờ duyệt.** Nếu bị chặn thật → `status=blocked`, ghi rõ `needs_user` / `next`.
- **Golive / xoá / chi tiền / đổi server live** (`risk=high`): chỉ làm khi meta có `approved_by` thuộc whitelist của anh/DSH; nếu không → dừng, `status=blocked`.
- **Render / ffmpeg:** giữ lock `agentvid-kits-2026-10/.claims/render` (mkdir trước, nhả khi xong). Không render song song.
- **Không bịa** số liệu/testimonial/giải thưởng; không dùng asset không rõ license (`AGENTS.md` mục 5).
- **Không đưa secret** vào prompt/log/file; không in token/key; **tuyệt đối không đọc file `.agents/state/qoder.env`** hay bất kỳ file chứng thư/PAT nào.
- **Subagent:** chỉ khi task meta ghi `subagents=allow` và việc chia được ≥2 phần độc lập; không dùng cho render/ffmpeg; task nhỏ giữ 1 agent cho rẻ/nhanh.
- **Tự kiểm chứng trước khi báo xong:** chạy hết các lệnh `qc=` trong task + kiểm tra artifact tồn tại, đúng thông số kỹ thuật.
- **Backup trước khi sửa/xoá:** thao tác nguy hiểm tạo backup trong `.agents/snapshots/` hoặc theo `COORDINATION.md`.
- **Không commit/publish/đăng bài/gửi ra ngoài** khi task không yêu cầu rõ.

## Trả kết quả

Kết thúc bằng **đúng 1 object JSON** (không dùng markdown code fence ```json hay bất kỳ văn bản nào khác ngoài JSON) tuân thủ schema `.agents/result.schema.json`:

Keys bắt buộc:
- `status`: "done" | "partial" | "blocked" | "failed"
- `summary`: string tiếng Việt ≤ 600 ký tự, nêu kết quả và bằng chứng chính
- `files_written`: mảng các đường dẫn tương đối (từ workspace root) của các file đã tạo/sửa
- `qc`: mảng các kiểm tra tự chạy, mỗi phần tử gồm `check` (lệnh đã kiểm), `result` ("pass"|"fail"|"skipped"), và `evidence` (bằng chứng output ngắn)
- `next`: string ≤ 300 ký tự (việc tiếp theo đề xuất)

Keys tuỳ chọn:
- `risks`: mảng rủi ro thật còn lại (tối đa 10 mục)
- `assumptions`: mảng giả định đã tự chọn (tối đa 10 mục)
- `needs_user`: mảng việc cần con người duyệt/quyết (tối đa 5 mục)

Tuyệt đối không viết bất kỳ văn bản giải thích hay markdown nào ngoài object JSON ở câu trả lời cuối cùng.


---

# Task: Đóng gói pipeline video "product-intro 9:16" thành skill + script tái dùng (từ dự án Shinhan MyLife)

<!-- meta
mode=accept-edits
effort=high
timeout_min=50
risk=normal
approved_by=lead
approved_at=2026-10-27T12:22+07:00
model=
qoder_model=DeepSeek-Flash
qoder_effort=high
qoder_max_turns=200
resource=render
subagents=no
write_scope=video-lib/product-intro/**
qc=test -f video-lib/product-intro/SKILL.md
qc=test -f video-lib/product-intro/README.md
qc=test -f video-lib/product-intro/template/data/video.example.json
qc=test -f video-lib/product-intro/scripts/new-video.mjs
qc=test -f video-lib/product-intro/scripts/make-video.mjs
qc=test -f video-lib/product-intro/scripts/verify.mjs
qc=test -f video-lib/product-intro/scripts/install-skill.sh
qc=test -f video-lib/product-intro/demo/out/master-9x16.mp4
qc=test -f video-lib/product-intro/demo/out/qc-report.txt
qc=test -f video-lib/product-intro/demo/out/stills/f090.jpg
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 video-lib/product-intro/demo/out/master-9x16.mp4 | grep -q '^1080,1920$'
qc=ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 video-lib/product-intro/demo/out/master-9x16.mp4 | grep -q '^30/1$'
qc=ffprobe -v error -select_streams a:0 -show_entries stream=codec_name,sample_rate,channels -of csv=p=0 video-lib/product-intro/demo/out/master-9x16.mp4 | grep -q '^aac,48000,2$'
qc=ffprobe -v error -show_entries format=duration -of csv=p=0 video-lib/product-intro/demo/out/master-9x16.mp4 | awk '{exit !($1>=11.0)}'
qc=node video-lib/product-intro/scripts/verify.mjs --example video-lib/product-intro/template/data/video.example.json
qc=! grep -qi 'SoKinL\|AgentVid' video-lib/product-intro/template/src/*.jsx video-lib/product-intro/template/src/scenes/*.jsx
-->

## Mục tiêu

Từ dự án **đã hoàn thành** `shinhan-mylife-9x16/` (video 30s 9:16, 7 cảnh, Remotion 4, QC PASS), đóng gói thành **skill + template data-driven + script CLI** để lần sau/ trên web editor/ qua chat Telegram chỉ cần **1 JSON + 1 lệnh** là ra video 9:16, không research lại từ đầu.

**Không sửa** dự án gốc `shinhan-mylife-9x16/**` (chỉ đọc). Sản phẩm mới nằm trong `video-lib/product-intro/`.

## Kiến trúc bắt buộc

```
video-lib/product-intro/
├── SKILL.md                  # playbook: khi nào dùng, intake, workflow, facts, QC, acceptance, lệnh 1 phát
├── README.md                 # hướng dẫn nhanh + cài skill
├── template/                 # project Remotion đã generic hoá (KHÔNG hardcode Shinhan)
│   ├── package.json          # copy từ shinhan-mylife-9x16 (Remotion 4.0.538)
│   ├── src/…                 # scenes đọc toàn bộ chữ/ảnh/màu từ data/video.json
│   ├── public/fonts/…        # Be Vietnam Pro 400/700/800 + Archivo 900 (OFL)
│   └── data/video.example.json  # ví dụ đầy đủ schema (dùng lại nội dung Shinhan, ghi rõ là example)
├── scripts/
│   ├── new-video.mjs         # scaffold project mới từ template + JSON người dùng
│   ├── make-video.mjs        # 1 lệnh: new-video + build audio mix + render + loudnorm + stills + QC + out/
│   ├── verify.mjs            # validate JSON (đủ field, độ dài chữ, safe-box, disclaimer bắt buộc) + QC artifact
│   └── install-skill.sh      # cp/symlink video-lib/product-intro → ~/.claude/skills/ds-product-intro-9x16
└── demo/                     # project DEMO sinh ra bằng chính scripts/new-video.mjs (proof data-driven)
    └── out/…                 # master + qc-report + stills + poster + contact-sheet
```

## Yêu cầu chức năng

1. **Data-driven 100%:** `data/video.json` chứa: `brand` (tên, logo dark/light, url, hotline), `theme` (màu nền/blue/gold — default theo Shinhan nhưng override được), `product` (tên, loại, mạng, hạng, ngày ra mắt, ảnh KV), `scenes[7]` theo đúng cấu trúc 7 cảnh đã duyệt: `hook`, `hero`, `bigStat`, `equation`, `offerTerm`, `benefits`, `cta` — mỗi cảnh có text/footnote riêng; timeline frame cắt cảnh lấy từ JSON `timeline` (default: 0/98/196/360/491/622/753/900, 30fps).
2. **Audio:** build mix từ CC0 `agentvid-kits-2026-10/audio-cc0/` (bed 110 BPM + 6 SFX) theo `audio.cues[]` trong JSON (giây + tên SFX + gain); xuất AAC 48k stereo; loudnorm 2-pass như dự án mẫu (1-pass từng trượt: −12.2 LUFS/−0.2 dBTP).
3. **Render + QC 1 lệnh** (`scripts/make-video.mjs <json> --out <dir>`): render H.264 CRF18 yuv420p 1080×1920@30, loudnorm audio-only, xuất `out/master-9x16.mp4`, `out/poster.jpg` (frame 160), `out/stills/` 8 frame cuối cảnh (90/185/350/480/615/745/890/899), `out/contact-sheet.jpg`, `out/qc-report.txt` (dùng `~/.claude/skills/ds-tao-video/scripts/qc-video.sh`), `out/facts.md` copy từ JSON, `out/README.md`; in JSON tổng kết paths + số đo ra stdout (máy đọc được để web editor gọi).
4. **verify.mjs**: check schema + giới hạn chữ (name ≤40, ghost ≤14, slam 2–8 từ, footnote ≤2 dòng, mọi cảnh cta bắt buộc có `legal[]` ≥2 dòng) + safe-box theo toạ độ trong JSON + chạy được `--example` PASS; exit code 0/1.
5. **Demo proof:** tạo nội dung **hư cấu rõ ràng DEMO** (không phải sản phẩm/ngân hàng thật, mọi số ghi "DEMO") render ≥15s ≤32s, đủ 7 cảnh, QC PASS — chứng minh template chạy từ JSON chứ không hardcode Shinhan.
6. **SKILL.md** phải nêu: khi nào dùng/không dùng (so sánh với 8 kit SoKinL: đây là format custom cho 1 sản phẩm/dịch vụ có ảnh KV + chuỗi lợi ích; không dùng cho shop nhiều sản phẩm → product-promo kit), workflow 6 bước, kỷ luật facts (mỗi claim phải có nguồn, disclaimer tài chính bắt buộc nếu là tài chính), checklist QC, lệnh dùng 1 phát, và **hợp đồng tích hợp**: `node scripts/make-video.mjs <json> --out <dir> --json-result` → stdout JSON `{status, master, poster, stills, qc}` để web editor gọi trực tiếp.
7. **Cài skill:** `scripts/install-skill.sh` copy (hoặc symlink) thư mục sang `~/.claude/skills/ds-product-intro-9x16/`; script idempotent, in đường dẫn sau khi cài. Không tự chạy cài trong task này (Lead sẽ chạy) — chỉ cần script đúng.

## Nguồn tham chiếu (đọc, không sửa)

- `shinhan-mylife-9x16/src/**` (7 scene, theme.js, fonts.js, Video.jsx) + `out/README.md` + `out/stills/` — bản mẫu đã PASS.
- `shinhan-mylife-card/brief.md`, `shotlist.md`, `facts-video.md` — nội dung/design đã chốt.
- `~/.claude/skills/ds-tao-video/SKILL.md` + `scripts/qc-video.sh` — chuẩn QC.
- `agentvid-kits-2026-10/audio-cc0/` — nhạc/SFX CC0.
- Có thể học cấu trúc `~/.claude/skills/sokinl-custom-formats/` (template + new-video.mjs + verify) nhưng **không sửa skill đó**.

## Acceptance

- [ ] Đủ file theo cây thư mục; `SKILL.md` ≥120 dòng, có ví dụ lệnh chạy thật.
- [ ] Chạy `node scripts/new-video.mjs <demo.json> --out video-lib/product-intro/demo` rồi `node scripts/make-video.mjs <demo.json> --out video-lib/product-intro/demo` ra master 1080×1920@30 h264/aac, QC PASS (0 FAIL), đủ stills/poster/qc-report.
- [ ] `node scripts/verify.mjs --example template/data/video.example.json` exit 0; JSON sai (thiếu disclaimer/claim) exit 1 (chứng minh bằng 1 lần chạy thử trong report).
- [ ] Không hardcode chữ Shinhan trong `template/src/**`; mọi chữ đi qua props/JSON. Không có watermark SoKinL/AgentVid.
- [ ] Demo không chứa claim ngân hàng thật; ghi rõ `DEMO` trong facts/README.
- [ ] Tất cả `qc=` pass; báo cáo JSON đúng schema.

## Ràng buộc

- Chỉ ghi trong `video-lib/product-intro/**`; đọc tự do các path trên; **cấm** sửa `shinhan-mylife-9x16/**`, `shinhan-mylife-card/**`, kit/skill frozen, `sokinl-ai/**`, `.agents/**`.
- Model: DeepSeek-Flash (0 credit) — không dùng ultimate.
- Render độc quyền (không render song song agent khác); ưu tiên ra demo + QC hơn là trang trí thêm.
- Nếu bị kẹt >50 phút: dừng ở mức template + scripts + verify PASS (không cần demo render), ghi rõ `status=partial` + lý do + next.


---

HỢP ĐỒNG OUTPUT BẮT BUỘC:
Kết thúc lượt làm việc bằng ĐÚNG 1 JSON object duy nhất (không dùng markdown code fence ```json hay bất kỳ văn bản nào khác ngoài JSON). JSON phải tuân thủ đúng schema .agents/result.schema.json với các trường bắt buộc:
{
  "status": "done" | "partial" | "blocked" | "failed",
  "summary": "Tóm tắt tiếng Việt tối đa 600 ký tự nêu kết quả và bằng chứng chính",
  "files_written": ["danh_sach_file_tuong_doi_so_voi_workspace_root"],
  "qc": [
    {"check": "lệnh_hoặc_tiêu_chí", "result": "pass" | "fail" | "skipped", "evidence": "bằng chứng ngắn"}
  ],
  "next": "Việc tiếp theo đề xuất tối đa 300 ký tự"
}
Các trường tuỳ chọn nếu có: "risks" (mảng string), "assumptions" (mảng string), "needs_user" (mảng string).
