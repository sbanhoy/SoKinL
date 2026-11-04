# Task: Hypit + SRT riêng — caption đúng 100% không cần WhisperX (0đ)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=55
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-30T14:20+07:00
write_scope=scratch/hypit-srt/**
qc=test -f scratch/hypit-srt/output/srt-caption.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 scratch/hypit-srt/output/srt-caption.mp4 | grep -q '1080,1920'
qc=test -f scratch/hypit-srt/REPORT3.md
qc=test -f scratch/hypit-srt/output/cue-check.json
-->

## Bối cảnh (đọc kỹ, đừng làm lại việc đã xong)

Probe trước (`scratch/hypit-caption/`) đã chứng minh: Hypit render 1080×1920 rất tốt, **nhưng** `whisperx.align` với aligner tiếng Việt làm hỏng word timing (dồn 77 từ vào 6.4s đầu clip 27s). Nguyên nhân đã xác định KHÔNG ở wiring của project, KHÔNG ở ASR — ở provider.

→ Nhiệm vụ này: **bỏ hẳn WhisperX**. Dùng SRT mình đã có sẵn làm nguồn timing, đưa vào Hypit bằng **thời gian tác giả (authored time)**, render và chứng minh caption đúng 100%.

## Mục tiêu

Render lại đúng 27s đầu video `releases/2026-10-23/master/02-tech-brief-wifi7.mp4` với **caption do mình kiểm soát timing**, không dùng Script/WhisperX/generation — **0đ**. Bằng chứng phải **máy kiểm được**, không chỉ "nhìn thấy đúng".

## Input (KHÔNG sửa)

- Footage: `scratch/hypit-caption/assets/clip.mp4` đã cắt sẵn 27s 1080×1920 từ master (dùng lại, đừng cắt lại).
- Timing gốc: `tech-brief-wifi7-9x16/out/captions.srt` (SRT chuẩn của chính video đó; cue trong khoảng 0–27s).
- Bản tham chiếu để so: `releases/2026-10-23/master/02-tech-brief-wifi7.mp4` (27s đầu) — chính là output production của mình (caption của kit SoKinL).
- Project đã cài sẵn + browser đã tải: `scratch/hypit-caption/` (node_modules 151 MB, `hypit.runtime.json`). **Copy sang** rồi tháo `.hypit/` — đừng `npm i` lại từ đầu (không cần, trừ khi thiếu package).
- Docs cần đọc: `scratch/hypit-src/packages/text-fine/README.md` (authored typography, có `during` window — KHÔNG cần Script), `scratch/hypit-src/packages/timeline-author/README.md` (cú pháp `<time:Window from="1.448s" until="2.586s"/>`, literal `12f`/`250ms`/`1.5s`), `scratch/hypit-src/examples/semantic-composition/chat.svml` + `packages/chat-scene/` (mẫu component chạy được, đã kiểm chứng).

## Việc phải làm

1. **Project mới** `scratch/hypit-srt/` = copy `scratch/hypit-caption/` (giữ `node_modules`, `package.json`, `hypit.runtime.json`; **bỏ** `.hypit/`, `output/`, `author*.svml`, `style*.svs`; bỏ endpoint `whisperx.local` khỏi runtime cho gọn). Cài thêm nếu thiếu: `@hypit/text-fine@0.2.0 @hypit/timeline-author@0.2.0 @hypit/film@0.2.0 @hypit/html-video@0.2.0 @hypit/spatial@0.1.0 @hypit/timeline@0.1.0 @hypit/fontsource@0.2.0` (check nhanh bằng `npx hypit check`).

2. **Sinh SVML từ SRT bằng script** (node hoặc python, đừng chép tay):
   - Đọc `tech-brief-wifi7-9x16/out/captions.srt`, giữ cue có `start < 27s`, cắt ở 27s.
   - Sinh `author.svml`: mỗi cue = 1 `<time:Window id="cueNN" from="<start>s" until="<end>s"/>` + 1 phần tử caption hiển thị đúng text cue đó trong `during={tl.cueNN}`.
   - **Ưu tiên 1 — `typo:Flow`** của `@hypit/text-fine` (inline text, `during` window, `align="center"`, đặt dải đáy khung). Không cần `@hypit/text` (không có trên npm); dùng inline content.
   - **Fallback — component riêng**: copy `packages/chat-scene/` → `packages/cue-caption/`, sửa để nhận props `text` (+ `index`) và tự vẽ caption theo `t = frame/fps - start` (truyền start qua prop hoặc tính từ `during`). Đây là đường đã chứng minh chạy được.
   - Track hình: clip video + audio (1080×1920, 30fps). Không thêm gì khác.
   - Font: `@fontsource-variable/inter` (đã có), weight 700, tiếng Việt đủ dấu.

3. **Máy tự kiểm timing (bắt buộc, đây là bằng chứng chính)**:
   - Gắn **marker màu theo cue index** vào caption (một ô vuông 40×40 px ở góc, màu = bảng màu cố định theo index: dùng HSL `hue = index * 37 % 360`). Màu này chỉ để máy đọc, không cần đẹp.
   - Render → lấy frame tại **giữa mỗi cue** (±5 frame) + tại **2 thời điểm sát biên** (start+0.1s, end−0.1s của 3 cue bất kỳ) và tại **2 thời điểm không có cue** (nếu có khoảng trống) → đọc màu ô marker bằng python (`PIL`, dùng `/Users/luongthanhvanlong/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/python/bin/python3`) → suy ra cue đang hiển thị → so với cue đúng theo SRT.
   - Ghi `output/cue-check.json`: `[{"t":1.2,"expected_cue":3,"detected_cue":3,"pass":true}, ...]` + tổng `pass_rate`.
   - Yêu cầu: **100% các mốc giữa cue pass**; ghi rõ nếu có mốc biên lệch ±1 frame (chấp nhận được, ghi rõ).

4. **Đối chiếu với bản production của mình**: lấy 3 frame cùng thời điểm từ `srt-caption.mp4` và từ master (0–27s) → lưu `output/compare-t{...}.png` (2 ảnh cạnh nhau hoặc 2 file). Ghi 3 dòng nhận xét: chữ, vị trí, độ dễ đọc so với kit hiện tại. Không cần giống hệt — chỉ cần nêu khác biệt.

5. **Đo**: build wall time, số frame, fps render (frames/giây), tổng thời gian từ 0 → mp4, dung lượng output. Ghi vào `REPORT3.md` ≤ 35 dòng cùng: kết quả `cue-check.json`, câu trả lời "có thay được WhisperX không" (1 câu, phải dựa trên số), và 3 dòng "nếu đem áp cho kit SoKinL thì cần gì" (liệt kê cụ thể: sinh SVML từ SRT, component, cổng QC).

## Acceptance (đo được)

- [ ] `output/srt-caption.mp4` tồn tại, 1080×1920, 30fps, ~27s, có tiếng.
- [ ] `output/cue-check.json` tồn tại, `pass_rate` = 1.0 cho các mốc giữa cue (≥ 8 mốc).
- [ ] ≥ 3 file `output/compare-*.png` cùng thời điểm với bản master.
- [ ] `REPORT3.md` ≤ 35 dòng, có bảng số đo + pass_rate + 3 dòng nhận xét so sánh.
- [ ] Tất cả `qc=` pass. Không ghi ngoài `scratch/hypit-srt/**`.
- [ ] Báo cáo: JSON đúng schema.

## Ràng buộc

- **0đ**: không WhisperX, không HypiHub, không API key, không TTS/generation. Chỉ browser local + ffmpeg.
- Không `npx skills add -g`, không ghi `~/.claude/**`, không sửa `scratch/hypit-src/**`, `releases/**`, `tech-brief-wifi7-9x16/**`, `scratch/hypit-caption/**` (chỉ đọc/copy).
- Không `npm i` lại toàn bộ nếu chỉ cần thêm 1–2 package; browser đã có ở `~/.cache/hypit`, **không tải lại**.
- Timeout 55 phút. Tắc > 20 phút ở `typo:Flow` (style/attribute) → chuyển ngay sang fallback component, đừng đốt thêm. Nếu cả 2 đường tắc: nộp `author.svml` đã sinh + `cue-check` cho bản render được + nguyên văn lỗi, báo blocked.

## Gợi ý kỹ thuật

- Cú pháp window: `<time:Window id="cue01" from="start" until="1.408s"/>`, cue sau: `from="1.448s" until="2.586s"` (literal tuyệt đối hợp lệ). Timeline `end="27s"`.
- `typo:Flow` cần `within={...}` là frame/geometry không gian; nếu `spatial:Canvas.bounds` không nhận, dùng `<spatial:Frame>`/`<spatial:Rect>` cho dải đáy — xem `scratch/hypit-src/packages/spatial/README.md`.
- Style cho text-fine: xem `packages/text-fine/src/surface.ts` + README mục content/style; nếu quá rắc rối → fallback component (đơn giản hơn: HTML/CSS tự do).
- Đặt caption ở `y ≈ 1560–1720` px (dưới tâm, trên safe area TikTok), 2 dòng tối đa, font 56–64 px.
- `hypit build ... --follow` rồi `hypit get <build-id> --output final.video --to output/srt-caption.mp4`.

## Báo cáo cần có

- Tóm tắt; bảng số đo; pass_rate + chi tiết cue-check; ảnh compare; file đã ghi; QC (lệnh + kết quả); chỗ tắc; 3 dòng "áp vào kit cần gì"; việc tiếp theo.
