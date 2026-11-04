# AUDIO REPORT — TỪ VƯỢN ĐẾN NGƯỜI (10:00)

Generated: 2026-10-27T06:34:37.294Z · verdict: **PASS** (31/31 checks)

## Measured
| Item | Value |
|---|---|
| Voice take | 527.07 s · 3.057 syl/s · 1611 syllables · single-take |
| TTS speed | 144.4 s machine (0.274x realtime), model load 6.8 s |
| Align | 1531 ASR words vs 1663 expected parts · exact 82.80% · spelled-number artifacts 164 · coverage adj. 95.16% |
| Align per segment | intro 97.7% · ch1 93.7% · ch2 93.4% · ch3 96.9% · ch4 94.5% · ch5 96.4% · ch6 92.5% · ch7 97.1% · outro 97.9% |
| Segment rates | intro 3.06 syl/s · ch1 3.03 syl/s · ch2 3.05 syl/s · ch3 3.07 syl/s · ch4 2.98 syl/s · ch5 3.10 syl/s · ch6 3.01 syl/s · ch7 3.14 syl/s · outro 3.18 syl/s |
| Timeline | 11 segments · 18000 frames = 600.000 s · 16299 voiced frames |
| Frames by kind | intro 470 · title 840 · chapter 15368 · outro 461 · credits 861 |
| Captions | 1611 words · 173 lines · max line 44 chars |
| Sync test | 10/12 hits within 300 ms (mean |offset| 160 ms) · normal words 8/9 · number tokens 2/3 |
| Master | 600.000 s · 48000 Hz · 2 ch · pcm_s24le |
| Loudness | -15.99 LUFS · TP -1.70 dBTP · LRA 5.00 · sample peak n/a |

## Checks
| Check | Result | Detail |
|---|---|---|
| timeline.json readable | PASS | /Users/luongthanhvanlong/Documents/VScode/Content Creater/human-evolution-10min/data/timeline.json |
| captions.json readable | PASS | 1611 words / 173 lines |
| script.json readable | PASS | 1611 narration tokens |
| timeline segment count = 11 | PASS | 11 segments |
| timeline totalFrames = 18000 | PASS | sum=18000, declared=18000 |
| timeline segments contiguous from frame 0 | PASS | last frame 18000 |
| chapter/intro frame rules + voice files | PASS | all voice files match their cut durations |
| every voiced segment has audio | PASS | 9 voiced segments |
| music bed declared | PASS | assets/audio/music/bgm.wav fadeIn=3s fadeOut=5s |
| all sfx cue files exist | PASS | 36 cues, 0 missing |
| master exists | PASS | /Users/luongthanhvanlong/Documents/VScode/Content Creater/human-evolution-10min/assets/audio/mix/master.wav (600.0000 s, 48000 Hz, 2 ch, pcm_s24le) |
| master duration = 600.0 +/- 0.1 s | PASS | 600.0000 s |
| master 48 kHz stereo | PASS | 48000 Hz / 2 ch |
| master loudness -16 +/- 1 LUFS | PASS | -15.99 LUFS (LRA 5.00) |
| master true peak <= -1.5 dBTP | PASS | -1.70 dBTP |
| master has no clipped samples | PASS | sample peak n/a |
| caption words count vs script +/-2% | PASS | 1611 words vs 1611 script tokens (0.00%) |
| caption words monotonic in 0..600 s | PASS | 1611 words, last e=570.47 |
| caption words non-overlapping | PASS | 0 overlaps |
| caption words lowercase, no punctuation | PASS | 0 bad words |
| caption lines <= 44 chars | PASS | 173 lines |
| caption lines non-overlapping | PASS | 0 overlaps |
| every caption line has words | PASS | 0 empty lines |
| captions cover all 9 voiced segments | PASS | 9 segments in words; 173 lines with seg |
| TTS take: 48 kHz mono, one take | PASS | 527.1 s, 3.06 syl/s, 1611 syllables, single-take |
| alignment exact token match >= 80% | PASS | 82.80% exact (1377/1663) |
| alignment coverage after spelled-number artifacts >= 95% | PASS | 95.16% (exact + 164 spelled-number tokens whisper rendered as digits; 1531 ASR words) |
| every segment number-aware coverage >= 85% | PASS | 9 segments, min 92.52% |
| every segment kept >= 75% of its words in ASR (catches bad cuts) | PASS | 9 segments, min 79.43% |
| sync: >=75% of sampled words land within 300 ms | PASS | 10/12 hits (83.3%), mean \|offset\| 160 ms, max 250 ms |
| sync: normal-word hits >= 80% | PASS | 8/9 normal words (88.9%), number tokens 2/3 |

## Notes
- segments: intro@0+470, title@470+840, ch1@1310+2099, ch2@3409+2144, ch3@5553+2249, ch4@7802+2448, ch5@10250+2210, ch6@12460+2192, ch7@14652+2026, outro@16678+461, credits@17139+861
- frames by kind: {"intro":470,"title":840,"chapter":15368,"outro":461,"credits":861}
- take: 527.1 s, 3.06 syl/s, synth 144 s machine (0.27x realtime)
- align: exact 82.80% · coverage adj. 95.16% · 164 spelled-number artifacts · 1531 ASR words / 1663 parts
- segments (exact match / rate): intro 97.7% / 3.06 syl/s · ch1 93.7% / 3.03 syl/s · ch2 93.4% / 3.05 syl/s · ch3 96.9% / 3.07 syl/s · ch4 94.5% / 2.98 syl/s · ch5 96.4% / 3.10 syl/s · ch6 92.5% / 3.01 syl/s · ch7 97.1% / 3.14 syl/s · outro 97.9% / 3.18 syl/s
- sync test (12 words from ch1/ch4/ch7, whisper small): 10 hits, mean |offset| 160 ms, tolerance 300 ms
