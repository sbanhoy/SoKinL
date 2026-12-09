# Troubleshooting — lỗi hay gặp & patch chính xác

Đây là các lỗi **đã gặp thật** khi dựng video bằng 5 kit SoKinL AI (engine AgentVid) trên macOS (Node 26, HyperFrames 0.8.75, VieNeu local). Patch áp dụng **trong project copy**, không sửa skill gốc.

## 1. Gate B báo "0 frame(s) found" / "unexpected snapshot (stale)"

**Nguyên nhân:** snapshot cũ (times khác) còn trong `snapshots/`; hoặc `review-ui.py` gọi `npx hyperframes` bản **latest** ghi frame vào `.hyperframes/artifacts/snapshots/<uuid>/` nên gate không thấy.

**Fix:**
```bash
cd "<project>"
rm -rf snapshots renders/contact-sheet.jpg .hyperframes/artifacts/snapshots
python3 scripts/review-ui.py --project . --capture
```
Nếu vẫn lỗi do version: patch project-local `scripts/review-ui.py` (giống render-and-verify đang pin 0.8.75):
```python
# trong run(args, cwd):
p = subprocess.run([npx, "--yes", "hyperframes@0.8.75", *args], cwd=cwd, ...)
```
(explainer tương tự nhưng sửa `$HOME/.claude/skills/explainer-ai-for-business-music/scripts/review-ui.py`? **Không** — copy patch vào project không được vì project không có scripts; với explainer chạy `review-ui.py` từ skill dir, chấp nhận bản latest hoặc chạy snapshot tay `npx hyperframes snapshot --at ... -o snapshots` trước rồi `review-ui.py --project ...` không `--capture`.)

Frame auto `--end` cuối timeline (vd 48.735 s) có thể làm gate báo "unexpected snapshot": bỏ frame auto đó trước khi validate (≈ `--no-end`) và ghi rõ trong `--notes`.

## 2. ASR (align) match thấp / hallucination take dài

**Triệu chứng:** take 30–50 s, recogniser nghe 43/120 từ, lặp "Cảm ơn mọi người đã theo dõi", match scene <85%; hoặc tiểu từ cuối câu bị nghe sai ("nhé"→"nhau"), acronym "CC-BY" bị tách token.

**Fix 1 — patch project-local `scripts/lib/recognise-words.mjs`** (take dài không prompt, scene clip vẫn prompt):
```js
function localWords(file, language, text) {
  const tmp = join(tmpdir(), `agentvid-asr-${process.pid}-${Date.now()}`);
  const withPrompt = process.env.AGENTVID_ASR_PROMPT !== "0";
  if (withPrompt) writeFileSync(`${tmp}.txt`, text);
  const args = [join(SCRIPTS, "transcribe-words-local.py"), file, "--language", language, "--out", `${tmp}.json`];
  if (withPrompt) args.push("--prompt-file", `${tmp}.txt`);
  const r = spawnSync(vieneuPython(), args, { stdio: ["ignore", "inherit", "inherit"], env: pyEnv });
  ...
}
```
**Fix 2 — sửa lời:** bỏ tiểu từ cuối câu; viết acronym bằng tiếng Việt trong lời (giữ "CC-BY" trên chip/hình); tránh câu quá ngắn ở outro.

## 3. Explainer: không có thư mục `scripts/` trong project

Template explainer không copy scripts. Gọi script từ skill dir + `--project`:
```bash
SK="$HOME/.claude/skills/explainer-ai-for-business-music"
export PATH="$HOME/.agentvid/py/bin:$PATH"      # review-ui cần Pillow
python3 "$SK/scripts/validate-script.py" --project "<proj>" --target 70-85
python3 "$SK/scripts/sync-narration.py" --project "<proj>"
python3 "$SK/scripts/review-script.py" --project "<proj>"
python3 "$SK/scripts/review-ui.py" --project "<proj>" --capture
python3 "$SK/scripts/review-gate.py" render --project "<proj>" --output "<proj>/renders/<slug>.mp4"
```

