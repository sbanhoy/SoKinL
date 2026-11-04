# Learnings — 3 gói AgentVid mới → 3 video demo (2026-10-22)

## Điều hiệu quả (tái dùng lần sau)

1. **Cài skill trước, dựng sau.** Copy nguyên thư mục vào `~/.claude/skills/`, chạy `new-project.mjs --list-voices` + smoke test template trước khi giao builder. Smoke test 5 phút phát hiện 3 vấn đề môi trường (thiếu key TTS, license bed, snapshot path) trước khi mất 1 giờ debug.
2. **Chia team theo artefact, không theo bước.** audio-smith (audio CC0) || comic-builder || explainer-builder || gate-reviewer; write-scope tách bạch, reviewer độc lập. Hai video render song song tiết kiệm ~30 phút.
3. **Reuse builder cho kit cùng họ motion.** comic-builder dựng tiếp video C (option-compare) mà không cần spawn mới: pipeline giống, các patch đã biết, chỉ đọc thêm SKILL + references của kit mới → nhanh hơn ~10 phút so với builder fresh.
4. **Bộ audio CC0 tự soạn** (`audio-cc0/make-music.py`, numpy/scipy) là lựa chọn an toàn khi kit cần ElevenLabs/multix mà máy không có key: deterministic, không sample/AI service, BPM/beat0/drop biết trước nên `music-arrangement` không cần fit mò. 65.45 s / 110.0 BPM / drop beat 64 = 34.909 s; 9 SFX đúng id kit.
5. **Gate trước render là chốt chặn thật.** Reviewer tự chạy lại script (không tin report builder), đo pixel safe-zone, mở frame full-size. Cả 3 video pass A/B/C thật, có receipt gắn sha.
6. **Đóng băng input sau stamp B** → chỉ copy byte-identical MP4 sang `out/`; reviewer verify sha lần 2. Tránh re-encode làm stamp C vô hiệu.
7. **Kit "Basic" bundled sẵn audio** (option-compare: bed 116 BPM + glitch/stamp/tick, `data/sfx.json` rỗng): bỏ hẳn bước generate-sfx-and-music, không cần audio-smith → tổng thời gian dựng video C ~15 phút.

## Lỗi gặp + cách xử lý

| Lỗi | Nguyên nhân | Fix |
|---|---|---|
| `hyperframes check` FAIL | thiếu `assets/watermark.png` | tạo watermark 192×192 bằng Pillow (magick `-annotate` thiếu font Helvetica trên máy) |
| Gate B comic 12 error "stale snapshot" | `snapshot-scenes` chạy trước khi timeline đổi; `review-ui` mong times mới | `rm -rf snapshots/` rồi `review-ui.py --capture` (nó tự snapshot đúng times) |
| `review-ui.py` không thấy frame (explainer) | HyperFrames 0.8.185 ghi snapshot vào `.hyperframes/artifacts/snapshots/<id>/` | chạy `hyperframes snapshot -o snapshots` trước, rồi `review-ui --capture`; hoặc pin 0.8.75 trong project-local script (comic, option-compare) |
| VieNeu/faster-whisper hallucination take dài | initial_prompt = cả script 36 s | project-local patch: take dài không prompt (medium model), scene clip vẫn prompt; env `AGENTVID_ASR_PROMPT=0` |
| Explainer ra −16.6 LUFS (brief −14) | kit music-only loudnorm bed I≈−17 hardcode | chấp nhận waiver có ghi chú (TP −1.4 an toàn); muốn −14 phải quyết trước sync vì sửa audio sau stamp = stale |
| Explainer project không có `scripts/` | template copy thiếu scripts | gọi script từ SKILL DIR + `--project <abs>` |
| Audio-smith báo sai "verify-arrangement sẽ DRIFT" | verify dùng chính grid plan nên không bắt grid sai | điền đúng `bpm: 110.0, beat0: 0.0`; verify chỉ bắt splice lệch ±2 ms |
| Option-compare align 80–83% | tiểu từ "nhé" bị ASR nghe thành "nhau"; acronym CC-BY/CC-BY-NC bị tách token | viết lại lời thoại bằng tiếng Việt (acronym giữ trên chip hình), bỏ tiểu từ cuối câu, patch ASR take-không-prompt → 89–100% |
| Option-compare take đầu 49.1 s → video ~53 s | ước lượng âm tiết thấp | rút 5 âm tiết + bỏ "nhé" → take 45.59 s, video 50.17 s (≤52) |
| Gate B option-compare chụp 85% bắt chip 3 mid-reveal | known của kit ("0.85 catches late chips") | soi thêm snapshot 93% (`snapshot-scenes --at=0.93`) để xác nhận chip đủ; reviewer chấp nhận |
| Rule lines 45/38 ký tự > advisory 34 (option-compare) | giữ nguyên văn facts thay vì cắt câu | reviewer kiểm frame: wrap 3+2 dòng trong stage, không clip, accent đúng opt4 → chấp nhận kèm notes |

