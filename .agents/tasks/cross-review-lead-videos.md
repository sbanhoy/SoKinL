# Task: Cross-review độc lập 2 video Lead (comic + explainer)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=25
risk=normal
approved_by=lead
approved_at=2026-10-23T14:38+07:00
resource=normal
depends_on=
subagents=no
write_scope=test5-comic-hype-9x16/review/**
write_scope=test5-explainer-9x16/review/**
qc=test -f test5-comic-hype-9x16/review/cross-review.md
qc=test -f test5-comic-hype-9x16/review/cross-review.json
qc=test -f test5-explainer-9x16/review/cross-review.md
qc=test -f test5-explainer-9x16/review/cross-review.json
qc=node -e "const r=require('./test5-comic-hype-9x16/review/cross-review.json');const e=require('./test5-explainer-9x16/review/cross-review.json');const ok=j=>j&&j.reviewer&&j.author==='lead'&&j.projects&&Object.values(j.projects).every(p=>['pass','fail'].includes(p.verdict)&&Array.isArray(p.evidence)&&p.evidence.length>=5&&Array.isArray(p.defects));process.exit(ok(r)&&ok(e)?0:1)"
qc=shasum -a 256 test5-comic-hype-9x16/out/master-9x16.mp4 | grep -q '^8b228b95af2a70c2cd30e3f4493ed6ad29baefebde58b2ebc4a506df19183daf'
qc=shasum -a 256 test5-explainer-9x16/out/master-9x16.mp4 | grep -q '^4b97c99109225ebc2c2bba508f76f6184464fe2b061aa6d18d4a796c7f0101d5'
qc=shasum -a 256 test5-comic-hype-9x16/review/gates.json | grep -q '^0ca81593afd1b7d3e7693cdc09aa25b2e2a4a8933ce9e42adaa14907e31b3e98'
qc=shasum -a 256 test5-explainer-9x16/review/gates.json | grep -q '^dd19954f1bc0726173ae5bc20f142f15a0c4d48c46d2ba82689a9cee104220f6'
-->

## Mục tiêu
Bạn là **gate reviewer độc lập thứ 2** (khác author `lead` và reviewer cũ). Review lại 2 video do Lead dựng: `test5-comic-hype-9x16` và `test5-explainer-9x16`, theo `~/.claude/skills/sokinl-video/references/review-gates.md`. Viết báo cáo cross-review + verdict PASS/FAIL từng video (kèm defect cụ thể). **Không sửa video/input/out/gates; không stamp lại gate.**

## Việc phải làm (read-only với artifact, chỉ ghi file cross-review)
1. **Audio/Video thật (gate C, đo lại — không tin report):** với mỗi `out/master-9x16.mp4`: chạy `ffprobe` (1080×1920, 30/1, duration: comic ~33s, explainer ~79.3s; H.264 yuv420p + AAC 48k stereo); `ffmpeg -af ebur128=peak=true` (comic I −14±1, TP ≤ −1; explainer waiver −16.6/TP −1.4 hợp lệ); `blackdetect d=0.2` (≤0.2s). Comic: kiểm thêm `out/master-9x16-social.mp4` (1080×1920).
2. **Receipt/sha:** `out/master-9x16.mp4` sha256 phải khớp `gates.json → C.artifactSha` và khớp `renders/*.mp4`; `review/render-receipt.json` khớp artifactSha; gates A/B/C đều `pass`, `author=lead`.
3. **Mở ảnh thật:** `read_image` contact sheet + ≥2 frame full-size trong `snapshots/` mỗi project; **tự trích ≥4 frame từ MP4** (hook ~1s, 2 scene giữa, cuối) vào `review/cross-frames/` rồi mở, so với snapshots B (MAD nhỏ, không đổi nội dung). Kiểm: chữ trong safe box không tràn/đè/che số, dấu Việt đúng, hook đọc <3s, watermark SoKinL AI, không còn chữ "AgentVid".
4. **Content (gate A):** comic đối chiếu từng số/câu trên hình với `data/facts.md` + nguồn đã cite trong `review/content-review.md`; hype không hứa kết quả/giá/ranking; không brand/người thật bên thứ ba. Explainer music-only: không voice/caption (đúng thiết kế), chữ trên hình trace `script.json`/`data/facts.md`; số 66h = 3h×22 ngày.
5. Ghi `review/cross-review.json` mỗi project, đúng cấu trúc:
   `{"reviewer":"gemini-3.8-flash-high","reviewerKind":"model","author":"lead","reviewedAt":"<ISO>","projects":{"<project>":{"verdict":"pass|fail","probe":{...},"gates":{...},"receiptShaMatch":true,"framesOpened":[...],"evidence":["≥5 dòng bằng chứng đo/ảnh/sha"],"defects":[]}},"overall":"pass|fail"}`
   + `review/cross-review.md` (≤30 dòng: bảng gate, bằng chứng, defect file:frame, kết luận). FAIL verdict vẫn ghi file và RESULT status `done` — chỉ blocked khi không đọc/chạy được.
6. **Cấm:** sửa `out/**`, `renders/**`, `snapshots/**`, `review/{gates.json,content-review*,ui-review*,render-receipt.json}`; không chạy script ghi report (`review-ui.py --capture`, stamp...); không render/re-encode; không đụng project khác (`sokinl-house/**` đang có worker khác chạy).

## Acceptance (đo được)
- [ ] 4 file cross-review tồn tại; JSON đúng cấu trúc trên; verdict pass/fail có bằng chứng.
- [ ] Toàn bộ `qc=` pass — đặc biệt sha 4 file gốc không đổi (gates/out bất biến).
- [ ] Không ghi ngoài 2 `review/**`.
- [ ] `RESULT.md` ≤ 10 dòng: verdict tổng, 3 số đo chính/video, defect nếu có.

## Báo cáo cần có
Verdict overall + từng video; probe/loudness/black; receipt khớp?; frame đã mở; defect (file:frame/mô tả) nếu fail; xác nhận không sửa artifact ngoài review.
