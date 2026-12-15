# Task: Vá phát âm "Wi-Fi" → "wai-fai" cho video đã render (audio-only, không render lại hình)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=80
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-30T16:15+07:00
write_scope=scratch/patch-vo/**
qc=test -f scratch/patch-vo/output/02-tech-brief-wifi7-patched.mp4
qc=test -f scratch/patch-vo/PATCH-PRONUNCIATION.md
qc=test -f scratch/patch-vo/output/inventory.json
qc=ffprobe -v error -show_entries format=duration -of csv=p=0 scratch/patch-vo/output/02-tech-brief-wifi7-patched.mp4 | awk '{exit !($1>85 && $1<87)}'
-->

## Mục tiêu

Xây **pipeline vá phát âm** và chạy thử trên 1 video thật: thay audio cũ (VieNeu đọc "Wi-Fi" = "qui-phây") bằng audio mới đọc đúng **"wai-fai"**, **giữ nguyên phần hình** (stream copy), master lại **−14 LUFS / TP −2 dBTP**. Kèm danh sách video cần vá.

Anh Long đã chốt: hiển thị vẫn là `Wi-Fi`, chỉ **chữ đưa vào TTS** là `wai-fai`.

## Input (chỉ đọc)

- Video pilot: `releases/2026-10-23/master/02-tech-brief-wifi7.mp4` (1080×1920, 86s, đã master −14.1 LUFS).
- Project nguồn: `tech-brief-wifi7-9x16/`
  - VO theo cảnh: `assets/audio/vo/s01-hook.wav … s10-outro.wav` (đây là **mốc thời lượng gốc** phải khớp)
  - Nhạc: `assets/audio/music/bgm-raw.wav` + `beats.json` (108 BPM)
  - SFX: `assets/audio/sfx/*.mp3`
  - Thoại + thứ tự cảnh: `shotlist.md` (cột script) — **đây là nguồn chữ**
  - Script dựng audio cũ để tham khảo cách mix: `scripts/arrange-music.mjs`, `scripts/build-timeline.mjs`, `scripts/compose-synth-music.mjs`
- TTS VieNeu local (cùng giọng kit, 0đ): env `~/.agentvid/vieneu-env/bin/python`, script `tech-brief-wifi7-9x16/scripts/tts-vieneu-batch.py` (jobs.json → wav 48k mono, `--voice "Thanh Bình"`).
- Đã có sẵn mẫu phát âm đúng: `scratch/hypit-voice-test/V1-wai-fai.wav` (chỉ để nghe tham chiếu, đừng dùng nguyên).

## Việc phải làm

1. **Trích lời thoại theo cảnh** từ `shotlist.md` (10 cảnh) → file `scratch/patch-vo/vo-text.json`:
   `[{"scene":"s01","display":"Wi-Fi 7 nhanh gấp 2,4 lần Wi-Fi 6? ...","speech":"wai-fai 7 nhanh gấp 2,4 lần wai-fai 6? ..."}, ...]`
   - `display` = chữ hiển thị (giữ `Wi-Fi`), `speech` = chữ cho TTS (`Wi-Fi` → `wai-fai`).
   - Giữ nguyên số/đơn vị; đổi các chỗ đọc sai khác nếu thấy (vd "802.11be" → "tám không hai chấm mười một b e" nếu cần) — ghi rõ đã đổi gì.
2. **Sinh VO mới** bằng VieNeu (1 process, model load 1 lần) cho 10 cảnh → `scratch/patch-vo/vo-new/s01…s10.wav`.
3. **Fit thời lượng**: mỗi VO mới phải khớp thời lượng VO gốc trong ±40ms:
   - đo duration gốc & mới; nếu lệch > 40ms thì `atempo` trong khoảng 0.92–1.08 (giữ pitch), rồi đệm/cắt khoảng lặng đầu-cuối cho khớp chính xác.
   - ghi bảng: cảnh | gốc | mới | atempo | lệch cuối (ms).
4. **Dựng lại mix** (theo cách kit cũ):
   - VO đặt đúng mốc thời gian gốc (lấy từ timeline cảnh của kit — dùng `hypit`-free: đọc `scripts/arrange-music.mjs` để lấy cách tính hoặc tự suy từ độ dài VO gốc + khoảng nghỉ),
   - nhạc `bgm-raw.wav` ducking **−20 dB dưới VO**, gaps −17 dB,
   - SFX đúng cảnh như shotlist (whoosh/pop/tick/impact/error/success),
   - master: `loudnorm=I=-14:TP=-2:LRA=6`.
5. **Ghép vào video**: `ffmpeg -i master.mp4 -i mix-moi.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k` → `output/02-tech-brief-wifi7-patched.mp4`. **Video stream phải copy nguyên** (kiểm bằng hash video stream trước/sau).
6. **QC** (`scratch/patch-vo/qc.json` + in ra report):
   - `ebur128`: I = −14 ± 0.5 LUFS, TP ≤ −1.5 dBTP
   - duration lệch ≤ 0.05s so với gốc
   - video stream hash giống bản gốc (chứng minh không render lại hình)
   - **đồng bộ**: so mốc bắt đầu từng cảnh VO mới vs gốc, lệch ≤ 80ms
   - không clipping (true peak), không khoảng lặng bất thường (silencedetect)
7. **Inventory**: quét các project/release khác có chữ "Wi-Fi" trong thoại (`releases/2026-10-23/**`, các thư mục `*9x16*` ở gốc workspace, trừ `scratch/`, `node_modules`, `.agents`, `agentvid-kits-2026-10`) → `output/inventory.json`: `[{"video":..., "project":..., "co_wifi":true, "co_vo_goc":true, "uoc_tinh_phut":...}]`. Nếu quét quá lâu: giới hạn trong `releases/` + 20 thư mục project mới nhất, ghi rõ giới hạn.
8. **`scratch/patch-vo/PATCH-PRONUNCIATION.md`** ≤ 40 dòng: cách chạy lại (`bash scratch/patch-vo/patch.sh <master.mp4> <project>`), bảng fit, số đo QC, inventory tóm tắt, cảnh báo.

## Acceptance

- [ ] `output/02-tech-brief-wifi7-patched.mp4` tồn tại, 86s ±0.05s, video stream copy (hash khớp), audio AAC.
- [ ] LUFS −14 ± 0.5, TP ≤ −1.5 dBTP.
- [ ] `output/vo-text.json` có `display`/`speech` cho 10 cảnh, `Wi-Fi` → `wai-fai`.
- [ ] `output/inventory.json` có ≥1 video (chính nó) + danh sách khác nếu có.
- [ ] Có `patch.sh` chạy lại được cho video khác (tham số hoá, không hard-code).
- [ ] Tất cả `qc=` pass. Không ghi ngoài `scratch/patch-vo/**`.
- [ ] JSON đúng schema.

## Ràng buộc

- **0đ**: VieNeu local + ffmpeg. Không WhisperX, không API key.
- **KHÔNG sửa** `releases/**`, `tech-brief-wifi7-9x16/**`, `sokinl-brand/**`, `scratch/hypit-*/**` (chỉ đọc). Không `npx skills add -g`, không brew/sudo.
- Giữ đúng giọng kit: `--voice "Thanh Bình"`.
- Timeout 80 phút. Tắc ở fit thời lượng > 25 phút: cho phép lệch ≤ 120ms và ghi rõ, không bỏ dở.

## Báo cáo cần có

Tóm tắt · bảng fit 10 cảnh · QC (LUFS/TP/duration/hash/mốc đồng bộ) · inventory · cách chạy lại · rủi ro · việc tiếp theo.
