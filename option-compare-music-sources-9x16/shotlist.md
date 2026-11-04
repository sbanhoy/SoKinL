# SHOTLIST — Option compare 9:16 "Pixabay, Mixkit, YT Audio hay Freesound?"

Scene timing do `build-timeline` sinh từ voice + bed 116 BPM (sẽ điền giây sau khi build).
Look `crt-signal-hud`: HUD y 372–415, stage y 440–1400, captions y 1440–1620, text x 80–900.
Option n giữ màu `--opt-n`: 1 mint · 2 blue · 3 magenta · 4 tangerine.

| # | Scene id | Type | Hình (visual) | Chữ trên hình | Voice (VI) | SFX |
|---|---|---|---|---|---|---|
| 1 | `s01-stack` | stack | 4 label đổ lên stack nghiêng, counter "4 NGUỒN" đếm lên, stamp đỏ "DỄ CHỌN NHẦM" slam | `PIXABAY` `MIXKIT` `YT AUDIO` `FREESOUND` · `DỄ CHỌN NHẦM` | "Pixabay, Mixkit, YouTube Audio, Freesound: bốn nguồn dễ chọn nhầm." | sfx-stamp từ "nhầm" |
| 2 | `s02-pixabay` | option 1 | Accordion: cột 1 mở rộng, icon globe, name PIXABAY, 3 chip | `KHÔNG BẮT GHI CÔNG` `THƯƠNG MẠI OK` `KHÔNG ĐĂNG LẠI` | "Pixabay: nhạc miễn phí, thương mại được, không bắt ghi công." / "Chỉ đừng đăng lại track như sản phẩm riêng." | sfx-glitch cut + sfx-tick |
| 3 | `s03-mixkit` | option 2 | Cột morph sang opt 2, icon layers | `NHẠC CHO VIDEO` `LICENSE RIÊNG` `ĐỌC TRƯỚC KHI TẢI` | "Mixkit: nhạc free cho video, thương mại được." / "Nhưng mỗi item một license, đọc trước khi tải." | sfx-glitch + sfx-tick |
| 4 | `s04-ytaudio` | option 3 | Cột morph sang opt 3, icon smartphone | `VIDEO YOUTUBE` `GHI CÔNG NẾU CẦN` | "YouTube Audio: nhạc miễn phí cho video YouTube." / "Có track bắt buộc ghi công; phạm vi là YouTube." | sfx-glitch + sfx-tick |
| 5 | `s05-freesound` | option 4 | Cột morph sang opt 4, icon search, 3 chip về license CC | `MỖI FILE MỘT LOẠI` `CC-BY GHI CÔNG` `CC-BY-NC TRÁNH` | "Freesound: thư viện SFX, mỗi file người dùng đóng góp." / "Mỗi file một loại giấy phép CC." / "CC-BY ghi công; CC-BY-NC không dùng thương mại." | sfx-glitch + sfx-tick |
| 6 | `s06-pick` | pick | Bảng 4 hàng: tag màu option + đáp án gõ chữ; hàng 4 = "?" | `CHỌN NHANH` · `NHẠC NỀN, DÙNG THƯƠNG MẠI` · `NHẠC FREE, KHÔNG CẦN CREDIT` · `VIDEO ĐĂNG TRÊN YOUTUBE` · `?` | "Chọn nhanh nhé." / "Nhạc thương mại: Pixabay." / "Nhạc free: Mixkit. Video YouTube: YT Audio." / "Còn Freesound?" | sfx-glitch |
| 7 | `s07-focus` | focus | Freesound lớn thành card glowing, các hàng khác thu nhỏ mờ, kicker glitch | `CHỈ KHI CẦN SFX LẺ` · `CẦN ĐÚNG MỘT TIẾNG ĐỘNG LẠ` `CHỊU ĐỌC LICENSE TỪNG FILE` `LỌC FILE TRƯỚC KHI TẢI` | "Freesound chỉ khi cần một tiếng động lạ." / "Và chịu đọc license từng file." / "Lọc file trước khi tải." | sfx-glitch |
| 8 | `s08-rule` | rule | Card rule of thumb: dấu " mở đầu, 2 dòng nặng, dòng cuối màu opt 4, giữ ≥2 s | `Miễn phí không có nghĩa là dùng được mọi nơi.` / `Đọc giấy phép từng bài trước khi xuất.` | "Miễn phí không có nghĩa là dùng được mọi nơi." / "Đọc giấy phép từng bài trước khi xuất." | sfx-glitch |
| 9 | `s09-outro` | outro | Wordmark AgentVid + episode line, nền tối dần | `AGENTVID` · `Lưu lại khi chọn nguồn nhạc.` | "Lưu lại để dùng nhé." | sfx-glitch |

## Ghi chú dựng

- Mỗi cut có flash + RGB split + slice offsets (engine tự chạy); glitch chỉ lúc cut, không glitch trên frame đứng.
- Chip/answer reveal rơi trên **từ được nói** (anchors trong `data/storyboard.json`).
- Rule card là rule of thumb tự viết (không phải quote, không `source` label); dòng cuối accent màu option 4.
- Không teaser (cắt cho gọn) → 9 scene; caption không vào caption band (y 1440–1620).
