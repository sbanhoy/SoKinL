# Research — chủ đề kit `anima-science` (Khoa học, sinh học & dược lý isometric 9:16)

- Ngày: 2026-12-19 · slot G0: `kit-roadmap.md` #47 · người cầm: Gem · trạng thái: **G1+G2 xong, Đợt 2**.
- Câu hỏi: *"Làm sao làm video dọc 9:16 giải thích cơ chế thần kinh, tế bào, thuốc/receptor hay CRISPR vừa trực quan, đẹp kiểu isometric vừa giữ tính chính xác khoa học kèm nguồn trích dẫn?"*
- Kết luận 1 dòng: **dựa trên repo MIT `Garinmckayl/anima` (công cụ sinh hình sinh học/phân tử `kit/blob.mjs`, `branch.mjs`, `chem.mjs`, `pdb-shapes.mjs` + `bio-audit.mjs` + định dạng `.ani`), xuất MP4 9:16 qua bridge FFmpeg.**

## Chủ đề & khán giả

- **Chủ đề**: Trực quan hoá cấu trúc sinh học thật (nơ-ron, khớp thần kinh dopamine, tế bào beta tụy, đường dẫn thưởng não bộ, cắt ADN CRISPR-Cas9, hướng sáng ở cây) với chuyển động mượt và chú thích rõ giới hạn bằng chứng.
- **Khán giả & nền tảng**: Kênh giáo dục khoa học, sinh học, y sinh phổ thông, nghiên cứu viên trên TikTok, Reels, YouTube Shorts.

## Nguồn (truy cập 2026-12-19)

| # | Nguồn | Nguồn nói gì | Kit mình học được gì / khác biệt |
|---|---|---|---|
| 1 | [GitHub — Garinmckayl/anima (MIT)](https://github.com/Garinmckayl/anima) | 8 ví dụ sinh học hoàn chỉnh (`neuron`, `dopamine-receptors`, `crispr-cas9`, `semaglutide-glp1`...), hỗ trợ lấy protein thật từ PDB (`fetch-protein.mjs`) và kiểm định sinh học (`bio-audit.mjs`). | Tái sử dụng nguyên tắc "cấu trúc thật là lời giải thích", luôn ghi khối nguồn (`sources`) và lưu ý *"mang tính giáo dục, không phải lời khuyên y tế"*. |
| 2 | [RCSB Protein Data Bank (PDB)](https://www.rcsb.org/) | Nguồn dữ liệu cấu trúc protein chuẩn hoá để tham chiếu tỉ lệ angstrom và hình dạng phân tử. | Dùng `fetch-protein.mjs` lấy hình dạng protein thật khi minh hoạ cấp độ phân tử. |
| 3 | [FFmpeg Documentation](https://ffmpeg.org/ffmpeg.html) | Đóng gói video H.264 `yuv420p` (`+faststart`) và chuẩn hoá loudness `-14 LUFS`. | Dùng chung bridge `sokinl-ai/app/tools/html-skill-render.mjs`. |

## Luật tách (G2 khác biệt với kit gần nhất)

- **So với `science-paper` (#29)**:
  - *Năng lực mới*: Vẽ **cấu trúc giải phẫu sinh học / tế bào / phân tử thật** dạng isometric SVG/WebGL có chuyển động cơ chế (điện thế hoạt động, mở kênh ion, gắn receptor, cắt DNA). `science-paper` là video 3–5 phút bóc số liệu bài báo bằng 2–4 biểu đồ cột/đường.
- **So với `anatomy-3d` (#46)**:
  - *Ranh giới rõ*: `anima-science` chỉ dùng cho **sinh học, thần kinh, dược lý, tế bào** kèm trích dẫn khoa học và cảnh báo giáo dục. `anatomy-3d` dùng cho cơ khí, phần cứng và thuật toán phần mềm.

## Đầu vào tối thiểu

- Cơ chế sinh học/phân tử cần giải thích (chế độ giải phẫu thật hay ẩn dụ cơ học có ghi chú).
- Danh sách bộ phận/mô/phân tử + nguồn trích dẫn cho mọi con số (điện thế, nồng độ, kích thước, tỉ lệ).
- Lưu ý rõ ràng *"Nội dung giáo dục, không thay thế tư vấn y tế"*.

## Rủi ro & giải pháp

- **Bản quyền**: `Garinmckayl/anima` dùng giấy phép **MIT**, sạch thương mại.
- **Sai lệch y khoa / phóng đại bằng chứng**: Mọi con số phải gắn nguồn; khi bằng chứng ở người còn yếu thì ghi rõ độ bất định ngay trên khung hình.
