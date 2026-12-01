# gu-kit — bộ khung cảnh Remotion theo Rule Book 1.1

Viết: Fable 5.2, 16–17/11/2026. Bản nguồn: PC `cau-mac\mth\remotion-src\` → đẩy sang Mac `$WS/skills/minimal-talking-head/remotion/src/`.
Mục đích: người dựng (Opus) chỉ lắp nội dung của bản kế hoạch vào component, không tự chọn màu, cỡ chữ, thời gian.

## 1. Chạy (trong `remotion/` trên Mac, chỉ xuất ảnh tĩnh)

| Việc | Lệnh | Ra |
|---|---|---|
| Ảnh tĩnh một cảnh | `node src/gu/stills.mjs Gallery-Hook:4,mid` | `out/gu/<id>-f<khung>.png` |
| Ảnh "preset" L14 + số đo | `node src/gu/preset.mjs [props.json]` | `out/gu/preset/PresetSheet.png`, 3 khung 1080×1920, `preset_measure.json` |
| Manifest cho bộ kiểm P3 | `node src/gu/export-manifest.mjs <CompositionId> out/scene_manifest.json` | hộp bao, cỡ, màu, mốc vào của từng lớp chữ |
| Xuất lại toàn bộ trang trưng bày | `nohup bash ~/claude-bridge/mth/gu-gallery-run.sh > /dev/null 2>&1 &` rồi đọc `logs/gu-run.log` | 32 ảnh + preset + manifest mẫu, có so với bản trước |

Đẩy mã từ PC: `scp -r -o BatchMode=yes "E:\AI\Claude\cau-mac\mth\remotion-src\gu" "E:\AI\Claude\cau-mac\mth\remotion-src\Root.tsx" "luongthanhvanlong@100.108.187.23:VScode/Content Creater/skills/minimal-talking-head/remotion/src/"`.
Mac không có `tsc`: kiểm biên dịch bằng chính lần bundle của `stills.mjs` (lỗi cú pháp, lỗi import thì dừng; lỗi kiểu thì KHÔNG bắt được).
Render mp4 phải qua khoá render của xưởng; các lệnh trên không cần.

## 2. Component → luật → cách gọi

| Component (file) | Luật Rule Book | Tham số chính | Trưng bày |
|---|---|---|---|
| `GuText` (Text) | F06, F08, F11, M01, S01 | `id role size text\|words font weight dim` | mọi cảnh |
| `SpeechBlock` (SpeechBlock) | F07, F09, F10, N10, V02, V04, V05 | `lead accent variant('body'\|'hook'\|'broll') chinY centerY` | `Gallery-SpeechBlock`, `-SpeechBlockVi`, `-Hook` |
| `NameCard` (NameCard) | 3.13, Q06, Q07 | `name title centerY startFrame` | `Gallery-NameCard` |
| `ARoll`, `PersonLayer`, `BRollClip`, `BRollImage`, `BottomGradient`, `Grain` (Footage) | T01, T02, N03, L10, F13 | `src startFrom softIn punch` · `kind strength` | trong các cảnh trên |
| `DarkStage`, `FSTitle` (DarkStage) | L07, L08, L09, S07 | `depth('grain'\|'edge'\|'dots') glowY glowAlpha` | `Gallery-DarkStageGrain/Edge/Dots` |
| `FSObject` | FS3 | `lead accent widthPct aspect enter` + vật là `children` | `Gallery-FSObject` |
| `FSNumber`, `FSChart` (FSNumber) | FS2 | `value label` · `kind('bars'\|'line') data big` | `Gallery-FSNumber`, `-FSChartBars`, `-FSChartLine` |
| `FSNodes` | FS4 | `nodes(≤ 6) centerLabel variant` | `Gallery-FSNodes` |
| `FSTwo` | FS1 | `top bottom lead accent` | `Gallery-FSTwo` |
| `CtaCard` | T07, Q34 | `call[2 dòng] contact` | `Gallery-CtaCard`, `-CtaCardVi` |
| `BRollText` (BRoll) | BR1 (3.3), S04 | `clips[{node, frames}] lead accent centerY` | `Gallery-BRollText` |
| `BRollLabel`, `Pill`, `CurvedArrow` (BRoll) | BR2 (3.4) | `clip labels[{text x y anchor atMs target}] tone` | `Gallery-BRollLabel` |
| `BehindSubjectText` (Overlays) | IMG2 (3.8), Q31 | `text size x y atMs aroll person` | `Gallery-BehindSubject` |
| `FloatingCard` (Overlays) | BODY biến thể 8, V02, V04 | `items(≤ 4) top x width` | `Gallery-FloatingCard` |
| `TransitionCard` (Overlays) | T04 | `text` | `Gallery-TransitionCard` |
| `PresetARoll/BRoll/Dark`, `PresetSheet` | L14 | `PresetProps` (mục 4) | `Preset-*`, `PresetSheet` |
| `GuScene`, `useTextLayer` (manifest) | Q03–Q12, Q19, Q25 | thay `<Sequence>` trong video thật; thêm 18/11 `punch` (Q15) | — |
| `GuBlock` (manifest, thêm 18/11) | KH2, Q20, Q24 | `from to` (khung tính từ đầu cảnh): khối ` // ` thay tại chỗ; chế độ manifest đóng băng ở khung cuối khối + ghi `outFrame` | `luot1/Main.tsx` |
| `useGraphicLayer` (manifest, thêm 18/11) | Q06 | `(id, kind)` → `manifest.graphics[]`; vạch thẻ tên kind `name-bar` | `NameCard` |
| `SpeechStack`, `stackLayout` (SpeechBlock, thêm 18/11) | F07, F09, F10, V04, V05 | `lines[{segs[{role words w100}] align}] variant accentSize minAccent centerY chinY maxBottom letters accentTracking`: mỗi dòng ` / ` một tầng, đoạn dẫn + nhấn cùng tầng chung đường chân; co nhấn cho ≤ 864 px, không dưới sàn | `luot1/Main.tsx` |

