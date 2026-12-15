# CẶP HIỆU CHUẨN — chờ anh chọn

- Tạo: 2026-11-09 23:58, cập nhật 2026-11-10 00:05
- **38 cặp trên đĩa: 12 cặp thật độc lập + 4 cặp trùng + 22 cặp dự phòng.** (sửa 10/11 sau khi rà lại, xem GHI-CHU-CHAM.md)
- Cặp thật = hai bản dựng của cùng một video/chủ đề. Cặp dự phòng = khác chủ đề, chỉ để tập chấm, không tính vào tỷ lệ trùng.
- Mỗi `cap-NN/` có `A.mp4`, `B.mp4` (liên kết tới bản gốc) và `sheet.jpg`: **4 khung trái = A, 4 khung phải = B**.
- Chấm: xem A và B, ghi `A` / `B` / `HÒA`. Không cho điểm.
- `SSIM`: 1,000 = y hệt nhau. Cặp trên 0,96 đã bị loại tự động.

## Cặp thật độc lập — chấm trước, 12 cặp

| # | chủ đề | A | B | dài A | dài B | SSIM | chọn |
|---|---|---|---|---|---|---|---|
| 01 | look-test-3 | `out/look-test-3/A-tech-brief-teal.mp4` | `out/look-test-3/B-kinetic-hyperframes.mp4` | 10 | 10 | 0.425 | B |
| 02 | ds-ong-tho-20s | `kits/ds-ong-tho-20s/out/ong-tho-20s.mp4` | `kits/ds-ong-tho-20s/out/v4/ong-tho-20s-v4.mp4` | 20 | 20 | 0.616 | B |
| 03 | ds-ong-tho-20s | `kits/ds-ong-tho-20s/out/ong-tho-20s.mp4` | `kits/ds-ong-tho-20s/out/v3/v3-category-archive.mp4` | 20 | 20 | 0.687 | A |
| 04 | ds-ong-tho-20s | `kits/ds-ong-tho-20s/out/v4/ong-tho-20s-v4.mp4` | `kits/ds-ong-tho-20s/out/v3/v3-category-archive.mp4` | 20 | 20 | 0.717 | HÒA |
| 05 | look-test-3 | `out/look-test-3/C-kinetic-remotion.mp4` | `out/look-test-3/C2-kinetic-ported.mp4` | 10.05 | 10.05 | 0.902 | B |
| 06 | ong-tho-ad | `kits/ong-tho-ad/out/ong-tho-real-v3.mp4` | `kits/ong-tho-ad/out/ong-tho-15s.mp4` | 15 | 15 | 0.953 | B |
| 09 | look-test-3 | `out/look-test-3/A-tech-brief-teal.mp4` | `out/look-test-3/C-kinetic-remotion.mp4` | 10 | 10.05 | 0.426 | B |
| 10 | look-test-3 | `out/look-test-3/B-kinetic-hyperframes.mp4` | `out/look-test-3/C2-kinetic-ported.mp4` | 10 | 10.05 | 0.855 | A |
| 31 | ds-ong-tho-20s | `kits/ds-ong-tho-20s/out/ong-tho-20s.mp4` | `kits/ds-ong-tho-20s/out/v2/ong-tho-20s-v2.mp4` | 20 | 20 | 0.689 | A |
| 33 | ds-ong-tho-20s | `kits/ds-ong-tho-20s/out/v2/ong-tho-20s-v2.mp4` | `kits/ds-ong-tho-20s/out/v4/ong-tho-20s-v4.mp4` | 20 | 20 | 0.719 | HÒA |
| 35 | nguyen-duc-binh | `work/framejam/nguyen-duc-binh/out/intro-v8-9x16.mp4` | `work/framejam/nguyen-duc-binh/out/intro-v10-9x16.mp4` | 19.83 | 19.83 | 0.940 | |
| 36 | nguyen-duc-binh | `work/framejam/nguyen-duc-binh/out/intro-v8-9x16.mp4` | `work/framejam/nguyen-duc-binh/out/intro-v11-9x16.mp4` | 19.83 | 19.83 | 0.934 | |

