# Music & SFX license — CC0 1.0 Universal (public domain dedication)

All audio in this directory — the music bed `music/bgm-raw.mp3` and the nine SFX
`sfx/{scratch,punch,boom,page,glitch,swing,shimmer,pop,stamp}.mp3` — was
**self-authored and synthesised 100% from scratch** by the accompanying generator
[`make-music.py`](make-music.py) (Python + numpy/scipy):

- percussion, 808 sub, brass/orchestral stabs, pads, arps, risers, scratches,
  vinyl crackle and all nine SFX are generated with additive oscillators,
  shaped/filtered noise, sine pitch sweeps, synthetic convolution reverb and
  bus processing written for this project;
- **no third-party recordings or samples** (no sample packs, no loops, no
  presets, no stock audio, no vinyl rips);
- **no AI music generation service** was used (no ElevenLabs, Suno, Udio, Mubert,
  AIVA, Stable Audio or similar) — every sample value comes from fixed arithmetic
  and seeded numpy random generators in `make-music.py`;
- **no vocals, lyrics, speech or field recordings**;
- no font, artwork or other asset is embedded in the audio files.

The author dedicates this work to the **public domain** under the
**Creative Commons CC0 1.0 Universal** dedication
(https://creativecommons.org/publicdomain/zero/1.0/). To the extent possible
under law, all copyright and related rights are waived. You may copy, modify,
remix, distribute and use it commercially, including in monetised videos and
paid advertising, **without attribution or any license fee**.

Re-running the generator reproduces the same audio deterministically from the
fixed seeds (`MUSIC_SEED = 20261022`, `SFX_SEED = 777001`); the shipped MP3
sha256 hashes are recorded in [`README.md`](README.md).

Generated: 2026-10-22 · Generator: `make-music.py` (Python 3.12, numpy/scipy,
FFmpeg libmp3lame 320 kbps CBR).
