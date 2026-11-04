# BRIEF — Option compare 9:16 "Pixabay, Mixkit, YT Audio hay Freesound?"

- **Dự án:** `option-compare-music-sources-9x16` · **Skill:** `~/.claude/skills/agentvid-motion-option-compare-basic-9x16` v1.1.0 (Basic edition, look `crt-signal-hud`)
- **Ngày:** 2026-10-22 · **Builder:** `comic-builder` · **Reviewer độc lập:** `gate-reviewer` (stamp A/B/C)
- **Định dạng:** 1080×1920 (9:16), 30 fps, **40–56 s** (aim ~46–50 s), H.264 + AAC 48 kHz stereo, −14 LUFS ±1, true peak ≤ −1 dBTP.
- **Ngôn ngữ:** tiếng Việt · Voice VieNeu `Hải Đăng` (theme default), tempo 1.0, **1 take** · caption karaoke.

## 1. Mục tiêu

Video so sánh **4 nguồn nhạc/SFX free hay bị lẫn** — người xem thấy 4 cái tên quen nhưng không
biết khác nhau ở đâu và khi nào dùng cái nào. Kết thúc bằng câu chốt: **"Miễn phí không có nghĩa là
dùng được mọi nơi. Đọc giấy phép từng bài trước khi xuất."**

## 2. 4 lựa chọn (thứ tự bắt buộc — option 4 là "chỉ khi...")

| # | Tên | Định nghĩa ngắn | Điều kiện | Nguồn (đọc 22/10/2026) |
|---|---|---|---|---|
| 1 | PIXABAY | Kho nhạc miễn phí, dùng thương mại được, không bắt ghi công | Không đăng lại track như sản phẩm riêng | Pixabay Content License |
| 2 | MIXKIT | Kho nhạc free cho video, dùng thương mại được | Mỗi item một license riêng, đọc trước khi tải | Mixkit License |
| 3 | YT AUDIO | Thư viện nhạc miễn phí của YouTube, cho video YouTube | Một số track bắt buộc ghi công; phạm vi gắn YouTube | YouTube Help |
| 4 | FREESOUND | Thư viện SFX, mỗi file người dùng đóng góp | Mỗi file một license CC: CC0, CC-BY (ghi công), CC-BY-NC (không dùng thương mại) | Freesound FAQ |

Facts duy nhất: `agentvid-kits-2026-10/FACTS-option-compare-music-sources.md` → trace trong `data/facts.md`.
Không absolute ("tốt nhất/nhanh nhất/số 1/an toàn 100%/luôn luôn/không bao giờ"), không bịa quote, không logo bên thứ ba
(tên nguồn là text list vì video nói về chúng).

## 3. Cấu trúc 9 scene (bỏ teaser)

| # | Scene | Type | Nội dung |
|---|---|---|---|
| 1 | `s01-stack` | stack | 4 tên đổ lên stack + counter "4 NGUỒN" + stamp "DỄ CHỌN NHẦM" |
| 2 | `s02-pixabay` | option (opt 1) | Định nghĩa + 3 chip: không bắt ghi công / thương mại OK / không đăng lại |
| 3 | `s03-mixkit` | option (opt 2) | Free cho video + 3 chip: nhạc cho video / license riêng / đọc trước khi tải |
| 4 | `s04-ytaudio` | option (opt 3) | Thư viện YouTube + 2 chip: video YouTube / ghi công nếu cần |
| 5 | `s05-freesound` | option (opt 4) | Thư viện SFX + 3 chip: mỗi file một loại / CC-BY ghi công / CC-BY-NC tránh |
| 6 | `s06-pick` | pick | Bảng chọn nhanh: Pixabay / Mixkit / YT Audio / Freesound "?" |
| 7 | `s07-focus` | focus (opt 4) | Freesound lớn thành card: kicker "CHỈ KHI CẦN SFX LẺ" + 3 bullet |
| 8 | `s08-rule` | rule | "Miễn phí không có nghĩa là dùng được mọi nơi." + "Đọc giấy phép từng bài trước khi xuất." (dòng cuối accent) |
| 9 | `s09-outro` | outro | Wordmark AgentVid + "Lưu lại khi chọn nguồn nhạc." |

Ngân sách lời: **~187 âm tiết VI** (kit ≤190), mỗi dòng ≤18 âm tiết.

## 4. Audio & look

- **Bed bundled** `assets/audio/music/bgm-raw.mp3` (116.00 BPM, beat0 0.000, 63.49 s) — **không chạy** `generate-sfx-and-music`
  (`data/sfx.json` rỗng). SFX bundled: `sfx-glitch` mỗi cut, `sfx-stamp` từ "nhầm", `sfx-tick` ở 4 option scene.
- Music: 1 segment to `[0, N]`; `fadeOut.beat = N − 4` (N = duration × 116/60). Mix: nhạc **4–6 dB dưới voice**.
- Look CRT signal HUD: option n giữ đúng màu `--opt-n` throughout; glitch cut mỗi scene; caption karaoke tô màu option hiện tại.

## 5. Gate protocol

1. Gate A (`review-motion-script.py`) → `READY A/B` cho Lead, **không tự stamp/render**.
2. Reviewer `gate-reviewer` stamp A+B trên đúng file hiện tại.
3. Sau stamp: `review-ui.py --capture` (pinned hyperframes@0.8.75) → `render-and-verify.mjs --social --require-review` → `READY C`.
4. Reviewer stamp C trên MP4 + receipt; sau đó mới đóng gói `out/` (copy nguyên byte).
5. Sửa bất kỳ input nào sau stamp = stamp stale → review lại.

## 6. Tiêu chí xong

- 1080×1920, 30 fps, 40–56 s, −14 LUFS ±1, TP ≤ −1 dBTP, không black >0.2 s; last word ≤54 s.
- Mix 4–6 dB dưới voice; gate A/B/C pass do reviewer độc lập stamp; mọi claim trace `data/facts.md`.
- `out/`: master-9x16.mp4, master-9x16-social.mp4, poster.jpg (frame stack ~1.2 s), captions.srt, qc-report.txt, README.md.
