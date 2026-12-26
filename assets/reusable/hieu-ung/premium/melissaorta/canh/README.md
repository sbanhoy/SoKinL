# Chuyển cảnh học từ @melissaortarealtor

Tám chuyển cảnh nối **hai clip thô bất kỳ**: người nói, du lịch, đi chơi, đồ vật, nhà đất. Không cần tách người, không cần quay riêng. Nhịp lấy từ số đo từng khung của video gốc (25/12/2026).
**Trạng thái:** mã chạy trên Mac với clip 1080p thật của anh Long; anh Long **ưng cả 8 kiểu 25/12** (cuộn `work/2026-12-24-chu-melissaorta/mau/mau-canh-8.v1.mp4`). Chưa thử trên VPS (WebGL chạy bằng CPU, sẽ chậm).

```tsx
<ChuyenCanh kieu="mirror-edge-whip-pan" a={{ video: "x/a.mp4" }} b={{ video: "x/b.mp4", tuKhung: 40 }} bd={60} huong="trai" />
<ChuMo … />   {/* chữ đặt sau trong mã = nằm trên, đứng yên và nét suốt cú chuyển */}
```
`bd` = khung bắt đầu hiệu ứng. Hai clip cùng chạy từ khung 0 của Sequence; muốn cảnh b bắt đầu đúng chỗ thì trừ `bd` vào `tuKhung`. Clip ngang tự cắt giữa; `lech` 0..1 dời điểm cắt. Nguồn là ảnh thì dùng `{ anh }`.

| `kieu` | Trông thế nào | Khung (30 hình/giây) | Hợp khi |
|---|---|---|---|
| `mirror-edge-whip-pan` | cảnh cũ quất ra, cảnh mới lao vào cùng hướng rồi phanh; mép khung soi gương. `huong`: trai, phai, len, xuong | 13 | mọi cặp cảnh; đẹp nhất khi hai máy cùng hướng |
| `zoom-radial-blur-cut` | lao thẳng vào giữa khung, xuyên sang cảnh sau | 15 | đi tới, vào cửa, vào phòng, flycam hạ xuống |
| `spin-vortex-blur-cut` | xoáy tròn quanh tâm rồi dựng thẳng lại | 16 | đổi chủ đề, vào nhạc mạnh; mỗi video một, hai lần |
| `overexposure-flash-decay` | cháy sáng một nhịp rồi rút chậm, vùng tối vẫn đọc được | 16 | vào ý mới, từ chốt; cảnh người nói cũng hợp |
| `film-burn-light-leak` | dải sáng cam, vàng loang từ phải, trắng rồi rút | 21 | kỷ niệm, du lịch, chuyển mùa |
| `defocus-bloom-with-violet-shadows` | mất nét, loà trắng, vùng tối ngả tím rồi trả màu | 20 | đổi chỗ, đổi đồ, hồi tưởng; cảnh đứng yên vẫn đẹp |
| `vertical-streak-curtain-wipe` | rèm sọc quét từ trên xuống, qua đâu cảnh đổi tới đó | 8 | cùng góc máy trước và sau: dọn đồ, sửa nhà, có người rồi không |
| `paper-sheet-flips-over-printed-next-scene` | tờ giấy cũ in cảnh sau lật phủ, rồi giấy tan thành cảnh thật | 27 | kể chuyện, du lịch, trước và sau |

**Nhịp dùng của cô ấy** (159 video đã đọc): quất máy, lao xuyên và loé sáng là món hằng ngày; xoáy, cháy phim, giấy lật là món chốt, một lần mỗi video. Phụ đề đứng yên và nét suốt cú quất.
**Video minimal:** `UU-TIEN.md` thắng. Không dùng loé, xoáy, cháy phim; hỏi luật của skill trước khi dùng cái nào khác.

**Thêm hiệu ứng:** khai một mục trong `CHUYEN` (`ma/nhip.ts`) bằng các trạng thái có sẵn (dời, tỉ lệ, góc, mất nét, phơi sáng, bão hoà, sáng rò); chỉ sửa `mau.glsl.ts` khi cần chất liệu mới. Chạy `node --test nhip.test.mjs`.
**Bẫy:** cửa trập không được mở vắt qua khung đổi cảnh, nếu không khung đó nhoè lẫn hai đường máy. Render cần WebGL2: `npx remotion render … --gl=angle`.

Danh sách đầy đủ (191 họ của 88 video đầu, 129 tên mới ở 71 video sau) đang ở `work/2026-12-24-chu-melissaorta/canh/gom/BANG-HO.md` và `canh/doc2/*.json`, chưa gom xong.
