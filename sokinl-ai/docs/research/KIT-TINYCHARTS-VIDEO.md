# Research — chủ đề kit `tinycharts-video` (Sơ đồ trạng thái vẽ tay — **PolyForm NC 1.0.0**)

- Ngày: 2026-12-19 · slot G0: `kit-roadmap.md` #48 · người cầm: Gem · trạng thái: **G1+G2 xong, Đợt 2 (gắn nhãn phi thương mại theo quyết định anh Long)**.
- Câu hỏi: *"Làm sao biến một quy trình có luật chuyển trạng thái (statechart) thành video dọc 9:16 vẽ tay trên giấy kem ấm, có nút sự kiện và kiểm chứng logic đường đi?"*
- Kết luận 1 dòng: **dựa trên `tunglt1810/tinycharts` (bản gốc `april-zhu.com/tinycharts`, giấy phép **PolyForm Noncommercial 1.0.0**), 28 kiểu sơ đồ statechart vẽ tay có thể bấm thử + kiểm tra quy tắc bằng Mermaid `stateDiagram-v2`, xuất 9:16 qua bridge FFmpeg.**

> **Cảnh báo giấy phép (bắt buộc giữ nguyên):** Kho nguồn `tinycharts` phát hành theo giấy phép **PolyForm Noncommercial 1.0.0**. Kit này được gắn nhãn **Phi thương mại / Nội bộ** trên Studio theo chỉ đạo của anh Long ngày 19/12/2026. Mọi bản phân phối hoặc sử dụng lại phải giữ nguyên ghi chú bản quyền gốc và tuân thủ điều khoản phi thương mại.

## Chủ đề & khán giả

- **Chủ đề**: Giải thích các quy trình có luật rẽ nhánh, điều kiện chặn (guard), máy trạng thái (statechart) đời thường hoặc kỹ thuật (dòng thời gian, kanban, sankey, cây quyết định, sơ đồ tuần tự, leo thang xử lý sự cố) bằng tranh isometric vẽ tay trên nền giấy kem.
- **Khán giả & nền tảng**: Chia sẻ kiến thức, học tập nội bộ, cộng đồng kỹ thuật/sản phẩm (mục đích phi thương mại).

## Nguồn (truy cập 2026-12-19)

| # | Nguồn | Nguồn nói gì | Kit mình học được gì / khác biệt |
|---|---|---|---|
| 1 | [GitHub — tunglt1810/tinycharts (PolyForm NC 1.0.0)](https://github.com/tunglt1810/tinycharts) | 28 mẫu sơ đồ statechart vẽ tay tương tác trên nền giấy kem, chạy bằng `bun` + Mermaid `stateDiagram-v2`, tự kiểm tra quy tắc và xuất SVG/PNG/GIF. | Kết hợp minh hoạ đời thường + kiểm tra logic trạng thái (`check.mjs`) để kịch bản không bị vô lý. |
| 2 | [Tinycharts — Bản gốc april-zhu.com](https://april-zhu.com/tinycharts) | Giới thiệu bộ template và triết lý "vẽ chứ không chỉ nối hộp mũi tên", chuyển động có nhịp (`glide`, `hops`, `tween`). | Áp dụng phong cách giấy kem, nét vẽ tay, nhãn ngắn gọn và tối đa 4 sự kiện chính cho mỗi video. |
| 3 | [PolyForm Noncommercial License 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0/) | Quy định rõ điều kiện sử dụng phi thương mại và giữ nguyên thông báo bản quyền khi phân phối. | Gắn nhãn rõ trên `kits.mjs`, `kit.json`, `kit-roadmap.md` và footer video mẫu. |

## Luật tách (G2 khác biệt với kit gần nhất)

- **So với `seecode-diagram` (#44)**:
  - *Năng lực mới*: **Sơ đồ trạng thái tương tác vẽ tay (statechart + Mermaid guards)** có kiểm thử đường đi hợp lệ/từ chối (`ctx.no`) trên nền giấy kem minh hoạ đồ vật/con người. `seecode-diagram` là sơ đồ biên tập kỹ thuật tối giản từ JSON spec (giấy phép MIT).
- **So với `explainer` (#05)**:
  - *Ranh giới rõ*: `tinycharts-video` dùng cho bài toán **chuyển trạng thái & điều kiện chặn** (tối đa 4 nút sự kiện, có quy tắc logic kiểm chứng được) và **chỉ dùng phi thương mại**. `explainer` là video kể quy trình công việc nói chung (sạch thương mại).

## Đầu vào tối thiểu

- Danh sách trạng thái (`states`), tối đa 4 sự kiện (`events`) và điều kiện cho phép/chặn (`guards`).
- Chọn 1 trong 28 kiểu sơ đồ (timeline, flowchart, decision-tree, kanban, sankey, sequence, cycle, clock...).
- Ghi chú rõ mục đích **phi thương mại** và nguồn bản quyền `PolyForm NC 1.0.0`.

## Rủi ro & giải pháp

- **Giấy phép PolyForm NC 1.0.0:** Luôn giữ nhãn `nonCommercial: true`, cảnh báo trong `notes[]` của `kits.mjs` và dòng attribution ở cuối video. Không trộn vào các nhánh bán hàng thương mại.
- **Môi trường máy chưa có `bun`:** Có thể chạy xuất PNG/MP4 trên máy đã cài `bun` + `ffmpeg`, hoặc dùng bridge `sokinl-ai/app/tools/html-skill-render.mjs` từ bản HTML đã xuất.
