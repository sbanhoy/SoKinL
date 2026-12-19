# PHIEU-GEM-42: Sinh ảnh «hệ thống» kiểu máy móc, nơ-ron máy (video Kin 14/12, cảnh 43)

- Bậc R0, mốc cha `M-KIN`. Chỉ huy (Claude Opus) đặt 16/12/2026 theo lời anh Long trả lời D3: cảnh 43 «cái hệ thống» đang là cửa sổ Finder, anh chê «minh hoạ máy móc quá»; anh muốn «ảnh máy móc, nơ-ron máy móc».
- Cảnh dài 1,4 s, ảnh tràn khung 9:16, phóng chậm 100 → 104 %. Chữ «cái **hệ thống**» đặt ở 1/3 dưới, nên **nửa dưới ảnh phải tối, ít chi tiết**.
- Look video: tối kiểu Brooks; màu nhấn duy nhất **xanh hoàng gia #0A58FA**; nền đen #0A0A0A. Không cam, không tím, không neon cầu vồng.

## Ghi được
`work/2026-12-16-gem/g42/` (ảnh + `BAO-CAO-GEM-42.md`), `.agents/inbox/claude/TU-GEM-2026-12-16-42.md`. Không ghi chỗ khác.

## Việc
1. Trong Gemini.app (Nano Banana), sinh **3 hướng × 2 ảnh** bằng 3 prompt dưới, tỉ lệ **9:16 dọc**. Không sửa ý prompt; được thêm «vertical 9:16» nếu app cần.
2. Tải ảnh gốc độ phân giải cao nhất, đặt tên `g42-A1.png`, `g42-A2.png`, `g42-B1.png`… vào `work/2026-12-16-gem/g42/`.
3. Tự loại ảnh có: chữ/ký tự giả, logo, người/tay, mặt robot kiểu phim, màu ngoài xanh-đen-thép. Sinh lại tối đa 2 lần mỗi hướng.

Prompt A (não máy):
> Macro photograph of a mechanical brain built from dark machined steel gears, thin copper-free black cables and fine fiber-optic threads, the threads branching like neurons, cold royal blue light (#0A58FA) glowing only along the fibers, pure black background, subject in the upper half of the frame, lower half falls into darkness, cinematic, shallow depth of field, subtle film grain, vertical 9:16, no text, no logos, no people, no robot face

Prompt B (tủ máy như nơ-ron):
> Close-up inside a dark server rack where bundled cables branch out like dendrites of a neuron, tiny royal blue LEDs (#0A58FA) at each junction like synapses, everything else near-black graphite metal, moody low-key lighting, upper half detailed, lower half deep shadow, cinematic macro, film grain, vertical 9:16, no text, no logos, no people

Prompt C (mạng nơ-ron kim loại):
> A network of precision-machined metal neurons floating in darkness, each neuron a small steel body with wire dendrites connecting to its neighbours, faint royal blue (#0A58FA) pulses travelling along a few connections, one larger neuron in focus in the upper third, the rest blurred bokeh, lower half almost black, cinematic, film grain, vertical 9:16, no text, no logos, no people

## Điều kiện đạt (chỉ huy tự kiểm bằng mã + soi)
- Có ≥ 4 ảnh trong `g42/`, mỗi ảnh dọc (cao > rộng), cạnh ngắn ≥ 768 px (`sips -g pixelWidth -g pixelHeight`).
- Báo cáo `BAO-CAO-GEM-42.md` ≤ 15 dòng: tên file, prompt dùng, số lần sinh lại, ảnh Gem thấy hợp nhất (1 câu vì sao). Không tự chấm «đẹp/đạt gu»; chỉ huy chọn.
- 1 dòng `.agents/inbox/claude/TU-GEM-2026-12-16-42.md` kèm lệnh kiểm: `sips -g pixelWidth -g pixelHeight work/2026-12-16-gem/g42/*.png`.
- Ảnh là sản phẩm Gemini trên tài khoản anh Long: ghi «nguồn: Gemini (Nano Banana), tài khoản anh Long, 16/12/2026» trong báo cáo.
