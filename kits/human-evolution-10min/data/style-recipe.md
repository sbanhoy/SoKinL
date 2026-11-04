# STYLE RECIPE — Discovery 16:9 "Từ vượn đến người"
Phiên bản: 2026-10-27 · media-scout · nguồn trích: lemo-opuscar (MIT © 2026 LemoLab), video-shotcraft (Apache-2.0 © 2026 Vincentwei1021),
mg-styles-15 (MIT © 2026 Vincentwei1021), printfilm (MIT © 2026 PRINTFILM), anatomy (MIT © 2026 Ryan).
Dùng kèm: `brief.md §4` (Bible gốc) · `CONTRACTS.md §4` · component trong `src/vendor/`.

## 1. Dịch look từ 6 style gốc sang phim ta
| Style gốc (lemo) | Lấy gì | Bỏ gì | Dùng ở đâu |
|---|---|---|---|
| `archive-lighttable` | nhãn catalogue (mã + ngày + tên), crop mark 4 góc, scanline + paper tooth rất nhẹ, kính lúp 2,5× cho chi tiết | bàn sáng trắng, "negative→positive", tông bạc | shot hiện vật: hộp sọ, công cụ, hóa thạch (ArchiveLighttable) |
| `newsreel` | "gate" 1,37:1 bo góc 26px + rule kem 2px; card địa danh · ngày; gate weave/flicker ở mức ≤0,3% | giọng announcer, fanfare, sepia, tốc độ newsreel | title sequence (montage ảnh cổ), tuỳ chọn cho ch1 |
| `kino-montage` | type = kết cấu (band ngang, số lớn), một màu nhấn duy nhất, nhịp cắt theo beat | nền giấy in 2 tông, đỏ constructivist toàn phim, cắt-out người | chapter card (số chương + band), title card cuối |
| `halftone-dossier` | paper mottling rất nhẹ + stamp/era mark cho chapter card | halftone dots trên ảnh chính, cao su stamp lặp | chapter card, credits (không dùng cho ảnh tư liệu) |
| `engraving` | tone bằng nét (line-density), plate mark + ruled border, số liệu kiểu bản khắc | màu nước, burin/copper, hatching toàn khung | timeline scene, diagram so sánh hộp sọ, số liệu |
| `visual-investigation` | evidence frame: cắt cứng, panel 1px, một finding/layout, readout lớn, annotate chỉ đường kẻ + 1 nhãn, uncertainty (`≈`, *schematic*) | nền xám phẳng làm toàn phim, "news package" | map scene, timeline, callout, chapter có số liệu |

Nguyên tắc chung rút ra: **vật thật là trung tâm** — không vẽ lại ảnh tư liệu, không filter vintage/sepia; tuổi nằm ở vật, không ở grade.

## 2. Palette (chốt theo brief §4.1, không tự thêm màu)
| Token | Hex | Dùng |
|---|---|---|
`--bg` | `#0B0E0F` | nền than chì toàn phim, matte chapter card |
`--ink` | `#EDE6D6` | chữ chính, nhãn, rule |
`--amber` | `#C9A227` | rule, số chương, crop mark, marker timeline, nhãn phụ |
`--moss` | `#2F4547` | shadow teal trong grade, band phụ, panel |
`--accent` | `#FFC21A` | CHỈ watermark/karaoke active/HUD lock/giá trị nhấn (1 tín hiệu duy nhất) |
`--signal-2` (tuỳ chọn) | `#FF5A1F` | chỉ cho "sai/nguy hiểm/so sánh thua" — tối đa 2 shot/ phim, không dùng trang trí |

Luật: một khung hình **chỉ một màu nhấn**; nhãn trên ảnh sáng dùng ink tối, trên ảnh tối dùng ink ngà; không màu trên màu.

