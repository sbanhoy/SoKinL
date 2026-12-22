# PLAYBOOK: kit app-teardown (bung máy 3D, 9:16)

**Một dòng:** một thiết bị thật tự mở ra từng lớp trong studio sáng, bộ phận đang làm việc thì chuyển động thật.
5 cảnh, chỉ nhạc và tiếng động, không voice, không caption. 1080×1920, 30 fps, 15,0 s.

## Đầu vào (`data/storyboard.json`)

| Mục | Ghi chú |
|---|---|
| Tên thiết bị | `at-hero.name`; ≤ 18 ký tự thì nằm gọn một dòng |
| 3–6 lớp | `at-exploded.layers[]`: `short` là tên bộ phận, `label` = tên + việc nó làm |
| ≤ 4 thông số | `at-hud.specs[]`: số thật có nguồn; không có số thì ghi việc bộ phận làm bằng chữ |
| 2 cận cảnh | `at-detail.cuts[]`: `title` trùng tên một lớp thì máy quay vào đúng bộ phận đó |
| Ảnh thật (tuỳ chọn) | ảnh trong `assets/media/` mở đầu 1,5 s rồi nhường chỗ cho máy 3D |

**Không bịa số.** Mẫu đi kèm là ổ cứng 3,5 inch, số lấy từ sổ tay kỹ thuật của hãng (`meta.source.ref`). Dòng nguồn chỉ hiện
khi `meta.source.for` trùng tên thiết bị; đổi thiết bị thì dòng đó tự ẩn, có nguồn mới thì điền lại cả khối `meta.source`.

## Máy 3D lấy từ đâu

- `three-src/kinds.js` đọc **tên bộ phận** ra loại khối (nắp, màn hình, bo mạch, chip, pin, quạt, mô-tơ, loa, camera, bơm, lõi lọc…).
  Tên đứng đầu quyết định. Muốn ép loại thì ghi `kind` vào lớp. Tên lạ ra khối `part` trung tính.
- Tên máy là ổ cứng và đủ lớp thì dùng mô hình ổ cứng riêng (`hdd.js`, `hdd-film.js`), kích thước theo bản vẽ.
- Máy khác là hình **ghép minh hoạ**, luôn kèm dòng «Hình 3D minh hoạ, không theo tỉ lệ». Đừng gỡ dòng này.
- Sửa `three-src/` xong phải gói lại: `node three-src/build.mjs <thư mục có node_modules: three, esbuild>` rồi
  `node --test three-src/kinds.test.mjs`. Bản chạy là `assets/vendor/teardown3d/teardown3d.min.js`.

## 5 cảnh

| Cảnh | Thời gian | Nội dung |
|---|---|---|
| `at-hero` | 0–2,5 s | máy 3/4, nắp hé, tên và câu phụ |
| `at-exploded` | 2,5–6,5 s | bung lớp theo trục đứng, nhãn có đường chỉ tới đúng bộ phận |
| `at-hud` | 6,5–9,5 s | máy ráp dở, bộ phận chạy, tối đa 4 thông số |
| `at-detail` | 9,5–12 s | 2 cận cảnh |
| `at-outro` | 12–15 s | máy đóng lại, câu chốt, địa chỉ |

Đổi 5 mốc này thì tiếng động (`assets/audio/sfx/teardown-foley.flac`) tự bỏ, chỉ còn nhạc.

## 3 style (`#root[data-style]`)

- `lab-steel`: studio xanh lạnh sáng, nhấn xanh dương (mặc định).
- `studio-warm`: studio kem, nhấn cam.
- `neon-teardown`: studio tối, vỏ máy chuyển nhôm sáng, nhấn xanh ngọc.

Bảng màu Studio đặt `--paper/--ink/--accent` ở `:root` thì thắng; ánh sáng, vỏ máy và màu chữ tự tính lại theo nền.

## Lệnh

```bash
npm_config_cache=/tmp/npmcache node scripts/build-timeline.mjs     # nhạc + tiếng động -14 LUFS, TIMING/STORYBOARD
node scripts/snapshot-scenes.mjs --at=0.5                          # 5 ảnh QC
node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4   # check + render + verify
```

## Luật cứng

- Cảnh bung giữ yên ≥ 0,8 s, outro giữ ≥ 1,0 s; cấm rung máy quay.
- Hình là hàm thuần của thời gian: không `Math.random`, không đồng hồ, để máy dựng tua khung nào cũng ra đúng khung đó.
- Lúc trang còn tải thì không tô 3D (runtime tua cả phim để dò mốc; tô ở đó làm trang tải 20 s và tạch `hyperframes check`).
