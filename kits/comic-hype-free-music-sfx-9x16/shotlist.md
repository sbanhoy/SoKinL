# SHOTLIST — Comic hype 9:16 "9 KHO NHẠC & SFX MIỄN PHÍ"

Scene timing do `build-timeline` sinh từ voice + beat grid 110 BPM; bảng dưới là thứ tự và nội dung.
Voice = VieNeu `Thanh Bình` (VI), caption karaoke tiếng Việt, SFX theo `data/cues.json`.

| # | Scene id | Type | Hình (visual) | Chữ trên hình | Voice (VI) | SFX |
|---|---|---|---|---|---|---|
| 1 | `s01-cover` | cover | Bìa comic: strip "AGENTVID COMICS / SỐ #01", logo trên starburst, title Anton 3 dòng, nền night + skyline | `9 KHO NHẠC` · `SFX cho video ngắn!` · tag `9 NGUỒN` | "Chín kho nhạc, hiệu ứng miễn phí!" / "Dành cho người làm video ngắn!" | scratch (abs 0.05) + punch (0.35) |
| 2 | `s02-stats` | stats | 2 panel số đếm (5 / 4), universe cyan, headline "9 NGUỒN" | `TỔNG CỘNG` · `9 NGUỒN` · `5 KHO NHẠC NỀN` · `4 KHO SFX` | "Chín nguồn, chia làm hai nhóm." / "Năm kho nhạc, bốn kho hiệu ứng." | pop (0.1) |
| 3 | `s03-music` | power + list | Kicker "Siêu năng lực #01", headline "KHO NHẠC", panel list 5 dòng, universe sun | `Pixabay` · `YouTube Audio Library` · `Mixkit` · `Jamendo` · `Bensound` | "Siêu năng lực một: năm kho nhạc nền." / tên 5 kho / "Nghe thử rồi tải về." | page (0) |
| 4 | `s04-sfx` | power + list | Kicker "Siêu năng lực #02", headline "KHO SFX", panel list 4 dòng, universe punk | `Mixkit SFX` · `BigSoundBank` · `99Sounds` · `Freesound` | "Siêu năng lực hai: bốn kho hiệu ứng." / tên 4 kho / "Cần tiếng gì, tìm tiếng đó." | glitch (0) |
| 5 | `s05-statement` | statement | Starburst nổ trên **drop nhạc**, chữ khổng lồ, universe red, shake + flash | `HẾT MÒ!` · sub `Đọc giấy phép từng bài trước khi xuất` | "Hết mò!" / "Miễn phí, nhưng nhớ đọc giấy phép từng bài." | boom (0) |
| 6 | `s06-check` | power + stamp | Kicker "TRƯỚC KHI XUẤT", headline "GIẤY PHÉP", panel stamp 3 dòng + dấu "KIỂM TRA!" đóng lên panel | `Mỗi nơi một kiểu` · 3 dòng nhắc giấy phép | "Trước khi xuất: kiểm giấy phép." / "Mỗi nơi một điều kiện. Ghi credit nếu cần." / "Chạy quảng cáo trả phí? Xem lại giấy phép." | stamp (0.6) |
| 7 | `s07-outro` | outro | Nền night calm, logo AgentVid trôi, line Anton lớn + CTA, fade out | `LƯU LẠI ĐỂ DÙNG` · `Ebook tổng hợp ở bài viết của team` | "Lưu lại để dùng." / "Ebook tổng hợp ở bài viết của team." | shimmer (0.8) |

## Ghi chú dựng

- Cut scene rơi trên beat; reveal chữ rơi trên **từ được nói** (anchors trong `data/storyboard.json`).
- Statement ("HẾT MÒ!") neo vào **beat drop** của nhạc qua `data/timeline-config.json` (`anchors` + `drops`).
- Không logo/nhân vật bên thứ ba; tên kho chỉ là chữ, đúng facts.
- "Miễn phí" luôn đi kèm "đọc giấy phép từng bài" (statement + scene 6 + README).