Tham số thêm 18/11 (mặc định giữ hình cũ): `GuText` `wait` (từ chờ) · `lastColor` · `fadeMs` · `letters` (nhoè theo chữ cái) · `render` · `upper` vào manifest; `BottomGradient` `top`; `ARoll` `softZoom`; `NameCard` `barInstant`; `CtaCard` `shrink`, `contact=''` bỏ dòng; `FSObject` `enterMs`, `top`. `tokens.ts`: FONT → Urbanist (D1 lượt 1), khối `D4` (cỡ dùng thật khi bảng F07 không vừa).

Ví dụ một cảnh (mốc `ms` lấy từ `transcript_ms.json`, tính từ đầu cảnh):

```tsx
<LookProvider look={makeLook('#E8611E', '#613E29')}>
  <GuScene id="s07" code="BODY" from={412} durationInFrames={96} reason="nhấn 'a reason' đúng lúc nói">
    <ARoll src="preprocessed_9x16.mp4" startFrom={412} punch={1.1} />
    <BottomGradient strength={0.5} />
    <SpeechBlock id="b" chinY={790}
      lead={[[{t: 'Every', ms: 120}, {t: 'effect', ms: 380}, {t: 'needs', ms: 640}]]}
      accent={[[{t: 'a', ms: 1150}, {t: 'reason', ms: 1300}]]} />
  </GuScene>
</LookProvider>
```

Thêm cảnh mới: viết bằng các viên gạch có sẵn (`GuScene` bọc ngoài, mọi chữ qua `GuText`, nền tối qua `DarkStage`, khối lời nói qua `SpeechBlock`), thêm một dòng vào `GALLERY` trong `Gallery.tsx`, xuất ảnh, soi. Mỗi con số mới ghi mã luật trong chú thích; Rule Book không nói thì ghi `// QUYẾT ĐỊNH CỦA <người viết>:` kèm lý do và thêm vào bảng mục 6.

## 3. Đổi font: sửa MỘT chỗ

