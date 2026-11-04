# Task: Hypit retrofit 1 video kit thật (tech-brief Wi-Fi 7, 86s) để so với Remotion

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=60
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-30T14:50+07:00
write_scope=scratch/hypit-kit/**
qc=test -f scratch/hypit-kit/output/hypit-wifi7.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 scratch/hypit-kit/output/hypit-wifi7.mp4 | grep -q '1080,1920'
qc=ffprobe -v error -show_entries format=duration -of csv=p=0 scratch/hypit-kit/output/hypit-wifi7.mp4 | awk '{exit !($1>80 && $1<88)}'
qc=test -f scratch/hypit-kit/REPORT4.md
qc=ls scratch/hypit-kit/output/compare-*.png | wc -l | grep -qE '[3-9]'
-->

## Bối cảnh (đã có 3 probe, đừng làm lại)

- `scratch/hypit-probe/` — Hypit render code-only 0đ, ~1:1 realtime. OK.
- `scratch/hypit-caption/` — WhisperX local tiếng Việt **HỎNG** (aligner vi dồn từ vào 6.4s). **KHÔNG dùng WhisperX trong task này.**
- `scratch/hypit-srt/` — **ĐÃ CHẠY ĐƯỢC**: sinh SVML từ SRT, caption trắng đúng 100% timing, 27s render 49s. Có sẵn generator + style mẫu. **Copy từ đây làm nền.**
- Lỗi còn treo: output của Hypit **tối hơn source ~40%** (nghi mismatch color range) → task này phải tìm ra nguyên nhân.

## Mục tiêu

Dựng lại **video thật 86s** `tech-brief-wifi7-9x16` bằng Hypit — **cùng audio, cùng caption SRT, cùng brand color** — render, rồi so với bản production Remotion (`releases/2026-10-23/master/02-tech-brief-wifi7.mp4`). Mục đích: **quyết định có thay Remotion được không** và **cần bao nhiêu việc để đạt parity**.

Đây là bản retrofit tối giản (stage + logo + 1 ảnh + caption). Không cần đẹp bằng kit; cần **đo được**.

## Input

- Base project (copy): `scratch/hypit-srt/` → `scratch/hypit-kit/` (giữ `node_modules`, `hypit.runtime.json`; bỏ `.hypit/`, `output/`, author cũ, clip 27s).
- Kit gốc (chỉ đọc): `tech-brief-wifi7-9x16/`
  - SRT 56 cue, 0→81.1s: `out/captions.srt`
  - Audio final 86s 48k stereo: `assets/audio/mix.m4a`
  - Logo: `assets/brand/logo-dark-bg.png` (+ `logo-mark.png`)
  - Ảnh minh hoạ: `assets/shots/wfa-press.png`
  - Brand màu: `brand.json` → primary `#ff7a1a`, secondary `#ffc21a`, accent `#ff4d2e`
  - Font: `assets/fonts/be-vietnam-pro-800.ttf`; npm có `@fontsource/be-vietnam-pro@5.3.0` → dùng package này.
- Bản so sánh (chỉ đọc): `releases/2026-10-23/master/02-tech-brief-wifi7.mp4` (1080×1920 30fps 86s).

## Việc phải làm

1. **Dựng project** `scratch/hypit-kit/`:
   - Stage nền tối (navy/teal `#0b1a24`), logo góc trên-trái (nhỏ, ~120px), dải accent mảnh trên cùng màu `#ff7a1a`.
   - Ảnh `wfa-press.png` hiện trong khoảng **14.5s→19.3s** (đoạn nói "Wi-Fi 7 là chuẩn 802.11be, chứng nhận từ tháng 1 năm 2024"), có zoom nhẹ 100%→106% (hoặc tĩnh nếu khó — ghi rõ đã làm gì).
   - **Caption: đủ 56 cue từ SRT**, font Be Vietnam Pro 800 (~54px), trắng, dải đáy an toàn (y≈1500–1780), căn giữa.
   - **Audio: `assets/audio/mix.m4a`** (86s) — dùng đúng file này, timeline `end` = 86s.
2. **Truy lỗi màu (bắt buộc, đây là phần kỹ thuật chính)**: output Hypit **tối hơn source ~40%**. Xác định chính xác nó xảy ra ở đâu:
   - Test A: render 1 frame với nền phẳng `#ff7a1a` (không video) → đo RGB output. Nếu lệch → lỗi ở html rasterizer/encode.
   - Test B: đưa `wfa-press.png` vào → đo RGB vùng biết trước. Nếu lệch → lỗi ở normalize/ảnh.
   - Test C: so `mix.m4a` (audio) không liên quan; nếu có video clip thì test riêng color range.
   - Thử fix: `mediaop:Normalize` (tham số color range nếu có), hoặc ffmpeg post-fix `-color_range`/`eq`, hoặc đổi `fit`. **Ghi rõ: input RGB → output RGB (số cụ thể), nguyên nhân, đã fix được chưa, fix bằng cách nào.**
3. **Render**: 86s 1080×1920 30fps → `output/hypit-wifi7.mp4`. Đo build wall time + fps rasterize.
4. **Kiểm timing**: marker màu theo cue index như project trước (hue = index*37 % 360), đọc **8 mốc rải 1s→80s** bằng python (`PIL` ở `/Users/luongthanhvanlong/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/python/bin/python3`), so với cue SRT tương ứng → `output/cue-check.json` + pass_rate. Markers chỉ để máy đọc; nếu không muốn thấy marker trong bản đẹp thì render bản có marker riêng (`output/hypit-wifi7-marked.mp4`) và bản sạch `output/hypit-wifi7.mp4`.
5. **So với master Remotion**: lấy 3 cặp frame cùng mốc (gợi ý 15s, 45s, 75s): `output/compare-<t>s-master.png` và `output/compare-<t>s-hypit.png`. Đo: mean luminance, độ lệch màu vùng chữ, mật độ chi tiết (có thể dùng độ lệch chuẩn pixel). Ghi 3 dòng nhận xét: chữ, màu, độ "dày" hình ảnh.
6. **REPORT4.md ≤ 40 dòng**:
   - Bảng: build time 86s · fps · fps rasterize · dung lượng · bitrate · pass_rate timing · chênh lệch màu brand (input vs output, số cụ thể).
   - Nguyên nhân + cách fix lỗi tối màu (hoặc "chưa fix được, lý do").
   - 3 dòng so sánh với master (chữ / màu / hình).
   - **Kết luận 1 câu: có thay được Remotion làm renderer không, kèm điều kiện.**
   - **Danh sách gap cụ thể để đạt parity kit** (mỗi gap 1 dòng, có ước lượng việc: vd "karaoke từng từ — cần component riêng, ~1 ngày"; "board diagram — cần port HTML kit, ~2 ngày"; "SFX theo beat — cần audio timeline, ~0.5 ngày").

## Acceptance

- [ ] `output/hypit-wifi7.mp4` tồn tại, 1080×1920, 30fps, 80–88s, có tiếng (aac).
- [ ] ≥3 cặp `output/compare-*` (master + hypit) cùng mốc.
- [ ] `output/cue-check.json` có ≥8 mốc, pass_rate ghi rõ (mục tiêu 100%).
- [ ] `REPORT4.md` ≤40 dòng, có số đo màu cụ thể + kết luận + danh sách gap có ước lượng.
- [ ] Tất cả `qc=` pass. Không ghi ngoài `scratch/hypit-kit/**`.
- [ ] Báo cáo: JSON đúng schema.

## Ràng buộc

- **0đ**: không WhisperX, không API key, không generation. Chỉ browser local + ffmpeg.
- Không sửa `tech-brief-wifi7-9x16/**`, `releases/**`, `scratch/hypit-src/**`, `scratch/hypit-srt/**`, `scratch/hypit-caption/**` (chỉ đọc/copy).
- Không `npx skills add -g`, không `brew install`, không sudo, browser đã có ở `~/.cache/hypit` (không tải lại).
- Timeout 60 phút. Nếu phần truy lỗi màu > 20 phút mà chưa ra: **ghi rõ số đo + 3 giả thuyết đã loại**, tiếp tục render và nộp. Không bỏ dở render.
- Nhớ: **`typo:Style` KHÔNG dùng `<typo:Stroke>`/`<typo:Shadow>`** (đã chứng minh phủ đen kín chữ) — chỉ dùng `Fill` trắng (+ `fill` trong recipe).

## Báo cáo cần có

- Tóm tắt; bảng số đo; nguyên nhân lỗi màu; pass_rate; 3 ảnh compare; gap + ước lượng; kết luận; QC (lệnh + kết quả); chỗ tắc; việc tiếp theo.
