# Gói component `kitlg`: look v3 (Kin, nền kem FS-T) dùng lại được

Nguồn gốc: 6 cảnh đồ hoạ của `thu2/output/kin_longghep.v3-opus.mp4` (anh Long khen "đẳng cấp khác hẳn", 04/12).
Mã: `thu2/remotion/src/kitlg/`, rút nguyên số từ `thu2lg_v3/v3/*.tsx` + `thu2lg_v3/FsT.tsx`, **không vẽ lại**.
Demo: composition `kitlg-demo` (trong `Root.tsx`) dựng lại 6 cảnh v3 từ `kitlg/demo.v3.json`, đặt đúng khung tuyệt đối như v3.

## 1. Cách dùng (một tập mới)

1. Chép `kitlg/demo.v3.json` thành `kitlg/<tap>.json`, điền `scenes[]` (mỗi cảnh: `id`, `type`, `start`, `end`, `props`).
2. `start`/`end` là khung **tuyệt đối** của tập (30 fps, `end` không tính). Mọi `beats.*`, `t0`, `tap` là khung **tính từ `start`**.
3. Mốc nhịp lấy từ transcript: khung nói từ đích − `start` (bảng mục 3 ghi lệch chuẩn, ví dụ "−4 khung trước từ").
4. Có thẻ người nói: điền `speaker.src` (file trong `public/`), thêm face track + transcript vào `kitlg/data-refs.ts` rồi ghi tên vào `faceRef`/`wordsRef`.
5. Đăng ký composition (do người giao việc làm, không phải DSH): `const E = makeKitEpisode(json)` → `<Composition component={E.Component} durationInFrames={E.frames} .../>`.
6. JSON sai schema thì render **dừng có lỗi** (`validateEpisode` trong `schema.ts` liệt kê từng lỗi bằng tiếng Việt).

## 2. Danh sách component

| `type` (JSON) | Component | Mã cảnh v3 | Dùng khi lời nói… | Props DSH điền |
|---|---|---|---|---|
| `calendar-ticks` | `CalendarTicks` | 03 (FS3) | "tháng nào cũng…", chuỗi đều đặn | `title` ≤ 14, `subtitle` ≤ 28, `cells?` (đúng 12 nhãn ≤ 9 ký tự), `t0` (mặc định 8), `step` (3 = 100 ms) |
| `statement-count` | `StatementCount` | 06 (FS3) | "sao kê ghi X, tối thiểu Y" | `header`, `badge` ("minh hoạ"), `topLabel`, `topValue` ≤ 11 ký tự, `hlLabel`, `countTo`, `unit`, `roundTo`, `beats{reveal, highlight, countStart, countEnd}` |
| `card-tap-pos` | `CardTapPos` | 12 (FS3) | "từ lúc bạn quẹt / thanh toán" | `amount` ≤ 12, `hint` ≤ 16, `tap` (mặc định 30, ≥ 15, còn ≥ 15 khung sau), `last4?` |
| `odometer-range` | `OdometerRange` | 15 (FS2) | một khoảng số "20 đến 30 %" | `lo`, `hi` (nguyên 10–99, hi > lo), `suffix` (1 ký tự, mặc định %), `topLabel` ≤ 24, `bottomLabel` ≤ 18, `curve?`, `beats{lo, hi, label}` |
| `bar-compare` | `BarCompare` | 21 (FS4) | so 2 đại lượng "gốc 30 / lãi hơn 20" | `pill?{pre,strong,post}`, `base{label,value,unit}`, `compare{label,value,unit,ratio,prefix?}`, `bracket?{pre,strong,post}`, `caption?` ≤ 60, `beats{pill, compare, land}` |
| `card-cut` | `CardCut` (**đặc biệt**) | 29 (FS3) | "ngưng quẹt", cắt thẻ | chỉ `last4?`; nhịp cứng (vào 0–14, cắt 16–26, tách 26, rơi + nảy), cảnh ≥ 50 khung |

Khối dùng chung (người dựng cảnh mới dùng, DSH không gọi trực tiếp):

| Component | Việc |
|---|---|
| `CreamStage` | nền kem chuyển sắc + **máy quay đẩy 1,00 → 1,05 cả cảnh** (inOut sine, tâm (540, 700)) |
| `SpeakerFrame` = `SpeakerCard` + `WordCaption` | khung FS-T: đồ hoạ trên, thẻ người nói 900 × 500 ở y 1395, chữ theo lời 1 từ ở y 1352 |

> **07/12/2026 (anh Long, Kin 2 v5):** `WordCaption` hiện **1 từ/khung = SAI GU** (luật 11 mới của `Rule Book - bo sung long-ghep.md`: cụm 2-5 từ hiện dần, như khối chữ A-roll). Chưa sửa component; job mới dùng `SpeechStack` cỡ nhỏ thay `WordCaption`, và qua cổng `checks/check-mth-fst.py` K3.