## Cặp dự phòng — khác chủ đề, 22 cặp

| # | chủ đề | A | B | dài A | dài B | chọn |
|---|---|---|---|---|---|---|
| 14 | khác chủ đề | `out/g3-samples/mascot-3d/master-9x16.mp4` | `out/g3-samples/explainer/master-9x16.mp4` | 14 | 14.42 | |
| 15 | khác chủ đề | `out/g3-samples/mascot-3d/master-9x16.mp4` | `out/g3-samples/product-launch/master-9x16.mp4` | 14 | 14.4 | |
| 16 | khác chủ đề | `out/g3-samples/documentary/master-9x16.mp4` | `out/g3-samples/whiteboard-draw/master-9x16.mp4` | 29.52 | 29.5 | |
| 17 | khác chủ đề | `out/g3-samples/documentary/master-9x16.mp4` | `out/g3-samples/news-reel/master-9x16.mp4` | 29.52 | 29.5 | |
| 18 | khác chủ đề | `out/g3-samples/documentary/master-9x16.mp4` | `out/g3-samples/system-decode/master-9x16.mp4` | 29.52 | 29.5 | |
| 19 | khác chủ đề | `out/g3-samples/documentary/master-9x16.mp4` | `out/g3-samples/property/master-9x16.mp4` | 29.52 | 29.5 | |
| 20 | khác chủ đề | `out/g3-samples/documentary/master-9x16.mp4` | `out/g3-samples/english-listening/master-9x16.mp4` | 29.52 | 29.5 | |
| 21 | khác chủ đề | `out/g3-samples/documentary/master-9x16.mp4` | `out/g3-samples/math-formula/master-9x16.mp4` | 29.52 | 29.5 | |
| 22 | khác chủ đề | `out/g3-samples/documentary/master-9x16.mp4` | `out/g3-samples/travel-spot/master-9x16.mp4` | 29.52 | 29.5 | |
| 23 | khác chủ đề | `out/g3-samples/documentary/master-9x16.mp4` | `out/g3-samples/woodcut-film/master-9x16.mp4` | 29.52 | 29.5 | |
| 24 | khác chủ đề | `out/g3-samples/documentary/master-9x16.mp4` | `out/g3-samples/life-problem/master-9x16.mp4` | 29.52 | 29.5 | |
| 25 | khác chủ đề | `out/g3-samples/documentary/master-9x16.mp4` | `out/g3-samples/kids-story/master-9x16.mp4` | 29.52 | 29.5 | |
| 26 | khác chủ đề | `out/g3-samples/documentary/master-9x16.mp4` | `out/g3-samples/big-canvas/master-9x16.mp4` | 29.52 | 29.5 | |
| 27 | khác chủ đề | `out/g3-samples/documentary/master-9x16.mp4` | `out/g3-samples/cinematic-explain/master-9x16.mp4` | 29.52 | 29.52 | |
| 28 | khác chủ đề | `out/g3-samples/documentary/master-9x16.mp4` | `out/g3-samples/review/master-9x16.mp4` | 29.52 | 29.4 | |
| 29 | khác chủ đề | `out/g3-samples/documentary/master-9x16.mp4` | `out/g3-samples/niche-explainer/master-9x16.mp4` | 29.52 | 29.5 | |
| 30 | khác chủ đề | `out/g3-samples/documentary/master-9x16.mp4` | `out/g3-samples/food-recipe/master-9x16.mp4` | 29.52 | 29.9 | |
| 07 | khác chủ đề (gộp nhầm) | `kits/kit-samples-1103/kinetic-type/out/kinetic-type.mp4` | `kits/kit-samples-1103/app-teardown/out/proof-15s.mp4` | 15.06 | 15.1 |  |
| 08 | khác chủ đề (gộp nhầm) | `kits/kit-samples-1103/kinetic-type/out/kinetic-type.mp4` | `kits/kit-samples-1103/app-teardown/out/v5b-honest.mp4` | 15.06 | 15.1 |  |
| 11 | khác chủ đề (gộp nhầm) | `kits/kit-samples-1103/farm/renders/farm.v1-sample.mp4` | `kits/kit-samples-1103/comic/renders/comic.mp4` | 21 | 19.76 |  |
| 12 | khác chủ đề (gộp nhầm) | `kits/kit-samples-1103/product-promo/renders/sokinl-ai.mp4` | `kits/kit-samples-1103/comic/renders/comic.mp4` | 18.1 | 19.76 |  |
| 13 | khác chủ đề (gộp nhầm: footage kho) | `kits/ds-ong-tho-20s/public/stock/coffee-pour.mp4` | `kits/ds-ong-tho-20s/public/stock/milk-pour.mp4` | 26.67 | 24.37 |  |

