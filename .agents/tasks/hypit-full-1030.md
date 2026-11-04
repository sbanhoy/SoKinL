# Task: VIDEO HOÀN CHỈNH bằng Hypit — tech-brief Wi-Fi 7, 35s, brand SoKinL (v1)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=75
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=allow
approved_at=2026-10-30T15:25+07:00
write_scope=scratch/hypit-full/**
qc=test -f scratch/hypit-full/output/final-35s.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 scratch/hypit-full/output/final-35s.mp4 | grep -q '1080,1920'
qc=ffprobe -v error -show_entries format=duration -of csv=p=0 scratch/hypit-full/output/final-35s.mp4 | awk '{exit !($1>34 && $1<36)}'
qc=test -f scratch/hypit-full/REPORT5.md
qc=ls scratch/hypit-full/output/review-*.png | wc -l | grep -qE '[6-9]'
-->

## Mục tiêu

Lần này **KHÔNG phải benchmark**. Dựng **1 video hoàn chỉnh 35s** bằng Hypit, **giao được**: brand SoKinL, có minh hoạ động thật (số liệu, sơ đồ, card), karaoke caption tiếng Việt, SFX + nhạc, QC xong.

Đây là bản để anh Long và Lead chấm chất lượng và chọn: giữ kit cũ / thay kit / nâng cấp kit. **Chất lượng quan trọng hơn tốc độ.**

## Nội dung (chốt sẵn, đừng tự đổi chủ đề)

Chủ đề: **Wi-Fi 7** (tech-brief). Lấy **35 giây đầu** của audio gốc để caption khớp chính xác 100% với SRT có sẵn.

Timeline nội dung:
| Thời gian | Nội dung nói | Hình phải có |
|---|---|---|
| 0.0–5.5s | "Wi-Fi 7 nhanh gấp 2,4 lần Wi-Fi 6?" | Hook: chữ lớn 2 dòng + số **2,4×** phóng to, vạch/nhấn màu accent, logo SoKinL góc trên |
| 5.5–14.5s | 160 MHz vs 320 MHz, 1024-QAM, 10 bit/sóng | **Bar comparison** 160 vs 320 MHz (bar chạy + số đếm lên), **lưới ô QAM** 1024 vs 4096 (ô sáng dần) |
| 14.5–19.5s | "Wi-Fi 7 là chuẩn 802.11be, chứng nhận tháng 1/2024" | Card chứa ảnh `wfa-press.png` (bo góc, viền brand) + badge "802.11be · 01/2024" |
| 19.5–27.0s | Ba thứ chính: kênh 320 MHz, QAM 12 bit, MLO | **3 card** hiện lần lượt (stagger) với icon SVG đơn giản |
| 27.0–35.0s | "Cộng lại thành 23 Gbps lý thuyết" | Số **23 Gbps** count-up cỡ lớn + dòng nhỏ "con số lý thuyết" |

## Input (chỉ đọc, KHÔNG sửa)

- Audio (cắt 35s đầu, dùng chính file này): `tech-brief-wifi7-9x16/assets/audio/mix.m4a`
  → `ffmpeg -ss 0 -t 35 -i mix.m4a -c:a aac -b:a 192k assets/audio-35s.m4a`
- Caption gốc: `tech-brief-wifi7-9x16/out/captions.srt` (cue < 35s)
- Ảnh: `tech-brief-wifi7-9x16/assets/shots/wfa-press.png`
- **Brand SoKinL** (dùng cái này, TUYỆT ĐỐI không dùng brand AgentVid):
  `sokinl-brand/brand.default.json` → primary `#52d6a4`, secondary `#264a40`, accent `#ffc21a`
  Logo: `sokinl-brand/assets/brand/logo-dark-bg.png`
- Nhạc/SFX (nhạc đã nằm trong mix.m4a — **không thêm nhạc nền nữa**, chỉ thêm SFX):
  `tech-brief-wifi7-9x16/assets/audio/sfx/` (synth-whoosh, synth-pop, synth-tick, synth-impact, synth-riser)
  Beat map: `tech-brief-wifi7-9x16/assets/audio/music/beats.json` (108 BPM)
- Font: `@fontsource/be-vietnam-pro@5.3.0` (800 cho hook/số, 600 cho card) · `@fontsource/jetbrains-mono` cho số liệu nếu có.
- Base project (copy, đã cài sẵn + browser): `scratch/hypit-kit/` → `scratch/hypit-full/` (bỏ `.hypit/`, `output/`, author cũ).
- Mẫu component chạy được (đọc để học API): `scratch/hypit-src/examples/semantic-composition/packages/chat-scene/`
- Bản Remotion để so: `releases/2026-10-23/master/02-tech-brief-wifi7.mp4` (35s đầu).

## Việc phải làm

1. Setup project `scratch/hypit-full/` (copy từ `hypit-kit`, cài thêm font package nếu thiếu).
2. **Component minh hoạ** trong `packages/` (TS + HTML/CSS/SVG, theo mẫu chat-scene):
   - `hook` (chữ + số 2,4× + vạch nhấn)
   - `bar-compare` (2 bar 160/320 MHz, số đếm lên theo thời gian)
   - `qam-grid` (lưới ô 1024 vs 4096, ô sáng dần)
   - `proof-card` (ảnh + badge)
   - `three-cards` (3 card stagger)
   - `big-number` (23 Gbps count-up)
   Mỗi component nhận `progress` (0→1) hoặc `t` (giây trong cảnh) để animation chạy mượt, cộng props text/màu.
   **Không dùng `typo:Stroke`/`typo:Shadow`** (đã biết phủ đen kín chữ). Có thể vẽ chữ bằng HTML/CSS trong component để an toàn.
3. **Caption karaoke**: 22–24 cue đầu từ SRT; caption hiển thị dưới đáy (y≈1500–1780), font Be Vietnam Pro 800 ~52px; **từ đang nói đổi màu accent `#ffc21a`**, các từ khác trắng. Word timing trong 1 cue: chia theo **độ dài ký tự** (tỉ lệ) — ghi rõ trong report đây là xấp xỉ. Không dùng WhisperX.
4. **SFX**: đặt ≥4 tiếng (whoosh khi chuyển cảnh, pop khi card hiện, tick khi số đếm, impact khi số 23 Gbps chốt), âm lượng −14…−18 dB so với VO, canh theo beat 108 BPM gần nhất. Trộn bằng audio timeline của Hypit hoặc ffmpeg sau khi render (nếu sau render thì phải giữ đúng timing).
5. **Chất lượng nén**: ép bitrate cao (mục tiêu **≥6 Mbps** cho 1080×1920). Nếu Hypit không cho cấu hình, render xong re-encode bằng ffmpeg CRF 18 rồi ghi rõ đã làm vậy.
6. **Render** → `output/final-35s.mp4`. Đo build wall time, fps rasterize.
7. **Ảnh review**: 6 khung hình ở 2s, 8s, 12s, 17s, 23s, 31s → `output/review-<t>s.png`.
8. **So với Remotion**: 3 cặp frame cùng mốc (8s, 17s, 31s) → `output/compare-<t>s-hypit.png` + `output/compare-<t>s-master.png`; đo mean luminance, std (độ dày chi tiết), ink caption.
9. **REPORT5.md ≤ 40 dòng**:
   - Bảng: build time · fps · bitrate · dung lượng · số component · số SFX · số cue caption.
   - **Tự chấm chất lượng 1–10** theo 5 tiêu chí: bố cục, typography, animation, độ "dày" hình, brand đúng — kèm 1 dòng lý do mỗi cái.
   - Cái gì **xấp xỉ/chưa làm được** (trung thực): vd word timing chia theo ký tự, icon tự vẽ, không có glow…
   - 3 dòng: nếu phải làm video này 10 lần/tuần thì Hypit ổn không.
   - So sánh 3 mốc với master: chữ/màu/hình.

## Acceptance

- [ ] `output/final-35s.mp4`: 1080×1920, 30fps, 34–36s, **có tiếng**, bitrate ≥3 Mbps (càng cao càng tốt).
- [ ] **Nhìn thấy minh hoạ thật** ở cả 5 cảnh: 6 ảnh review phải khác nhau rõ rệt (kiểm bằng kích thước file + ink density, ghi số).
- [ ] Caption: đúng text SRT, có hiệu ứng đổi màu từ đang nói.
- [ ] ≥4 SFX, không vỡ tiếng (peak < −1 dBFS).
- [ ] Logo **SoKinL AI**, không có chữ/logo AgentVid ở bất kỳ đâu.
- [ ] Không ghi ngoài `scratch/hypit-full/**`. Tất cả `qc=` pass. JSON đúng schema.

## Ràng buộc

- **0đ**: không HypiHub, không API key, không WhisperX, không TTS (dùng audio có sẵn). Chỉ browser local + ffmpeg.
- Không sửa `tech-brief-wifi7-9x16/**`, `sokinl-brand/**`, `releases/**`, `scratch/**` (trừ `scratch/hypit-full/`), không `npx skills add -g`, không brew/sudo.
- Timeout 75 phút. Nếu tắc 1 component > 20 phút: **hạ cấp component đó** (ví dụ lưới QAM → 2 thanh bar đơn giản) và ghi rõ, **không bỏ dở video**.
- Ưu tiên: ra được video 35s đủ 5 cảnh > đẹp hoàn hảo ở 1 cảnh.

## Báo cáo cần có

Tóm tắt · bảng số đo · tự chấm 5 tiêu chí · phần xấp xỉ · ảnh review/compare · QC (lệnh + kết quả) · chỗ tắc · việc tiếp theo.