## Số đo chuẩn

- Comic: 41.500 s · 1080×1920 · 30 fps · −14.2 LUFS / TP −1.3 · music 4.9 dB dưới voice · statement ở beat 44 = 24.00 s.
- Explainer: 82.300 s · 1080×1920 · 30 fps · −16.6 LUFS / TP −1.4 dBTP · 7 widget · không voice/caption.
- Option-compare: 50.200 s · 1080×1920 · 30 fps · −14.1 LUFS / TP −2.3 dBTP · mix 4.8 dB · 4 option + pick/focus/rule · 36 caption cue.

## Khi tái sử dụng các kit

- **Comic** cần **ElevenLabs/multix** cho SFX+music mặc định → nếu không có key: dùng bộ `audio-cc0/` hoặc tự soạn; nhớ `cues.json` chỉ dùng id có file. `review-ui.py` project-local nên pin hyperframes 0.8.75.
- **Option-compare** đã bundled bed 116 BPM + 3 SFX: KHÔNG chạy `generate-sfx-and-music.mjs`, `data/sfx.json = []`, `music-arrangement.json` 1 segment + `fadeOut.beat = duration×116/60 − 4`; `rm -rf snapshots` trước gate B; snapshot tự soi ở `--at=0.93` (85% dễ bắt chip đang reveal); rule lines nên ≤34 ký tự nếu muốn đúng khuyến nghị (dài hơn vẫn render được nếu wrap đẹp).
- **Explainer**: chạy `validate-script.py --target 70-85` trước, rồi sync → lint/check → snapshot → gate A/B → `review-gate.py render` → gate C → copy byte-identical.
- **Mọi video**: gate A report phải regenerate sau lần sửa script/storyboard cuối cùng; warning phải trả bằng `--notes`, không im lặng; giữ "đóng băng input" sau stamp B.

## Format strategy (lưu 2026-10-23)

- **5 kit = 5 vertical template, không phải 5 format luân phiên.** Không xoay kit cho cùng chủ đề; chủ đề không khớp nghiệp vụ kit → custom format hoặc `ds-tao-video`, không ép kit sai (ví dụ 5G vs 6G không dùng farm/option-compare).
- Chưa có kit cho: so sánh 2 bên nhiều tiêu chí (Face-off), Myth vs Fact, tutorial/UI, case study, story/vlog. Đừng giả định đã có.
- Custom format = format card + data JSON + template Remotion + render/QC script + 3 still duyệt gu; effort 1–2 buổi/format; rủi ro là gu → duyệt bằng still + 10s proof + acceptance card 5 câu Có/Không; chưa productize thành kit khi chưa có 2–3 video chứng minh.
- Chi tiết: skill `~/.claude/skills/ds-agentvid-video/references/format-strategy.md` + [`FORMAT-STRATEGY.md`](FORMAT-STRATEGY.md).


## Custom format 03B (2026-10-23) — bài học render

- Remotion 4 render tĩnh: đặt `--video-bitrate=2M` (không kèm `--crf`) để QC không WARN bitrate; sau render chạy `loudnorm=I=-14:TP=-1.5` (copy video) để đạt −14 LUFS.
- Kiểm thứ tự cảnh bằng `select=eq(n,...)`; `-ss` trước `-i` có thể trả frame lệch.
- Caption Tahoma cắt ≤7 từ/cụm; SRT sinh từ cùng logic; voice VieNeu Hải Đăng, bed ambient CC0 tự soạn.
- Kết quả: Face-off 41.8s + Myth vs Fact 23.8s, QC 10/10 PASS; `custom-faceoff-proof-10s/out/{faceoff,mythfact}/`.

## 2026-10-30 — Nhánh Hypit (thử nghiệm, đã dừng) + bài học audio/pronunciation
- **Phát âm Wi-Fi:** VieNeu đọc "Wi-Fi" → "qui-phây" (sai) trong cả video đã publish. Chuẩn chốt (anh Long chọn 30/10): hiển thị `Wi-Fi`, chữ đưa cho TTS là **`wai-fai`**. Áp cho mọi kit có chữ Wi-Fi.
- **Hypit không sinh hình:** hình là code HTML/CSS/SVG do agent viết thành component; Hypit chỉ chụp DOM từng frame → animation frame-accurate, mượt. Ảnh/video thật vẫn lấy từ asset kit.
- **Audio:** không dùng `mix.m4a` (pre-master) cho bản dựng mới. Master kit: −14.1 LUFS / LRA 2.0; mix thô: −20.9 LUFS / LRA 19.8 (nghe nhỏ rồi to dần từ ~23s). Luôn loudnorm −14 LUFS + TP −2 dBTP.
