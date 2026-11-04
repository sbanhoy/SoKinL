# SHOTLIST — Option compare 9:16 "CapCut, Premiere, After Effects hay AI agent?"

Timing thật từ `build-timeline` (bed 116 BPM, voice take 46.83 s, video 50.17 s).
Look `crt-signal-hud`: HUD y 372–415, stage y 440–1400, captions y 1440–1620, text x 80–900.
Màu option theo index: 1 mint (CapCut) · 2 blue (Premiere) · 3 magenta (After FX) · 4 tangerine (AI Agent).

| # | Scene id | Type | Thời gian | Hình (visual) | Chữ trên hình | SFX |
|---|---|---|---|---|---|---|
| 1 | `s01-stack` | stack | 0.00–4.66 s | 4 label đổ lên stack nghiêng, counter "4 CÁCH", stamp đỏ slam | `CAPCUT` `PREMIERE` `AFTER FX` `AI AGENT` · `DỄ CHỌN NHẦM` | sfx-stamp từ "nhầm" |
| 2 | `s02-capcut` | option 1 | 4.66–9.83 s | Accordion: cột CapCut mở, icon smartphone, 3 chip | `ĐIỆN THOẠI` `TEMPLATE CÓ SẴN` `BẢN FREE CƠ BẢN` | glitch cut + tick |
| 3 | `s03-premiere` | option 2 | 9.83–15.52 s | Cột morph sang Premiere, icon laptop | `TIMELINE MẠNH` `AUDIO, CHỈNH MÀU` `THUÊ BAO ADOBE` | glitch + tick |
| 4 | `s04-after` | option 3 | 15.52–20.69 s | Cột morph sang After FX, icon sliders | `CHUYỂN ĐỘNG, VFX` `KHÔNG PHẢI CẮT DỰNG` `THUÊ BAO ADOBE` | glitch + tick |
| 5 | `s05-ai` | option 4 | 20.69–26.90 s | Cột morph sang AI Agent, icon bot | `TỪ MÔ TẢ` `VOICE + PHỤ ĐỀ` `THEO TEMPLATE` | glitch + tick |
| 6 | `s06-pick` | pick | 26.90–33.10 s | Bảng chọn nhanh: tag màu option + đáp án type-wipe; hàng 4 "?" | `CHỌN NHANH` · `CẮT NHANH TRÊN ĐIỆN THOẠI` · `VIDEO DÀI, NHIỀU LỚP` · `HIỆU ỨNG, CHUYỂN ĐỘNG` · `?` | glitch |
| 7 | `s07-focus` | focus 4 | 33.10–39.31 s | AI Agent thành card glowing, các hàng khác thu nhỏ mờ, kicker glitch | `CÒN AI AGENT?` · `CHỈ KHI CẦN HÀNG LOẠT` · `CÙNG MẪU, NHIỀU CHỦ ĐỀ` `KHÔNG CẦN CHỈNH TỪNG KHUNG` `CHẤP NHẬN CHẤT LƯỢNG THEO MẪU` | glitch |
| 8 | `s08-rule` | rule | 39.31–45.00 s | Card rule of thumb, dấu " mở, 3 dòng nặng, dòng cuối màu opt 4 | `Không có công cụ nào hợp mọi việc.` / `Chọn theo việc, không theo tên.` / `Việc lặp lại thì giao cho agent.` | glitch |
| 9 | `s09-outro` | outro | 45.00–50.17 s | Wordmark AgentVid + episode line, nền tối dần | `AGENTVID` · `Lưu lại khi chọn công cụ.` | glitch |

## Ghi chú dựng

- Mỗi cut có flash + RGB split + slice offsets (engine); glitch chỉ lúc cut, không glitch trên frame đứng.
- Chip/answer reveal rơi trên **từ được nói** (anchors trong `data/storyboard.json`); build-timeline dry: 0 warning, "all anchors spoken".
- Rule card là rule of thumb tự viết (không quote, không `source` label); dòng cuối accent màu option 4.
- Không teaser (9 scene); không giá, không logo CapCut/Adobe trên hình; caption không vào caption band (y 1440–1620).
- Voice align 100% cả 9 scene (tên tiếng Anh giữ trong caption; ASR có prompt từng scene).