## 4. `hyperframes check` FAIL vì `missing_local_asset` (watermark)

Tạo watermark 192×192 bằng Pillow (magick `-annotate` fail nếu thiếu font Helvetica):
```python
from PIL import Image, ImageDraw, ImageFont
img = Image.new("RGBA",(192,192),(0,0,0,0)); d = ImageDraw.Draw(img)
d.ellipse((8,8,184,184), fill=(162,77,21,235))
f = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 84)
d.text((96,96),"AV",font=f,fill=(255,255,255,255),anchor="mm"); img.save("assets/watermark.png")
```

## 5. Lint `audio_src_not_found` giữa pipeline

Bình thường khi `assets/audio/mix.m4a` chưa sinh (trước `build-timeline --stems`). Chỉ chặn render. Chạy đúng thứ tự pipeline rồi lint/check cuối mới cần sạch.

## 6. Voice take quá dài / video vượt target

- Ước lượng trước: comic 20–60 s (aim 35–45); option-compare ≤52 s (ngân sách ≤190 âm tiết); explainer 70–90 s.
- Take dài hơn dự kiến → rút lời (bỏ tiểu từ, gộp câu), re-voice (1 take mới), re-align, build lại timeline. Đừng cắt take bằng tay.
- Option-compare: take đầu 49.1 s → video ~53 s; rút 5 âm tiết + bỏ "nhé" → 45.59 s → video 50.17 s.

## 7. Explainer ra −16.6 LUFS thay vì −14

Kit music-only loudnorm bed về I≈−17, render không thêm gain. **Quyết trước khi sync:**
- Chấp nhận: ghi waiver rõ trong README/qc-report (TP −1.4 dBTP an toàn, nền tảng tự normalize).
- Muốn −14: tăng `--bgm-volume`/sửa bed + limiter → thay đổi input sau sync → **B stale, phải review lại**; nếu đã render thì C cũng phải làm lại.

## 8. Rule line / text dài hơn advisory (option-compare)

`theme.json` limits (name/chip/answer/bullet/kicker/ruleLine) phần lớn là advisory. Rule lines 45/38 > 34 vẫn render được nếu wrap đẹp trong stage — reviewer kiểm frame: không clip/overlap, đọc rõ, accent đúng option cuối → chấp nhận kèm notes. Nếu muốn strict: tách câu cho ≤34 và review lại A/B.

## 9. Render chậm / timeout / RAM thấp

- Render 40–90 s video thường 2–4 phút; chạy **background job + poll**, không để timeout cắt ngang (job đã chết giữa chừng sẽ để lại file dở).
- Kit tự bật low-memory mode khi <3 GB RAM; có thể thêm `--low-memory` (motion).
- `npx hyperframes@0.8.75` cần Chrome cache; nếu thiếu chạy `npx --yes hyperframes@0.8.75 doctor` và làm theo hint.

## 10. Lỗi nhỏ khác

| Lỗi | Fix |
|---|---|
| `gate A/B: sale needs --reviewer-kind` | thêm `--reviewer-kind subagent|model|human` khi stamp |
| SRT cue đầu âm (−0.07 s) | clamp về 0 khi sinh SRT |
| `text_occluded` / `content_overlap` khi check | chỉ chấp nhận entrance có `data-layout-allow-overlap`; còn lại là lỗi layout → rút chữ/đổi vị trí |
| `npx` treo do mạng | kiểm tra cache `~/.npm/_npx`; chạy lại; pin version thay vì latest |
| Tiếng Việt qua heredoc bị lỗi dấu | ghi text qua file bằng editor/write tool, không nhồi tiếng Việt vào `bash -c`/heredoc |
| Python thiếu Pillow/numpy | dùng `$HOME/.agentvid/py/bin/python3`, không dùng python3 hệ thống |
| Stamp bị từ chối vì report cũ/stale | re-run gate script sau lần sửa cuối, rồi stamp lại |
