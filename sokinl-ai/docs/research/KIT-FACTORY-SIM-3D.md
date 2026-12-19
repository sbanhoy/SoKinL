# Research — chủ đề kit `factory-sim-3d` (Mô phỏng nhà máy & dây chuyền 3D 9:16)

- Ngày: 2026-12-19 · slot G0: `kit-roadmap.md` #45 · người cầm: Gem · trạng thái: **G1+G2 xong, Đợt 2**.
- Câu hỏi: *"Làm sao biến một mô tả dây chuyền ('2.000 mô-tơ xe điện/ngày', '10.000 bánh sừng bò/giờ') thành video dọc 9:16 mô phỏng nhà máy 3D chạy bằng Discrete Event Simulation thật, tự chỉ ra điểm nghẽn (bottleneck)?"*
- Kết luận 1 dòng: **dựa trên repo MIT `AirsupHQ/factory-skill` (Three.js r185 tilt-shift diorama + bộ mô phỏng sự kiện rời rạc `runtime/des.js` + HUD throughput/WIP/utilization), xuất video dọc 9:16 qua bridge FFmpeg.**

## Chủ đề & khán giả

- **Chủ đề**: Thiết kế, giải thích và kiểm tra năng lực dây chuyền sản xuất, nhà máy, xưởng lắp ráp, kho vận bằng bản sao số (digital twin) chạy trực tiếp trên mô hình 3D góc nhìn thu nhỏ (tilt-shift).
- **Khán giả & nền tảng**: Kỹ sư quy trình, founder sản xuất, đào tạo vận hành, kênh giải thích kinh doanh/công nghiệp trên TikTok, Reels, YouTube Shorts.

## Nguồn (truy cập 2026-12-19)

| # | Nguồn | Nguồn nói gì | Kit mình học được gì / khác biệt |
|---|---|---|---|
| 1 | [GitHub — AirsupHQ/factory-skill (MIT)](https://github.com/AirsupHQ/factory-skill) | Pipeline `spec.js` → `check.mjs` (mô phỏng 5 ngày sản xuất) → `build.mjs` (file HTML 1 MB tự chứa Three.js r185) + `capture.mjs` chế độ `?film=1`. | Dùng trực tiếp `runtime/des.js` để mọi số throughput, takt, WIP, utilization và bottleneck phát sinh từ mô phỏng thật chứ không bịa. |
| 2 | [Three.js Documentation](https://threejs.org/docs/) | Hỗ trợ mô hình diorama 3D có đổ bóng mềm, ánh sáng ấm, hiệu ứng AO/tilt-shift và điều khiển camera theo kịch bản. | Dựng xưởng cắt mặt (cut-away hall), băng chuyền và máy có màu nhấn theo từng trạm; chỉ riêng bottleneck có viền đỏ nhấp nháy. |
| 3 | [FFmpeg Documentation](https://ffmpeg.org/ffmpeg.html) | Mã hoá khung hình sang H.264 `yuv420p` (`+faststart`) và chuẩn hoá loudness `-14 LUFS`. | Dùng chung bridge `sokinl-ai/app/tools/html-skill-render.mjs` cho video mẫu và đầu ra 9:16. |

## Luật tách (G2 khác biệt với kit gần nhất)

- **So với `system-decode` (#34)**:
  - *Năng lực mới*: Mô phỏng sự kiện rời rạc (`DES`: `ct`, `cv`, `batch`, `buffer`, `mtbf/mttr`, `yield`) chạy 3D Three.js tilt-shift với forecast 3 ngày và nút thêm/bớt máy làm dịch chuyển bottleneck ngay trên hình. `system-decode` là sơ đồ khối/băng chuyền 2D SVG/HTML minh hoạ tĩnh.
- **So với `machine-sim-3d` (#42)**:
  - *Ranh giới rõ*: `machine-sim-3d` mổ xẻ **1 cỗ máy đơn lẻ** (động cơ phản lực, bơm, đồng hồ). `factory-sim-3d` mô phỏng **cả một dây chuyền nhiều trạm (6–10 trạm)** với hàng đợi, tồn kho WIP, ca làm việc và dự báo sản lượng.

## Đầu vào tối thiểu

- Tên sản phẩm + sản lượng mục tiêu (`perDay` / `perHour` / `perWeek`) + số ca làm việc.
- 6–10 trạm công đoạn theo thứ tự luồng (`machine`, `ct` chu kỳ, `buffer`, `mtbf/mttr`, `yield`).
- Giả định điển hình ghi rõ trong `note` khi chưa có số đo thực tế từ nhà máy.

## Rủi ro & giải pháp

- **Bản quyền**: `AirsupHQ/factory-skill` dùng giấy phép **MIT**, sạch thương mại, giữ nguyên attribution.
- **Sai lệch số liệu**: Không chỉnh sửa thông số để "cho vừa mục tiêu"; nếu dây chuyền thiếu sản lượng thì để nguyên làm phát hiện (finding) và chạy thử what-if thêm máy tại trạm nghẽn.
