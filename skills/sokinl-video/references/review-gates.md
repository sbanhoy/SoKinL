# Review gates A/B/C — protocol bắt buộc

Mục tiêu: không có video nào ra ngoài mà chưa được **một bên khác** kiểm nội dung, giao diện và bản render trên **đúng file hiện tại**. Builder không tự duyệt.

## Nguyên tắc

1. **Reviewer ≠ author.** Reviewer phải là subagent/model khác hoặc người; stamp ghi `--reviewer <tên>` + `--reviewer-kind subagent|model|human`.
2. Report gate A/B là do script sinh; **reviewer phải tự chạy lại** script (không tin report builder đã đưa) và mở ảnh/frame thật.
3. Warning không được bỏ qua: mọi warning phải được trả trong `--notes` (đã sửa gì / vì sao ổn / nguồn nào đã mở).
4. **Đóng băng input sau stamp B**: script.json, storyboard, timeline-config, index.html, scenes, runtime, assets. Chỉ được thêm `out/`, `review/`, `snapshots/`, README.
5. Stamp gắn hash input; sửa bất kỳ input nào → A/B stale, phải review lại (và C nếu đã render).
6. Gate C chỉ hợp lệ khi render được thực hiện bằng script có ghi receipt:
   - motion: `node scripts/render-and-verify.mjs --social --require-review`
   - explainer: `python3 "<SKILL>/scripts/review-gate.py" render --project "<proj>" --output "<proj>/renders/<slug>.mp4"`
7. Đóng gói: **copy nguyên byte** master đã stamp C → `out/master-9x16.mp4`. Không re-encode/trim.

## Gate A — content

Chạy (sau khi script/storyboard/cues chốt, trước voice):
```bash
# motion
python3 scripts/review-motion-script.py --project .
# explainer
python3 "$SK/scripts/review-script.py" --project "<proj>"
```
- Report: `review/content-review.md` (+ `.json`).
- Reviewer đọc report + `data/facts.md` + mở nguồn license/fact đã cite; đối chiếu từng claim/số/tên; trả lời checklist từng mục; warning → notes.
- Stamp:
```bash
python3 [SK/]scripts/review-gate.py stamp --project . --gate A \
  --reviewer <reviewer> --author <builder> --verdict pass --notes "<đã mở nguồn gì; số khớp; warning xử lý thế nào>" \
  [--reviewer-kind subagent]
```

## Gate B — UI/frames

Chạy (sau timeline + snapshot; trước render):
```bash
# motion
rm -rf snapshots
python3 scripts/review-ui.py --project . --capture
# explainer
python3 "$SK/scripts/review-ui.py" --project "<proj>" --capture
```
- Report: `review/ui-review.md` + `review/ui-contact-sheet.jpg` + `snapshots/`.
- Reviewer mở contact sheet + **frame full-size** (không chỉ thumbnail), kiểm: text trong safe box, không tràn/đè, dấu tiếng Việt, contrast, số khớp lời, màu option đúng index, chip/card hiện đủ, caption không che chữ.
- `review-ui.py` pass stamp bị từ chối nếu lint/check bị skip (`hyperframes: skipped`) hoặc report stale.
- Lưu ý frame 85% có thể chụp lúc chip/card đang reveal (known của option-compare/comic) — xác nhận bằng snapshot độc lập ở 0.93 nếu cần, ghi notes.
- Stamp:
```bash
python3 [SK/]scripts/review-gate.py stamp --project . --gate B \
  --reviewer <reviewer> --author <builder> --verdict pass --notes "<đã mở ảnh gì; safe box; warning known>" --reviewer-kind subagent
```

## Gate C — render

Sau render, reviewer:
```bash
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels,pix_fmt:format=duration,size -of json <mp4>
ffmpeg -hide_banner -nostats -i <mp4> -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary/,$p'
ffmpeg -hide_banner -nostats -i <mp4> -vf "blackdetect=d=0.2:pix_th=0.10" -an -f null - 2>&1 | grep black_
# extract frame: hook ~1s, mỗi scene (từ snapshots/timeline), outro; mở bằng read_image
```
Kiểm:
- Receipt (`review/render-receipt.json`): `artifactSha` == sha256 file MP4 thật; `inputsSha` == hash inputs hiện tại == dataSha stamp B.
- Spec: 1080×1920 · 30/1 fps · duration khớp timeline ±0.2 s · audio AAC 48k stereo · motion: −14 LUFS ±1, TP ≤ −1, black ≤0.2 s; explainer: waiver loudness ghi rõ + TP ≤ −1.
- Frames MP4 khớp bản B đã duyệt (MAD nhỏ, không đổi nội dung/timing); caption motion khớp lời (token sequence/timeline); explainer không caption/voice.
- Stamp:
```bash
python3 [SK/]scripts/review-gate.py stamp --project . --gate C --artifact "<abs mp4>" \
  --reviewer <reviewer> --author <builder> --verdict pass --notes "<đã xem frame nào; probe; receipt khớp>" --reviewer-kind subagent
python3 [SK/]scripts/review-gate.py status --project .     # phải A: pass; B: pass; C: pass
```

## Những thứ PHẢI fail (không châm chước)

- Claim/số/tên không trace được về `data/facts.md` hoặc nguồn đã mở.
- Nói "miễn phí = dùng thương mại tự do", "an toàn 100%", "không bao giờ bị gậy" khi nguồn không xác nhận.
- Brand/logo/quote/nhân vật bên thứ ba không có quyền; copy wording kênh khác.
- Chữ tràn/đè/che số, caption che chữ chính, chữ ngoài safe box, dấu Việt lỗi.
- MP4 không khớp bản B, receipt sai/stale, thiếu file bắt buộc.
- Render khi A/B chưa pass hoặc đã stale.

## Quy trình giao tiếp với builder

1. Builder: "READY A/B: <project> — gate A: X err/Y warn; contact sheet: <path>".
2. Reviewer: review → PASS/FAIL. FAIL ghi defect file/field; builder sửa rồi chạy lại gate A/B report + xin review lại.
3. Reviewer PASS + stamp A/B → Lead báo builder được render.
4. Builder render → "READY C: <mp4> — probe…; receipt sha…".
5. Reviewer probe/frame → stamp C → verify package sha → báo Lead "PACKAGE VERIFIED".

Template prompt reviewer: `templates/reviewer-task.md`.