## Cặp trùng — không tính vào tỷ lệ, 4 cặp

Bốn cặp dưới đây là bản dựng thật nhưng **so sánh trùng** với cặp khác (SSIM giữa chúng ≥0,98).
Chấm thêm không tăng thông tin, chỉ làm tỷ lệ trùng trông đẹp hơn thực tế.

| # | chủ đề | A | B | trùng với |
|---|---|---|---|---|
| 32 | ds-ong-tho-20s | `kits/ds-ong-tho-20s/out/ong-tho-20s.mp4` | `kits/ds-ong-tho-20s/out/v3/ong-tho-20s-v3.mp4` | cặp 03 (v3 vs v3-category-archive, SSIM 0,988) |
| 34 | ds-ong-tho-20s | `kits/ds-ong-tho-20s/out/v4/ong-tho-20s-v4.mp4` | `kits/ds-ong-tho-20s/out/v3/ong-tho-20s-v3.mp4` | cặp 04 |
| 37 | nguyen-duc-binh | `work/framejam/nguyen-duc-binh/out/intro-v9-9x16.mp4` | `work/framejam/nguyen-duc-binh/out/intro-v10-9x16.mp4` | cặp 35 (v8 vs v9, SSIM 0,990) |
| 38 | nguyen-duc-binh | `work/framejam/nguyen-duc-binh/out/intro-v9-9x16.mp4` | `work/framejam/nguyen-duc-binh/out/intro-v11-9x16.mp4` | cặp 36 |

## Chốt tỷ lệ trùng

Chỉ tính trên cặp thật. Đủ 30 cặp thật thì ngưỡng là 21/30. Với 21 cặp hiện có, tạm tính trên 21: cần ≥15 cặp trùng.

Thiếu cặp thật thì chạy `node bench/rubric-video-9x16/tham-my/thu-hoach-cap.mjs` sau mỗi ca dựng 6h và 17h. Script tự thêm `cap-39`, `cap-40`, ... và bỏ qua cặp đã có.

## Cặp thật mới thêm tự động

| # | chủ đề | A | B | dài A | dài B | SSIM | chọn |
|---|---|---|---|---|---|---|---|
| 39 | shift:Ngay02_farm | `tmp/Ngay02_farm_v2_17h_Pro.mp4` | `tmp/Ngay02_farm_v1_6h_Basic.mp4` | 14.8 | 17.5 | 0.576 | |
| 40 | shift:Ngay04_comic | `tmp/Ngay04_comic_v2_17h_Pro.mp4` | `tmp/Ngay04_comic_v1_6h_Basic.mp4` | 15.4 | 16.9 | 0.749 | |
| 41 | tmp/verify-comic-1211 | `tmp/verify-comic-1211/renders/sokinl-ai-social.mp4` | `tmp/verify-comic-1211/renders/sokinl-ai.mp4` | 15.7 | 15.7 | 0.918 | |

