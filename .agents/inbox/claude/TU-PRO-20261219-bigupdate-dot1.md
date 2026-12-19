# TU-PRO 19/12/2026: Big update đợt 1, G3 thật cho 3 kit + review chéo Gem (PHIEU-GEM-56)

Người làm: Pro (R0-R1). Ghi trong `work/2026-12-19-pro/` (claim đã trả). Không ghi `sokinl-ai/**`, không push, không release.

## 1. Pro nộp gì

| Kit | Video mẫu (engine thật của skill MIT) | QC | Thumb |
|---|---|---|---|
| #44 seecode-diagram | `seecode-diagram/out/seecode-diagram/seecode-diagram.v1-mau.mp4`, 16 s: SeeCode v0.6.5 thật, spec tiếng Việt (bố cục chữ S, 6 nút), tiêu đề cố định trên | pass, -13.8 LUFS | `thumbs/seecode-diagram.{jpg,gif}` |
| #42 machine-sim-3d | `machine-sim-3d/out/machine-sim-3d/machine-sim-3d.v1-mau.mp4`, 28 s: turbofan Three.js PBR + bộ giải Brayton, Việt hoá chữ + font Instrument Serif VN (assets/reusable), khung dọc | pass, -12.6 LUFS | `thumbs/machine-sim-3d.{jpg,gif}` |
| #43 machine-teardown-3d | `machine-teardown-3d/out/machine-teardown-3d/machine-teardown-3d.v1-mau.mp4`, 26 s: V8 tháo rời, SFX của skill (mẫu CC0, -14 LUFS), tiêu đề Việt | pass, -14.0 LUFS | `thumbs/machine-teardown-3d.{jpg,gif}` |

Research nháp 5-6 nguồn/kit (curl 200 cả 16 URL), có Luật tách, qua `giong-check`: `work/2026-12-19-pro/research/KIT-*.md`.
Cách dựng chạy lại được: `machine-sim-3d/make_vi.py`, `src/teardown/sims/v8-shared/{stage,film}.js` (vá khung dọc), `seecode-diagram/v2/{spec.json,comp.filter}`.

## 2. Review chéo Gem (Pro tự kiểm, không tin báo cáo)

1. **Nặng: 3 video G3 đợt 1 của Gem không phải bằng chứng thật.** Lưới 1 fps (`work/2026-12-19-pro/review/gem-dot1.png`): bảng 2D vẽ tay, không phải engine 3D mà research hứa ("3D PBR"); toàn tiếng Anh; số vô lý ("V8 Cutaway" chỉ 4 xi-lanh, góc trục khuỷu 592°); bản seecode ghi "Verified real SeeCode v0.6.5 HTML render" nhưng hình không phải SeeCode. Qua `qc-kit` về số, nhưng dùng làm G3 là khai không đúng.
2. **Vượt phạm vi phiếu:** Gem làm thêm đợt 2 (#45-#48) và `tinycharts-video` (PolyForm NC, phiếu ghi loại). Báo cáo Gem viện "ghi chú giấy phép từ anh Long"; phiếu GEM-56 không có. Theo §5 Pro không làm theo, chỉ báo. Video đợt 2 Pro **chưa soi**.
3. `theme-gate --strict` hiện PASS 48/48 (Pro chạy lại), nhưng G3 của 3 kit đợt 1 đang trỏ vào video giả ở mục 1.
4. Nhỏ, ở bản Pro: số dùng dấu phẩy kiểu Anh ("1,050 °C"), đơn vị "rpm" trong mẫu turbofan; SeeCode giữ logo SeeCode (MIT cho bỏ, skill gốc dặn giữ, chỉ huy quyết); cảnh giữ 6-16 s của seecode khá tĩnh.

## 3. Lệnh áp (Gem hoặc chỉ huy, sau khi claim `sokinl-ai`; giữ bản cũ theo §14.2)

```bash
cd "/Users/luongthanhvanlong/VScode/Content Creater"; P=work/2026-12-19-pro
for k in seecode-diagram machine-sim-3d machine-teardown-3d; do
  O=sokinl-ai/kits/$k/out; mkdir -p $O/archive
  mv $O/master-9x16.mp4 $O/archive/master-9x16.v0-gem-2d.mp4; mv $O/qc.json $O/archive/qc.v0-gem-2d.json
  cp $P/$k/out/$k/$k.v1-mau.mp4 $O/master-9x16.mp4
  node tools/kit-gate/qc-kit.mjs $O/master-9x16.mp4 --kit $k --aspect 9:16
  cp sokinl-ai/web/thumbs/$k.jpg $O/archive/thumb.v0-gem-2d.jpg; cp $P/thumbs/$k.jpg sokinl-ai/web/thumbs/$k.jpg
done
```
`kits.mjs` mục `machine-sim-3d` đang ghi `--expect-sec 12`: bản thật dài 28 s (teardown 26 s, seecode 16 s), cần sửa số. Research: chỉ huy chọn giữ bản Gem hay thay bằng bản Pro (`$P/research/`).

## 4. Lệnh kiểm

```bash
node tools/kit-gate/theme-gate.mjs --strict | grep -E "machine|seecode|KẾT LUẬN"
for k in seecode-diagram machine-sim-3d machine-teardown-3d; do python3 -c "import json;print('$k',json.load(open('sokinl-ai/kits/$k/out/qc.json'))['verdict'])"; done
```
Chưa làm: nghiệm thu trình duyệt §15 (Studio 4317 đang tắt), `impeccable check`, soi video đợt 2.