## 3. Typography
- Serif tiêu đề: **Playfair Display** (fallback Cormorant Garamond) — title, chapter title, câu trích.
- Sans nhãn: **Be Vietnam Pro** (fallback Oswald in hoa) — nhãn nhỏ, letter-spacing +0,16–0,22em, uppercase.
- Mono dữ liệu: **JetBrains Mono** — mã catalogue, tọa độ, niên đại, số liệu (`≈ 7 TRIỆU NĂM`).
- Cỡ tham chiếu 1920×1080: era label 26–30; location 20–22; source line 17–19 @40% opacity; chapter title 96–132; chapter number 200–280; title sequence 120–180; caption khoa học 22–26 mono.
- Tiếng Việt: line-height ≥ 1,05 cho chữ lớn; wrapper chữ động phải chừa 0,16em trên/dưới để dấu (ế/ữ/ộ) không bị cắt (đã xử lý trong `KineticType.jsx`).
- Không dùng font hệ thống; font phải có subset tiếng Việt (5 font trong CONTRACTS §0).

## 4. Texture stack (thứ tự lớp — rẻ, không file nặng)
1. **Ảnh** — grade: `saturate(0.78–0.85) contrast(1.04–1.07) brightness(0.96–1.0) sepia(0.04–0.08)`; highlight ấm + shadow teal nhẹ (brief §4.1).
2. **Scanline tư liệu** — `repeating-linear-gradient(180deg, rgba(0,0,0,.16) 0 1px, rgba(255,255,255,.015) 1px 3px)` @opacity 0,5 — chỉ cho shot "archival plate", KHÔNG cho map/timeline.
3. **Paper tooth** — SVG `feTurbulence baseFrequency=0.82 numOctaves=2` 240×240 data-URI, `mix-blend-mode: overlay` @opacity 0,05 (xem `ArchiveLighttable.jsx`).
4. **Vignette** — radial 78%×74%: trong 42% → 0, ngoài 100% → 0,42 (brief 18–26% tối hơn cho shot điện ảnh).
5. **Grain 35mm** — render-dev tự phủ (6–10%) toàn phim; vendor không thêm để tránh cộng dồn.
6. **Letterbox 2.39:1** — chỉ shot "điện ảnh" (tối đa 6 shot/ phim), không dùng cho chapter card/map.

## 5. Camera & motion (khớp `cameraPresets.js`)
| Camera | 0% → 100% (shot 8 s) | Dùng cho |
---|---|---|
`push-in` | scale 1,00→1,08 | hộp sọ, công cụ, chi tiết "đi vào" |
`pull-out` | 1,09→1,00 | mở cảnh, kết chương, hé lộ bối cảnh |
`pan-left` | tx +2,8%→−2,8% | hành trình, dãy chứng cứ, hang dài |
`pan-right` | tx −2,8%→+2,8% | mở rộng không gian, lối đi |
`tilt-up` | ty +2,2%→−2,2% | tượng/cột/khung cảnh cao |
`tilt-down` | ty −2,2%→+2,2% | từ trời xuống đất, từ não xuống tay |
`slow-pan` | 1,04→1,09 + chéo 1,8% | ảnh phục dựng, chân dung, ảnh dài |

- Tốc độ Ken Burns cố định theo thời gian: shot 4 s đi nửa quãng 8 s (`cameraAt` đã chuẩn hoá) → không shot nào "bay" nhanh gấp đôi shot khác.
- **Không** whip-pan, không overshoot camera, không zoom >1,14 trong 1 shot 6 s.
- Cắt: ưu tiên hard cut ± khe nói + whoosh (-7 dB); transition mềm 0,3–0,5 s chỉ khi đổi chương; chapter card 42 frame.
- Text motion: `rise` 16 frame/từ, stagger 4 frame, ease-out cubic; KHÔNG bounce (bauhaus rule). HUD lock 54 frame (fly 12 → shrink 8–30 → lock 36 → label 38–48). Callout: dot 5f → leader 14f → plate 18–22f → sub 22–28f.
- Đếm số liệu (count-up) khớp với audio (visual-investigation rule): mỗi ký tự số đổi đúng lúc giọng đọc tới, không chạy quá 90 frame.

