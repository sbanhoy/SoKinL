# Research — chủ đề kit `machine-teardown-3d` (Bung máy cơ khí 3D + Telemetry 9:16)

- Ngày: 2026-12-19 · slot G0: `kit-roadmap.md` #43 · phiếu: `PHIEU-GEM-56` · người cầm: Gem · trạng thái: **G1+G2 xong, chuẩn bị G3**.
- Câu hỏi: *"Làm sao mổ xẻ một cơ cấu cơ khí nhiều chi tiết (động cơ V8, càng đáp máy bay, cơ cấu chân bước Strandbeest) với bảng đồng hồ đo động học, cutaway kính/mặt cắt và âm thanh cơ khí khớp từng nhịp trên video dọc 9:16?"*
- Kết luận 1 dòng: **dựa trên repo MIT `elvarofficial/teardown` (Three.js + động học thuần `kin.js`/`gear.js`/`jansen.js` + `console.js` + `sfx/` Python procedural score), kết nối với bridge xuất MP4 9:16 của Studio.**

## Chủ đề & khán giả

- **Chủ đề**: Trình diễn trực quan hoạt động bên trong của các cụm cơ khí, cơ cấu liên kết (linkage), hộp số, động cơ đốt trong qua 1 biến điều khiển duy nhất (góc trục khuỷu, hành trình pít-tông, tốc độ gió) lái cả chuyển động 3D, đồng hồ telemetry và âm thanh.
- **Khán giả & nền tảng**: Kênh giải thích kỹ thuật chuyên sâu, STEM, cơ khí ô tô/hàng không trên TikTok, Reels, YouTube Shorts.

## Nguồn (truy cập 2026-12-19)

| # | Nguồn | Nguồn nói gì | Kit mình học được gì / khác biệt |
|---|---|---|---|
| 1 | [GitHub — elvarofficial/teardown (MIT)](https://github.com/elvarofficial/teardown) | Tách rõ mô hình toán (`kin.js`, `gear.js`, `jansen.js`), hình học (`engine.js`, `beast.js`), giao diện telemetry (`console.js`), quay từng frame (`render(t)` thuần) và `run_sfx.py` tạo âm thanh đồng bộ timeline. | Một nguồn dữ liệu duy nhất điều khiển cả chi tiết 3D, biểu đồ áp suất/lực và SFX nên không bao giờ lệch nhịp. |
| 2 | [Three.js Documentation — Clipping & Shadows](https://threejs.org/docs/) | Hỗ trợ cắt mặt phẳng đồng bộ trên vật liệu và shadow map sắc nét cho cảnh studio sáng. | Dùng nền studio sáng, một màu nhấn cho chi tiết đang sinh công để dễ đọc ngay ở giây đầu tiên trên feed điện thoại. |
| 3 | [FFmpeg Documentation](https://ffmpeg.org/ffmpeg.html) | Mux video câm với audio WAV 48 kHz sang AAC 256k, chuẩn hoá loudness `-14 LUFS`, true peak `≤ -2 dBFS`. | Ghép trực tiếp track từ `sfx/` (Python stdlib, CC0 samples) vào video 1080×1920 @30fps. |
| 4 | [GitHub — whaleyxbt/claude-motion (MIT)](https://github.com/whaleyxbt/claude-motion) | Nguồn gốc bộ kit capture, sfx engine và checklist review frame-by-frame theo từng beat (`--stills beats`). | Áp dụng quy trình kiểm tra contact sheet trước khi giao và chuẩn easing `cubic-bezier(0.16, 1, 0.3, 1)`. |

## Luật tách (G2 khác biệt với kit gần nhất)

- **So với `app-teardown` (#15)**:
  - *Năng lực mới*: Mô hình 3D cơ khí thật vận hành theo phương trình động học chính xác (slider-crank, thanh truyền, bánh răng ăn khớp theo module) kèm đồ thị đồng bộ thời gian thực và bộ tổng hợp SFX cơ khí Python (`run_sfx.py`). `app-teardown` là CSS 3D axonometric dựa trên ảnh packshot tách nền của sản phẩm tiêu dùng.
  - *Loại nội dung mới*: Cơ cấu máy móc động học đa cụm (V8, landing gear, Strandbeest) thay vì showcase vỏ ngoài/linh kiện tĩnh của gadget thương mại.
- **So với `machine-sim-3d` (#42)**:
  - *Ranh giới rõ*: `machine-sim-3d` tối ưu cho 1 cỗ máy đơn theo phong cách ảnh studio PBR tối giản với 1 con số hero và nút `Break it`. `machine-teardown-3d` tối ưu cho **bóc tách nhiều cụm con (isolate/subsystem picker), bảng telemetry nhiều chỉ số/biểu đồ đồng bộ góc quay và âm thanh cơ khí procedural khớp timeline**.

## Đầu vào tối thiểu

- Tên cụm cơ khí/máy cần bóc tách + tài liệu/bản vẽ thông số thật (đường kính xi-lanh, hành trình, số răng, mô-đun, chiều dài thanh).
- 1 biến điều khiển chính (`crank angle` / `stroke` / `wind speed`) và danh sách 3–5 cụm con để cô lập (isolate) hoặc cắt mặt cắt (cutaway).
- Kịch bản các nhịp (`timeline.json`) để đồng bộ chuyển động, callout và SFX cơ khí.

## Rủi ro & giải pháp

- **Bản quyền & giấy phép**: Repo gốc `elvarofficial/teardown` dùng giấy phép **MIT**, mẫu âm thanh CC0 từ Freesound (ghi rõ trong `sfx/samples/SOURCES.md`). Đủ điều kiện thương mại.
- **Nặng GPU khi dựng 3D + post-processing**: Giới hạn hiệu ứng bloom/GTAO, ưu tiên độ tương phản sạch, dùng `render(t)` thuần không phụ thuộc `Math.random` hay `Date.now`.
- **Sai lệch hình học/xuyên thấu chi tiết**: Mọi thông số được gom vào khối parameter đầu file; kiểm tra va chạm trên contact sheet từng beat trước khi xuất master.