| 42 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v9-hau-ky.mp4` | `footage-bum-danh-van-9x16/out/danh-van.v7-da.mp4` | 24.35 | 24.33 | 0.892 | |
| 43 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v9-hau-ky.mp4` | `footage-bum-danh-van-9x16/out/danh-van.v3-thong-nhat.mp4` | 24.35 | 24.33 | 0.874 | |
| 44 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v9-hau-ky.mp4` | `footage-bum-danh-van-9x16/out/danh-van.v4-be-ca.mp4` | 24.35 | 24.33 | 0.874 | |

| 45 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v9-hau-ky.mp4` | `footage-bum-danh-van-9x16/out/danh-van.v5-da-sac.mp4` | 24.35 | 24.33 | 0.875 | |
| 46 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v9-hau-ky.mp4` | `footage-bum-danh-van-9x16/out/danh-van.v8-hai-tu.mp4` | 24.35 | 24.33 | 0.894 | |
| 47 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v9-hau-ky.mp4` | `footage-bum-danh-van-9x16/out/danh-van.v2-du-cau.mp4` | 24.35 | 24.33 | 0.876 | |

| 48 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v9-hau-ky.mp4` | `footage-bum-danh-van-9x16/out/danh-van.v1-ban-dau.mp4` | 24.35 | 23.9 | 0.832 | |
| 49 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v9-hau-ky.mp4` | `footage-bum-danh-van-9x16/out/danh-van.v6-bang-van.mp4` | 24.35 | 24.33 | 0.892 | |
| 50 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v7-da.mp4` | `footage-bum-danh-van-9x16/out/danh-van.v1-ban-dau.mp4` | 24.33 | 23.9 | 0.907 | |

| 51 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v7-da.mp4` | `footage-bum-danh-van-9x16/out/danh-van.mp4` | 24.33 | 24.35 | 0.892 | |
| 52 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v7-da.mp4` | `footage-bum-danh-van-9x16/out/work-v9/cut-graded.mp4` | 24.33 | 24.4 | 0.869 | |
| 53 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v3-thong-nhat.mp4` | `footage-bum-danh-van-9x16/out/danh-van.v1-ban-dau.mp4` | 24.33 | 23.9 | 0.922 | |

| 54 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v3-thong-nhat.mp4` | `footage-bum-danh-van-9x16/out/danh-van.mp4` | 24.33 | 24.35 | 0.874 | |
| 55 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v3-thong-nhat.mp4` | `footage-bum-danh-van-9x16/out/work-v9/cut-graded.mp4` | 24.33 | 24.4 | 0.863 | |
| 56 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v4-be-ca.mp4` | `footage-bum-danh-van-9x16/out/danh-van.v1-ban-dau.mp4` | 24.33 | 23.9 | 0.922 | |

| 57 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v4-be-ca.mp4` | `footage-bum-danh-van-9x16/out/danh-van.mp4` | 24.33 | 24.35 | 0.874 | |
| 58 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v4-be-ca.mp4` | `footage-bum-danh-van-9x16/out/work-v9/cut-graded.mp4` | 24.33 | 24.4 | 0.863 | |
| 59 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v5-da-sac.mp4` | `footage-bum-danh-van-9x16/out/danh-van.v1-ban-dau.mp4` | 24.33 | 23.9 | 0.925 | |

| 60 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v5-da-sac.mp4` | `footage-bum-danh-van-9x16/out/danh-van.mp4` | 24.33 | 24.35 | 0.875 | |
| 61 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v5-da-sac.mp4` | `footage-bum-danh-van-9x16/out/work-v9/cut-graded.mp4` | 24.33 | 24.4 | 0.864 | |
| 62 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v8-hai-tu.mp4` | `footage-bum-danh-van-9x16/out/danh-van.v1-ban-dau.mp4` | 24.33 | 23.9 | 0.907 | |

| 63 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v8-hai-tu.mp4` | `footage-bum-danh-van-9x16/out/danh-van.mp4` | 24.33 | 24.35 | 0.894 | |
| 64 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v8-hai-tu.mp4` | `footage-bum-danh-van-9x16/out/work-v9/cut-graded.mp4` | 24.33 | 24.4 | 0.869 | |
| 65 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v2-du-cau.mp4` | `footage-bum-danh-van-9x16/out/danh-van.v1-ban-dau.mp4` | 24.33 | 23.9 | 0.926 | |