`tokens.ts`, khối `FONT`: đổi `body` / `accent` sang một `FontDef` khác (file đặt ở `public/fonts/`). Hiện tạm Montserrat (đủ dấu tiếng Việt) vì Urbanist thiếu 11 ký tự (Ư ư ơ ờ ở ỡ ợ Ữ ự Đ đ). Khi anh gửi Urbanist bản Việt hoá: sửa `missing` của `URBANIST` thành `''`, đổi `FONT.body`, chạy lại `gu-gallery-run.sh`, soi `Gallery-SpeechBlockVi` và `Gallery-CtaCardVi`. Font thiếu ký tự thì `GuText` in cảnh báo `gu-kit F04` và ghi `missingGlyphs` vào manifest: báo anh, không tự đổi font.

## 4. Ảnh "preset" (L14) ở điểm dừng D1

1. Tạo `work/preset_props.json` với khung thật của video: `{"accentBright": "#…", "accentDark": "#…", "lead": "…", "accent": "…", "name": "…", "title": "…", "label": "…", "note": "…", "aroll": {"src": "…mp4", "startFrom": <khung>, "chinY": <px>, "gradient": 0.5}, "broll": {"src": "…", "startFrom": <khung>}, "depth": "grain", "placeholder": false}`. File nguồn đặt trong `public/`.
2. `node src/gu/preset.mjs work/preset_props.json out/preset` → gửi anh `PresetSheet.png` + 3 ảnh 1080×1920.
3. Thoát 1 = có dòng CHƯA ĐẠT. Sửa NỀN theo L14 bước 3 (chuyển sắc đáy, dời khối chữ, hạ bão hoà B-roll, `glowAlpha`), không đổi màu chữ, rồi chạy lại.

Cách đo: script dựng lại đúng cảnh với `guBare` (chữ trong suốt, mọi thứ khác giữ nguyên), lấy điểm ảnh trong hộp dòng thật của từng lớp chữ (từ manifest), tính tương phản WCAG giữa màu chữ và nền trung bình. Hộp dòng cao hơn phần mực nên số đo thiên về an toàn. Cùng cách này dùng được cho Q24 của cả video: dựng một khung với `{guBare: true}` rồi lấy mẫu theo hộp trong `scene_manifest.json`.

## 5. KHÔNG được sửa khi chưa có lời anh Long

- Số trong `tokens.ts`: 4 token màu và tỉ lệ pha 6 %, bảng cỡ chữ `TYPE`, vùng an toàn `SAFE`, vị trí `POS`, easing `EASE`, thời gian `MS`.
- Chế độ chữ TRẮNG (L06), nền toàn màn hình TỐI (L07), không viền chữ / không hộp phụ đề (F06).
- Component đã chạy: không viết lại. Thiếu tính năng thì thêm tham số có mặc định giữ nguyên hình cũ.
- Ngưỡng trong `preset.mjs` (7:1, 4,5:1, 45 %) lấy từ L14 và Q24: không nới để cho qua.

## 6. Chỗ người viết tự quyết ngoài Rule Book (chờ anh xem)

