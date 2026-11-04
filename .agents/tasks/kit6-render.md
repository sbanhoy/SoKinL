# Task: Kit #6 product-promo — render MP4 + đóng gói out/

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=35
risk=normal
approved_by=lead
approved_at=2026-10-23T14:00+07:00
write_scope=test6-product-promo-9x16/**
write_scope=agentvid-kits-2026-10/.claims/render
qc=test -f test6-product-promo-9x16/out/master-9x16.mp4
qc=test -f test6-product-promo-9x16/out/poster.jpg
qc=test -f test6-product-promo-9x16/out/qc-report.txt
qc=test -f test6-product-promo-9x16/out/shotlist.md
qc=test -f test6-product-promo-9x16/out/facts.md
qc=test -f test6-product-promo-9x16/out/README.md
qc=test -f test6-product-promo-9x16/review/READY-C.md
qc=test ! -e test6-product-promo-9x16/out/captions.srt
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 test6-product-promo-9x16/out/master-9x16.mp4 | grep -q '^1080,1920,30/1$'
qc=ffprobe -v error -select_streams a:0 -show_entries stream=codec_name,sample_rate,channels -of csv=p=0 test6-product-promo-9x16/out/master-9x16.mp4 | grep -q '^aac,48000,2$'
qc=python3 -c "import subprocess,json; d=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','json','test6-product-promo-9x16/out/master-9x16.mp4'])); x=float(d['format']['duration']); assert 13 <= x <= 27, x; print(x)"
qc=python3 -c "import glob,hashlib; f=lambda p: hashlib.sha256(open(p,'rb').read()).hexdigest(); m=f('test6-product-promo-9x16/out/master-9x16.mp4'); rs=[p for p in glob.glob('test6-product-promo-9x16/renders/*.mp4') if '-social' not in p]; assert len(rs)==1, rs; assert f(rs[0])==m, 'master không phải bản copy nguyên byte'; print('sha ok')"
qc=python3 -c "import json; d=json.load(open('test6-product-promo-9x16/data/render-report.json')); assert not d.get('failed'), d.get('failed'); print(d['checks']['loudness'], d['checks']['truePeak'])"
-->

## Mục tiêu

Sau khi `kit-reviewer` stamp gate A/B (task-5 pass), render MP4 demo kit #6 bằng guard `--require-review`, verify số đo, đóng gói `out/` hoàn chỉnh. Reviewer sẽ stamp gate C sau đó (không tự stamp).

## Việc phải làm

1. `cd test6-product-promo-9x16`; `python3 scripts/review-gate.py status --project .` → A/B pass, không stale; nếu không → status=blocked.
2. Giữ render lock `mkdir agentvid-kits-2026-10/.claims/render`; chạy `node scripts/render-and-verify.mjs --require-review --social` (nếu `--social` lỗi thì bỏ flag và ghi chú). Đọc `data/render-report.json` — mọi check ok. Nhả lock.
3. Verify độc lập: ffprobe 1080×1920 30 fps H.264 yuv420p + audio AAC 48k stereo; loudness −14 LUFS ±1, true peak ≤ −1 dBTP; duration 15–25 s; blackFrames = 0; receipt `review/render-receipt.json` có; ghi số đo thật.
4. Đóng gói `out/` (KHÔNG SRT — music-only):
   - `out/master-9x16.mp4` = copy nguyên byte `renders/sokinl-ai.mp4`; kèm `out/master-9x16-social.mp4` nếu có.
   - `out/poster.jpg` (frame sau drop ~1–2 s hoặc end card, 1080×1920).
   - `out/qc-report.txt` ← `bash ~/.claude/skills/sokinl-video/scripts/lead-qc.sh "$PWD"` + kết quả gate A/B (C chưa).
   - `out/shotlist.md` (scene → sản phẩm → ảnh dùng), `out/facts.md` (copy `data/facts.md`), `out/CREDITS.md` (copy `assets/raw/CREDITS.md`), `out/README.md` (spec, look pastel-band, accent #D99A2B, shop demo, ảnh/license, reader, lệnh tái tạo, "music-only, no captions").
5. Ghi `review/READY-C.md` (probe/loudness/sha/receipt path). KHÔNG stamp gate C.

## Acceptance (đo được)

- [ ] `out/master-9x16.mp4` + `poster.jpg` + `qc-report.txt` + `shotlist.md` + `facts.md` + `README.md`; không `captions.srt`.
- [ ] Probe + loudness + duration + blackFrames đạt như trên; `data/render-report.json` failed rỗng.
- [ ] `master-9x16.mp4` sha256 = `renders/sokinl-ai.mp4` sha256 (copy nguyên byte).
- [ ] `review/READY-C.md`; gate A/B vẫn pass; không có gate C stamp giả.
- [ ] Không ghi ngoài `test6-product-promo-9x16/**` + `.claims/render`.

## Ràng buộc

- Không re-encode/trim master sau render; không sửa `data/`, `assets/`, scene sau stamp A/B (nếu buộc sửa → báo Lead để review lại).
- Không đưa secret vào file/log; không publish.