| `CardFront` | mặt TRƯỚC thẻ tín dụng 85,6 : 54 (chip, không tiếp xúc, •••• `last4`, 2 vòng mạng, không dải từ, không logo) |
| `FloorShadow`, `Sheen`, `Txt` | bóng sàn elip, vệt sáng quét chéo, chữ nhãn có ghi manifest (GuText) |
| `theme.ts` | màu, font, `sp` (lò xo), `tw` (tween), `OUT_EXPO`, `shadow3` (bóng 3 lớp), `fmtVND`, `ZONE`, `SPEAKER` |

`frame`: `"fst"` (mặc định) = đồ hoạ + thẻ người nói + chữ theo lời; `"full"` = chỉ đồ hoạ (cảnh không có người).

## 3. Nhịp chuẩn (lấy từ v3, dùng khi điền `beats`)

| Cảnh | Mốc | Quy tắc v3 |
|---|---|---|
| statement-count | `reveal` | khung từ số lớn (vd "30") − 2 |
| | `highlight` | đúng khung từ nhãn (vd "tối") |
| | `countStart` | khung từ dẫn vào số (vd "là" lần 2) − 6 |
| | `countEnd` | đúng khung chữ cuối của số (vd "rưỡi"): số cán đích + đấm ở đây |
| odometer-range | `lo`, `hi` | khung nói số − 4 |
| | `label` | đúng khung từ nhãn dưới (vd "một") |
| bar-compare | `pill` | khung từ chốt của viên (vd "năm") |
| | `compare` | khung từ nhãn cột 2 (vd "tiền") |
| | `land` | khung nói số cột 2 (vd "20") |
| calendar-ticks | `t0`, `step` | tem cuối (`t0 + 11·step`) xong trước từ chốt (v3: 41 < "hạn" 53) |

## 4. Luật giữ look v3 (từ `work/motion-plan.v3.md`)

- Vật chính rộng **≥ 70 % khung** (v3: 80–85 %; lịch 920, sao kê 880, thẻ 760–860 px). Không làm vật nhỏ giữa nền trống.
- Máy quay đẩy chậm 1,00 → 1,05 cả cảnh, không đứng chết, không zoom nhanh.
- Mọi đồ hoạ nằm trong **y 120–1290**; chữ theo lời 1326–1378; thẻ người nói từ 1395. Lề an toàn ≥ 60 px kể cả khi đẩy 1,05.
- Thẻ tín dụng luôn **mặt trước**, không logo ngân hàng/hãng thật; số liệu minh hoạ có nhãn "minh hoạ" hoặc chú thích "*ví dụ…".
- Vật có sức nặng: bóng 3 lớp, phối cảnh ≤ 16° lúc vào rồi về 2–4°, vệt sáng quét; lò xo overshoot 3–6 % (Premium, không nảy lố).
- Một cảnh một vật một hành động chính; số cán đích **đúng từ nói**; một cao trào/cảnh (cú đấm, cột vàng, nhát cắt).
- Bảng màu duy nhất: kem `#F0E9E2`/`#E2D8CB`, navy `#242D42`, vàng `#EAB03E`/`#B9832A`, giấy `#FFFDF8`; font Be Vietnam Pro.
- Tỉ lệ cột (`compare.ratio`), số tiền, lãi suất: chỉ khi có nguồn chạy lại được (AGENTS §5); không có thì không làm cảnh số.

## 5. DSH chỉ được làm / không được làm

**Được làm**
- Tạo/sửa file JSON tập (`kitlg/<tap>.json`): chọn `type`, điền `start`/`end`, chữ, số, `beats` theo mục 3.
- Thêm đúng 1 dòng import + 1 mục vào `kitlg/data-refs.ts` cho face track/transcript của tập.
- Chạy `bash team/goi-component/typecheck.sh`, chạy ảnh tĩnh theo `QC.md`, render khi người giao cho phép.
- Báo `status=blocked` khi lời nói cần một kiểu cảnh không có trong bảng mục 2.

**Không được làm**
- Sửa bất cứ file `.tsx`/`.ts` nào trong `kitlg/` (trừ `data-refs.ts` như trên), `theme.ts`, màu, easing, lò xo, kích thước, vị trí.
- Thêm `type` mới, thêm hiệu ứng, đổi font, đổi nền, thêm logo, quay mặt sau thẻ.
- Sửa `gu/`, `thu2lg_v3/`, `skills/`; render song song; xoá bundle không phải của mình.
- Ép `validateEpisode` im (sửa schema, bỏ qua lỗi). JSON sai thì sửa JSON.
- Tự chấm "đẹp": nghiệm thu gu do Opus/anh Long; DSH chỉ báo số đo QC.

> Trong skill (05/12): mã ở `S/remotion/src/kitlg/`, dữ liệu demo ở `kitlg/data/thu2-v3/`; đường dẫn `thu2/...` ở trên là nơi gốc trong `work/2026-12-01-minimal-long-ghep/`.