| 66 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v2-du-cau.mp4` | `footage-bum-danh-van-9x16/out/danh-van.mp4` | 24.33 | 24.35 | 0.876 | |
| 67 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v2-du-cau.mp4` | `footage-bum-danh-van-9x16/out/work-v9/cut-graded.mp4` | 24.33 | 24.4 | 0.865 | |
| 68 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v1-ban-dau.mp4` | `footage-bum-danh-van-9x16/out/danh-van.v6-bang-van.mp4` | 23.9 | 24.33 | 0.906 | |

| 69 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v1-ban-dau.mp4` | `footage-bum-danh-van-9x16/out/danh-van.mp4` | 23.9 | 24.35 | 0.832 | |
| 70 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v1-ban-dau.mp4` | `footage-bum-danh-van-9x16/out/work-v9/cut-graded.mp4` | 23.9 | 24.4 | 0.828 | |
| 71 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v6-bang-van.mp4` | `footage-bum-danh-van-9x16/out/danh-van.mp4` | 24.33 | 24.35 | 0.892 | |

| 72 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v6-bang-van.mp4` | `footage-bum-danh-van-9x16/out/work-v9/cut-graded.mp4` | 24.33 | 24.4 | 0.869 | |

| 73 | kits/ds-flow-saigon | `kits/ds-flow-saigon/out/cai-no/cai-no-v1.mp4` | `kits/ds-flow-saigon/out/cai-no-v2/cai-no-v1-chan-van.mp4` | 30 | 30.1 | 0.496 | |
| 74 | shift:Ngay05_option-compare | `tmp/Ngay05_option-compare_v2_17h_Pro.mp4` | `tmp/Ngay05_option-compare_v1_6h_Basic.mp4` | 32 | 36.8 | 0.917 | |

| 75 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v9-hau-ky.mp4` | `footage-bum-danh-van-9x16/out/work-v10/cut-graded.mp4` | 24.35 | 24.4 | 0.940 | |
| 76 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/work-v10/cut-graded.mp4` | `footage-bum-danh-van-9x16/out/danh-van.v7-da.mp4` | 24.4 | 24.33 | 0.861 | |
| 77 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/work-v10/cut-graded.mp4` | `footage-bum-danh-van-9x16/out/danh-van.v3-thong-nhat.mp4` | 24.4 | 24.33 | 0.856 | |

| 78 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v9-hau-ky.mp4` | `footage-bum-danh-van-9x16/out/work-v11/cut-graded.mp4` | 24.35 | 24.4 | 0.940 | |
| 79 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v9-hau-ky.mp4` | `footage-bum-danh-van-9x16/out/work-testA/cut-graded.mp4` | 24.35 | 24.4 | 0.940 | |
| 80 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/danh-van.v9-hau-ky.mp4` | `footage-bum-danh-van-9x16/out/work-testB/cut-graded.mp4` | 24.35 | 24.4 | 0.940 | |

| 81 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/work-v10/cut-graded.mp4` | `footage-bum-danh-van-9x16/out/danh-van.v4-be-ca.mp4` | 24.4 | 24.33 | 0.856 | |
| 82 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/work-v10/cut-graded.mp4` | `footage-bum-danh-van-9x16/out/danh-van.v5-da-sac.mp4` | 24.4 | 24.33 | 0.856 | |
| 83 | footage-bum-danh-van-9x16 | `footage-bum-danh-van-9x16/out/work-v10/cut-graded.mp4` | `footage-bum-danh-van-9x16/out/danh-van.v8-hai-tu.mp4` | 24.4 | 24.33 | 0.861 | |

## Cách chấm qua Telegram

```
node bench/rubric-video-9x16/tham-my/gui-cap.mjs next          # gửi cặp kế tiếp (sheet + A.mp4 + B.mp4)
node bench/rubric-video-9x16/tham-my/gui-cap.mjs chon A        # ghi kết quả vào bảng này
node bench/rubric-video-9x16/tham-my/gui-cap.mjs chon B
node bench/rubric-video-9x16/tham-my/gui-cap.mjs chon HOA
node bench/rubric-video-9x16/tham-my/gui-cap.mjs tien-do       # xem đã chấm mấy cặp
```

Ưu tiên cặp thật trước, dự phòng sau. Cặp đã gửi không gửi lại.