| # | File | Quyết định | Lý do |
|---|---|---|---|
| 1 | tokens | Không đưa `accentDark` thì tự suy: giữ sắc độ, bão hoà × 0,5, độ sáng 27 % | giữa khoảng 20–35 % của L03 |
| 2 | tokens | Dòng nhấn có nét cao (b d f h k l t) tính đỉnh mực 0,75 em khi áp F10 | nếu không dòng dẫn đè lên nét cao |
| 3 | SpeechBlock | Footage quay cận: V04 (không che mặt) thắng dải Y 44–66 %; V02 là chặn cuối | V04 là luật CỨNG |
| 4 | NameCard | Chữ cách vạch 20 px | Rule Book không ghi |
| 5 | BRoll | Viên thuốc mặc định nền `ACCENT_DARK` + chữ trắng; kiểu sáng dùng chữ `WARM_BLACK`; viên chỉ dịch 24 px trong khung | nền `ACCENT_BRIGHT` + chữ trắng chỉ ~3:1 |
| 6 | Overlays | Bảng nổi: hàng 84 px, khe 12, bo 20, kính mờ 22 px | Rule Book chỉ ghi "thẻ kính mờ" |
| 7 | Overlays | Thẻ chuyển ý: chữ hoa nhỏ giãn +8 % | chữ hoa khít khó đọc |
| 8 | Footage | Chuyển sắc đáy 5 điểm dừng theo đường cong mềm | mép trên không thành vệt ngang |
| 9 | DarkStage | Quầng rộng 1,5 lần bề rộng nhìn thấy, cao hơn rộng 1,3 lần, "thở" 4 % | hợp khung dọc, nền không đứng chết |
| 10 | DarkStage | Lưới chấm: bước 54 px, chấm 4 px, độ rõ 10 % (L08 ghi 4–6 %) | 6 % gần như không thấy trên điện thoại |
| 11 | FSTwo | Thẻ cách mép 14 px | Rule Book ghi khe ~1 % |
| 12 | FSNodes | Hàng nút ở Y 39,6 % (Rule Book ~37 %) | nhãn nút không chạm tiêu đề |
| 13 | FSObject | Bỏ kiểu vào "trượt từ mép phải" | tiêu chí không trượt từ ngoài khung |
| 14 | CtaCard | Vạch ngang 120 × 4 px giữa 2 dòng; dòng kêu gọi chia 2 dòng | cùng bề dày vạch thẻ tên |
| 15 | FSNumber | Số đứng một mình dùng 180 px (mép trên F07) | bảng chốt 136 px là cho số đi kèm biểu đồ |
| 17 | Text (Opus 18/11) | Nhoè theo chữ cái: mỗi chữ 12 → 0 px trong 60 % của 350 ms, so le đều trong 40 % còn lại | bảng 4.1 chỉ ghi tổng 350 ms |
| 18 | SpeechBlock (Opus 18/11) | Nét thòng 0,21 em; đuôi dưới tầng nhấn cách nét thòng + 4 px | F10 chỉ nói dẫn → nhấn |
| 19 | luot1 (Opus 18/11) | Viên M1: cao 1,9 em, đệm 0,6 em; viên chứa chữ nhấn lớn cao 1,32 em, đệm 0,32 em | Rule Book không ghi |
| 16 | PresetSheet, preset.mjs | Nhãn mẫu B-roll ở Y 30 %; gạch mẫu 120 × 4 px; đạt / chưa đạt tính trên nền TRUNG BÌNH sau hộp dòng; "độ sáng" = mức xám trung bình; nhãn phụ mờ chỉ báo số | Q24 ghi "lấy mẫu nền sau chữ"; Rule Book chưa có ngưỡng cho nhãn mờ |

## 7. Điều đã biết là chưa đạt (đo 17/11 trên vật mẫu)

1. **Chữ BR1 trên B-roll sáng: 2,1:1** (cần 7:1). Khối chữ mặc định ở Y 54 % nằm đúng mép trên của chuyển sắc đáy (bắt đầu Y 50 %) nên gần như không được che. Phải chọn B-roll tối hơn, dời chữ xuống, hoặc anh cho chuyển sắc bắt đầu cao hơn.
2. **Hai con số của L14 không khớp nhau:** bước 3 cho nền sáng tới 45 %, nhưng muốn chữ trắng đạt 7:1 (bước 4) thì nền phải tối hơn khoảng 33 %.
3. **Vạch màu nhấn ngay tâm quầng nền tối: 4,1:1** (cần 4,5:1), mắt nhìn vẫn rõ. Quầng 35–55 % của L07 gần như không thể đạt 4,5:1 ở tâm với bảng màu A. Cần anh chọn: hạ quầng còn ~36 %, đặt chi tiết lệch tâm quầng, hay dùng mức 3:1 cho vạch / gạch (không phải chữ).
4. **Clip thử của anh quay cận** (cằm ở Y 58 %, đầu rộng ~65 % khung): dòng dẫn rơi lên da cổ (3,6:1) và số "ma" sau người bị che gần hết (không đạt Q31). Sửa bằng khung hình ở P1 (cằm ≤ Y 42 %), không sửa bằng chữ.
5. `FSNodes` mẫu vẽ 4 quả cầu giống hệt nhau: khi dùng thật mỗi nút phải là vật thật hoặc khác nhau nhìn thấy được.
6. Ô có nhãn "giữ chỗ" là vật mẫu cắt từ clip thử, không phải asset thật.
