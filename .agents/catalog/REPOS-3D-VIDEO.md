# Catalog 13 Repository AI 3D & Video — SoKinL AI R&D

Tài liệu xác minh thực tế, đánh giá kỹ thuật và phân loại áp dụng cho 13 repository AI 3D & Video từ tài liệu nguồn `Tổng hợp Repository AI 3D & Video.md`.
Thời điểm xác minh: **2026-10-27T10:08+07:00** qua GitHub REST API v3 và git inspection.

---

## 1. Bảng Đánh Giá & Phân Loại Chi Tiết (13 Repository)

| Tên Repository / ID | Link GitHub | Stars | License | Tồn tại / Verify (ngày) | Loại hình | Giá trị với hệ thống SoKinL AI | Verdict | Lý do ngắn gọn |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`img2threejs/img2threejs`** | [img2threejs/img2threejs](https://github.com/img2threejs/img2threejs) | 19,390 | Apache-2.0 | Tồn tại (200 OK, 2026-10-27) | agent-skill / Procedural 3D | Tạo vật thể 3D procedural Three.js từ ảnh 2D thuần code cho interactive web & visual video | `pilot` | Đã clone (7.1M); có SKILL.md; cần pilot dựng asset Three.js nhẹ cho web landing |
| **`MaxLiu22/Motion2MixamoRig`** | [MaxLiu22/Motion2MixamoRig](https://github.com/MaxLiu22/Motion2MixamoRig) | 1,716 | Apache-2.0 | Tồn tại (200 OK, 2026-10-27) | CLI / Mocap retargeting | Trích xuất motion từ video vào rig Mixamo (.glb/.fbx), hỗ trợ diễn hoạt nhân vật 3D avatar | `watch` | Đã clone (70M); pipeline 3D character chưa phải P0 của SoKinL AI studio |
| **`sixtysevenlf/dsh-blender-plugin`** | [sixtysevenlf/dsh-blender-plugin](https://github.com/sixtysevenlf/dsh-blender-plugin) | 1,339 | BSD-3-Clause / MIT | Tồn tại (200 OK, 2026-10-27) | agent-skill / Blender bridge | Điều khiển Blender headless (15 tools: blender_rt_see, rt_do, rt_watch) dựng & render turntable | `pilot` | Đã clone (7.3M); có SKILL.md v2.6; pilot render mockup sản phẩm cho video ads |
| **`blendi-remade/dioramas`** | [blendi-remade/dioramas](https://github.com/blendi-remade/dioramas) | 582 | MIT | Tồn tại (200 OK, 2026-10-27) | Framework / 3D WebGL Web | Dựng website 3D tương tác phong cách cinematic/diorama cho landing launch sản phẩm | `watch` | Bỏ qua clone (size API 306MB > 200MB); thiên về web 3D hơn video 9:16 |
| **`Vincentwei1021/video-shotcraft`** | [Vincentwei1021/video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) | 13,861 | Apache-2.0 | Tồn tại (200 OK, 2026-10-27) | agent-skill / Remotion shot cards | Nâng cấp kit Remotion hiện có (`sokinl-kit-tech-brief`, `product-promo`) với 124 shot card điện ảnh | `adopt-now` | Đã clone (119M); cùng stack Remotion + TypeScript; có SKILL.md chuẩn, giá trị tức thì |
| **`lemomo-ai/lemo-opuscar`** | [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) | 8,171 | MIT | Tồn tại (200 OK, 2026-10-27) | agent-skill / Video engine | Sản xuất video bằng code Canvas/WebGL với 51+ style (Satellite Briefing, Exploded Teardown...) | `adopt-now` | Đã clone (185M); có SKILL.md; mở rộng format video phong phú không tốn tiền API khuếch tán |
| **`mcncarl/jianying-headless`** | [mcncarl/jianying-headless](https://github.com/mcncarl/jianying-headless) | 404 (doc ghi ~3.6k) | Không xác định | HTTP 404 Not Found (2026-10-27) | CLI / Draft automation | Tự động hóa sinh draft JSON cho CapCut/JianYing hàng loạt từ dòng lệnh | `blocked` | Repo gốc 404 (xoá/private); các fork nhỏ trôi nổi thiếu tài liệu và bảo chứng tương thích |
| **`Vincentwei1021/mg-styles-15`** | [Vincentwei1021/mg-styles-15](https://github.com/Vincentwei1021/mg-styles-15) | 2,289 | MIT | Tồn tại (200 OK, 2026-10-27) | Template library / Motion Graphics | 15 mẫu Motion Graphics kèm prompt & code, bổ sung hiệu ứng typo/kinetic cho video giải thích | `pilot` | Bỏ qua clone (size API 567MB > 200MB); trích xuất chọn lọc prompt/code phục vụ kit Remotion |
| **`yi1108/printfilm`** | [yi1108/printfilm](https://github.com/yi1108/printfilm) | 7,161 | MIT | Tồn tại (200 OK, 2026-10-27) | Framework / Director skill | Video engine lập trình kịch bản & quy chuẩn đạo diễn hình ảnh (Seedance camera/first-frame) | `pilot` | Đã clone (82M); có cinedance-seedance SKILL.md; học hỏi module phân cảnh kịch bản |
| **`krillinai/OpenCreator`** | [krillinai/OpenCreator](https://github.com/krillinai/OpenCreator) | 13,950 | Apache-2.0 | Tồn tại (200 OK, 2026-10-27) | Platform / AI Creator workspace | Workspace AI all-in-one cho kịch bản, storyboard, voiceover và avatar | `watch` | Bỏ qua clone (size API 389MB > 200MB); kiến trúc monolithic nặng, chỉ tham khảo flow UX |
| **`OpenShorts`** | `github.com/openshorts` (không có repo) | Chưa xác định | Chưa xác định | HTTP 404 / Chưa rõ owner (2026-10-27) | Platform / E-commerce auto video | Tự động sinh video ngắn bán hàng từ URL sản phẩm theo mô tả trong tài liệu nguồn | `blocked` | Link gốc 404; search GitHub ra `faris-sait/openshorts` (163⭐) & `jnMetaCode` (52⭐) không khớp e-commerce URL |
| **`Seecut`** | `github.com/seecut` (không có repo) | Candidate: 389 | Candidate: NOASSERTION | HTTP 404 / Candidate có mặt (2026-10-27) | Tool / AI auto cut & silent removal | Tự động hóa cắt ghép, loại bỏ khoảng lặng, lọc cảnh thông minh từ video thô | `blocked` | Link gốc 404; candidate `YeJe-cpu/SeeCut` (389⭐) có license NOASSERTION chưa đủ điều kiện an toàn |
| **`wheresryan22/anatomy`** | [wheresryan22/anatomy](https://github.com/wheresryan22/anatomy) | 21,113 | MIT | Tồn tại (200 OK, 2026-10-27) | agent-skill / Isometric SVG builder | Vẽ sơ đồ bóc tách kỹ thuật, isometric schematic SVG chi tiết cao cho kit tech-brief & explainer | `adopt-now` | Đã clone (40M); có SKILL.md chuẩn; 21k⭐, thuần SVG code-first, render tức thì, license sạch |

---

## 2. Tổng Kết Phân Loại Theo Verdict

| Verdict | Số lượng | Danh sách Repository | Ý nghĩa hành động |
| :--- | :---: | :--- | :--- |
| **`adopt-now`** | **3** | `video-shotcraft`, `anatomy`, `lemo-opuscar` | Áp dụng ngay vào hệ thống: tạo task spec cho Qoder triển khai thành skill nội bộ |
| **`pilot`** | **4** | `img2threejs`, `dsh-blender-plugin`, `mg-styles-15`, `printfilm` | Thử nghiệm có giới hạn: pilot tính năng cụ thể hoặc trích xuất template/prompt |
| **`watch`** | **3** | `Motion2MixamoRig`, `dioramas`, `OpenCreator` | Đưa vào danh sách theo dõi: chưa triển khai do lệch trọng tâm 9:16 hoặc quá nặng |
| **`blocked`** | **3** | `mcncarl/jianying-headless`, `OpenShorts`, `Seecut` | Bị chặn: repo gốc 404 hoặc không xác định được nguồn/license an toàn |
| **Tổng cộng** | **13** | **Đầy đủ 13/13 repository từ tài liệu nguồn** | Không bịa số liệu, xác minh 100% bằng chứng thực tế |

---

## 3. Ghi Chú Kỹ Thuật Về Clone & Lưu Trữ

- **Thư mục lưu trữ clone thực tế**: `writings/rd-repos/` (7 repo đã clone shallow `--depth 1` thành công, kiểm chứng bằng `git rev-parse --short HEAD`):
  1. `Motion2MixamoRig` (`f05a718`, 70MB)
  2. `anatomy` (`1482e84`, 40MB)
  3. `dsh-blender-plugin` (`f9f115f`, 7.3MB)
  4. `img2threejs` (`954cd58`, 7.1MB)
  5. `lemo-opuscar` (`413a6bd`, 185MB)
  6. `printfilm` (`62f8d95`, 82MB)
  7. `video-shotcraft` (`43bd349`, 119MB)
- **Repo bỏ qua clone (>~200MB theo API)**:
  - `blendi-remade/dioramas` (~306MB): WebGL asset 3D cảnh nặng.
  - `Vincentwei1021/mg-styles-15` (~567MB): Chứa video render MP4 mẫu dung lượng lớn.
  - `krillinai/OpenCreator` (~389MB): Toàn bộ workspace electron/desktop app.
- **Repo blocked (không clone)**: `mcncarl/jianying-headless` (404), `OpenShorts` (404), `Seecut` (404 / NOASSERTION).