## 6. Layout grammar
- Lề an toàn 64–96 px; karaoke ở dải dưới (khoảng y 950–1030), **không** đặt nhãn/readout trong dải này.
- Overlay hệ thống (brief §4.1): era góc trái trên (y≈64), location ngay dưới, source line góc trái dưới 6 s đầu mỗi ảnh, watermark góc phải dưới 28 px @55%.
- Callout: leader ≤ 1/6 khung; plate không che mặt/hộp sọ; mỗi shot tối đa 1 callout; callout thứ 2 phải ở nửa khung còn lại.
- Compare: chia 2 nửa bằng rule 1px `--amber` @30%, nhãn mono 2 bên, số liệu (thể tích sọ) ở giữa dưới dạng readout lớn; **cùng độ phóng đại** cho 2 ảnh (so sánh trung thực).
- Map: nền tối + grid graticule (`GridWireframe` guides="graticule"), route nét 2–3px `--amber`, điểm sáng `--accent`; 1 route animate/lần, nhãn năm mono; HUD lock đúng 1–2 lần/phim.
- Timeline: ngang, trục mảnh, 5–7 marker; marker đã qua = ink, chưa tới = ink@35%; số năm mono; không gradient cầu vồng.
- Chapter card: full-bleed tối, band hổ phách mảnh, số chương serif cực lớn (bleed lề trái), title serif, era + location mono; 1,4 s.

## 7. Map component → scene (render-dev dùng trực tiếp)
| Scene | Component | Ghi chú |
|---|---|---|
Shot ảnh | `CameraPushZoom` (`src/vendor/`) | truyền `filter` grade; `focus` theo hộp sọ/mặt |
Shot hiện vật | `ArchiveLighttable` | `record={{code,date,title,source}}`; `loupe` tuỳ chọn |
Callout tên khoa học | `FeatureCallout` | `code="FIG. 02"`, `sub` Latin + niên đại |
Map | `GridWireframe` + `HUDTargetLock` | graticule trước, lock 1–2 lần, `MapReticle` cho điểm |
Timeline | `GridWireframe guides="golden"` (tuỳ chọn) + `FeatureCallout` | 2D tự dựng, anatomy chỉ là phương án phụ |
Chapter card | `ChapterNumber` + `KineticType` + band | số serif, title rise, era mono |
Title sequence | `KineticType` (`rise`/`blur`) + montage `CameraPushZoom` | 20–24 s, chữ "7 TRIỆU NĂM" → "TỪ VƯỢN ĐẾN NGƯỜI" |

## 8. Pitfall (từ 6 STYLE.md gốc)
- Không "restore/colourise" ảnh cổ, không sepia, không halftone lên ảnh chính (vintage creep).
- Ảnh scan yếu: giới hạn phóng ≤1,5 screen px / scan px (không zoom quá tay làm vỡ hạt).
- Nhãn phải đứng yên đủ lâu để đọc: hold ≥1,6 s mỗi plate (hoặc lock camera trong lúc plate hiện).
- Không "slide hàng loạt": mỗi chapter card có 1 hành động chính (số bung hoặc band quét), không cả hai.
- Không dùng quá 2 HUD lock/ phim; 2 lần lock phải ở 2 địa danh khác nhau.
- Nhãn tiếng Việt dài hơn tiếng Anh ~15%: đặt `maxWidth` và test render trước khi chốt.

## 9. Attribution (bắt buộc giữ trong header file)
- video-shotcraft — Apache-2.0 © 2026 Vincentwei1021 → CameraPushZoom/FeatureCallout/HUDTargetLock/GridWireframe.
- mg-styles-15 — MIT © 2026 Vincentwei1021 → KineticType/ChapterNumber.
- printfilm — MIT © 2026 PRINTFILM → cameraPresets (lexicon + grammar).
- lemo-opuscar — MIT © 2026 LemoLab → ArchiveLighttable + recipe này.
- anatomy — MIT © 2026 Ryan → anatomy-sample.svg (tuỳ chọn, không bắt buộc trong phim).
