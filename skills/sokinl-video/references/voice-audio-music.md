# Voice, alignment, nhạc, mix, license

## 1. Voice (VieNeu local, free)

- Engine: `vieneu`, env `~/.agentvid/vieneu-env/bin/python` (setup một lần: `python <SKILL>/scripts/setup-vieneu.py [--align]`).
- Preset theo vùng (`node <SKILL>/scripts/new-project.mjs --list-voices`):
  - Bắc: Thanh Bình, Hải Đăng, Thiện Minh, Thiền Tâm Đức, Minh Đức / nữ: Ngọc Huyền, Trúc Ly, Mai Anh, Ngọc Linh, Đoan Trang.
  - Trung: Quang Sơn / Ngọc Trân.
  - Nam: Thái Sơn, Minh Triết, Đức Trí, Adam / Thùy Dung, Thục Đoan, Mỹ Duyên, Kim Thanh.
- Chọn giọng theo format: comic hype → nam năng lượng (`Thanh Bình`); option-compare/tech → `Hải Đăng`; farm → nữ ấm (`Ngọc Huyền`); explainer → không voice.
- `~/.agentvid/voice.json` có thể set default; flag `--voice`/`--region` trong `new-project.mjs` thắng file.
- **Một take cho cả script.** Không voice từng scene/không chạy song song. Script dài quá giới hạn 1 call của engine → rút; `--allow-multi-take` chỉ khi user yêu cầu bản dài.
- Ước lượng độ dài: tiếng Việt ~2.7–3.2 từ/s (VieNeu ~4.5 âm tiết/s ở estimate của explainer). Comic video 40–45 s ≈ 120–140 từ; option-compare ≤190 âm tiết cho video ≤52 s; explainer 70–90 s theo ngân sách text trên màn hình.

## 2. Alignment (word timings)

- `align: "auto"`: Soniox nếu có `SONIOX_API_KEY`, else faster-whisper local (đã cài model small/medium), else estimate.
- Mục tiêu: mỗi scene match ≥85%. Thấp hơn → xem `troubleshooting.md` (patch ASR prompt + sửa lời: bỏ tiểu từ cuối câu, viết acronym bằng tiếng Việt trong lời, giữ acronym trên chip/hình).
- Caption sinh từ timeline; kiểm token sequence khớp lời (gate C / review).
- Câu đầu cue âm (−0.07 s) khi xuất SRT → clamp về 0.

## 3. Nhạc — chọn nguồn

| Tình huống | Cách làm |
|---|---|
| Kit bundled bed (option-compare 116 BPM; explainer lo-fi) | dùng luôn, ghi license/nguồn trong README |
| Tech brief | `scripts/compose-synth-music.mjs` — synth CC0 tự soạn trong kit |
| Comic hype (mặc định cần ElevenLabs/multix) | thay bằng bộ CC0 trong skill: `scripts/make-cc0-music.py`; hoặc track có license |
| Farm | track có license (không dùng AI/CC mơ hồ cho video bán hàng) |
| Muốn track người dùng | `--bgm <file>` (explainer) / copy `bgm-raw.mp3` (motion) |

Nguyên tắc license: chỉ dùng nhạc/SFX có license rõ ràng; ghi `MUSIC-LICENSE.md`/README; không sample/AI service không rõ quyền; nhạc có lời không đặt dưới voice.

## 4. Bộ CC0 110 BPM (skill này)

`scripts/make-cc0-music.py` — tự soạn 100% numpy/scipy, deterministic, CC0 1.0:

```bash
cd "<project>"
$HOME/.agentvid/py/bin/python3 ~/.claude/skills/sokinl-video/scripts/make-cc0-music.py --only music
$HOME/.agentvid/py/bin/python3 ~/.claude/skills/sokinl-video/scripts/make-cc0-music.py --only sfx
# hoặc copy output đã có sẵn từ một project trước
```

- `music/bgm-raw.mp3`: 110.0 BPM, beat0 = 0.000 s, 30 bars = **65.4545 s**; intro bars 1–8, build 9–16, **DROP bar 17 = 34.909 s (beat 64)**, drop 17–26, outro 27–30; −16.4 LUFS, TP −6.1 dBFS.
- `sfx/`: 9 file đúng id comic: `scratch`0.7, `punch`0.6, `boom`1.8, `page`0.6, `glitch`1.0, `swing`0.8, `shimmer`1.4, `pop`0.5, `stamp`0.5 (s).
- `--bars 40` cho bản 87.27 s nếu cần dài.
- Trong `data/music-arrangement.json` dùng **bpm: 110.0, beat0: 0.0** (không dùng số fit 109.98).
- License: `licenses/CC0-audio.md` — không sample/loop/preset/AI service, không vocal.

## 5. Mix & loudness

| Kit | Target |
|---|---|
| motion (farm/tech/comic/option) | render-and-verify: 1080×1920, 30 fps, −14 LUFS ±1, TP ≤ −1 dBTP, black ≤0.2 s; nhạc **4–6 dB dưới voice** ở busy section |
| explainer music-only | kit loudnorm bed I≈−17 → video ≈−16.6 LUFS; chấp nhận waiver có ghi chú (TP −1.4 an toàn); muốn −14 phải tăng gain+limiter trước sync và review lại |

- Chỉnh `musicDb` trong `timeline-config.json`: +1 dB = nhạc to hơn 1 dB; đo bằng `measure-mix-balance.py` và lặp tới khi busy section 4–6 dB.
- `render-and-verify` tự kiểm và fail nếu lệch; explainer phải tự ghi số đo + waiver vào qc-report.
- `out/master-9x16-social.mp4` (motion) nhẹ hơn để upload; master giữ chất lượng cao.

## 6. Bảng license nguồn nhạc/SFX (đã kiểm 2026-10-22)

| Nguồn | License / điều kiện chính | URL |
|---|---|---|
| Pixabay Music | Pixabay Content License: free, thương mại được, không bắt credit; **không bán/phát hành lại track** | pixabay.com/service/license-summary/ |
| YouTube Audio Library | Free cho video YouTube; **một số track cần credit**; không phát hành lại | support.google.com/youtube/answer/3376882 |
| Mixkit (music/SFX) | Mixkit Free License theo item: dùng trong video kể cả thương mại; **không bán/phát hành lại**; đọc license item | mixkit.co/license/ |
| Jamendo | Nhiều CC; **lọc track cho phép thương mại** (CC-BY/CC-BY-SA), tránh NC; có track phải mua license | jamendo.com |
| Bensound | **Free License with Attribution**: video online phát miễn phí + credit chèn đúng 1 lần/video; **quảng cáo trả phí cần license trả phí** | bensound.com/faq |
| BigSoundBank | CC0 1.0 / public domain: thương mại tự do, credit khuyến khích | bigsoundbank.com/licences.html |
| 99Sounds | Royalty-free cá nhân + thương mại; **không bán/phát hành lại** file gốc; credit không bắt buộc | 99sounds.org/license/ |
| Freesound | **Mỗi file một license** (CC0/CC-BY/CC-BY-NC); NC không dùng thương mại; CC-BY phải credit | freesound.org/help/faq/ |

Quy tắc nói trên hình/voice: "miễn phí" đúng cho cả 9 nguồn, nhưng **không** nói "9/9 dùng thương mại tự do"; câu chốt an toàn: **"Miễn phí — đọc giấy phép từng bài trước khi xuất."**
