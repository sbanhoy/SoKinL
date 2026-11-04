# Danh Mục Cụm Năng Lực Studio (Studio Groups Master Catalog)

**Cập nhật:** 2026-10-27  
**Cơ chế phân loại:** 4 Group chuyên trách ánh xạ trực tiếp thành 4 Module cốt lõi của SoKinL AI Studio (`editor.kimminso.com`).  
**So với catalog cũ (`REPOS-3D-VIDEO.md`):** Bản catalog cũ phân loại theo 4 verdict đánh giá sơ bộ và tạm bỏ qua các repo lớn >200MB (`dioramas`, `mg-styles-15`). Bản catalog GROUPS mới này chính thức **cài đặt trọn vẹn đầy đủ 9/9 repository** vào cấu trúc cụm module `studio-groups/`, bảo đảm không cherry-pick và chứng minh kiến trúc studio hoàn chỉnh.

---

## 1. Bảng Tổng Hợp 4 Group × 9 Repository

| Group | Repository | Giấy phép | Stars | Kích thước | Trạng thái cài đặt | Commit Hash | Module tương ứng trong Studio | Link Manifest |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :--- | :---: |
| **Group 1: 3D & Animation** | `img2threejs/img2threejs` | Apache-2.0 | 19,390 | 7.1 MB | Đã cài (`studio-groups/3d/`) | `954cd58` | **3D Showcase**: Sinh mesh 3D procedural từ ảnh 2D tĩnh | [Manifest 3D](file:///studio-groups/3d/MANIFEST.md) |
| **Group 1: 3D & Animation** | `MaxLiu22/Motion2MixamoRig` | Apache-2.0 | 1,716 | 70 MB | Đã cài (`studio-groups/3d/`) | `f05a718` | **3D Avatar**: Mocap retargeting sang rig Mixamo | [Manifest 3D](file:///studio-groups/3d/MANIFEST.md) |
| **Group 1: 3D & Animation** | `sixtysevenlf/dsh-blender-plugin` | BSD-3 / MIT | 1,339 | 7.3 MB | Đã cài (`studio-groups/3d/`) | `f9f115f` | **Blender Turntable**: Render video 360° sản phẩm headless | [Manifest 3D](file:///studio-groups/3d/MANIFEST.md) |
| **Group 1: 3D & Animation** | `blendi-remade/dioramas` | MIT | 582 | ~306 MB | Đã cài (`studio-groups/3d/`) *(Repo lớn)* | `868539f` | **Diorama Presets**: Sân khấu 3D cinematic tương tác | [Manifest 3D](file:///studio-groups/3d/MANIFEST.md) |
| **Group 2: Programmatic Video** | `Vincentwei1021/video-shotcraft` | Apache-2.0 | 13,861 | 118 MB | Đã cài (`studio-groups/video/`) | `43bd349` | **Cinematic Shots**: 124 shot cards điện ảnh Remotion | [Manifest Video](file:///studio-groups/video/MANIFEST.md) |
| **Group 2: Programmatic Video** | `lemomo-ai/lemo-opuscar` | MIT | 8,171 | 185 MB | Đã cài (`studio-groups/video/`) | `413a6bd` | **Canvas/WebGL Styles**: Video engine 51+ styles $0 API | [Manifest Video](file:///studio-groups/video/MANIFEST.md) |
| **Group 2: Programmatic Video** | `Vincentwei1021/mg-styles-15` | MIT | 2,289 | ~567 MB | Đã cài (`studio-groups/video/`) *(Repo lớn)* | `49052d8` | **Kinetic Typography**: 15 mẫu Motion Graphics động | [Manifest Video](file:///studio-groups/video/MANIFEST.md) |
| **Group 2: Programmatic Video** | `yi1108/printfilm` | MIT | 7,161 | 82 MB | Đã cài (`studio-groups/video/`) | `62f8d95` | **Director Engine**: Đạo diễn kịch bản & camera Seedance | [Manifest Video](file:///studio-groups/video/MANIFEST.md) |
| **Group 3: Blueprint** | `wheresryan22/anatomy` | MIT | 21,180 | 39 MB | Đã cài (`studio-groups/blueprint/`) | `1482e84` | **Isometric Schematic**: Sơ đồ kỹ thuật bóc tách SVG | [Manifest Blueprint](file:///studio-groups/blueprint/MANIFEST.md) |
| **Group 4: Auto-Edit** | *(Placeholder định hướng)* | — | — | — | *Định hướng nghiên cứu P2* | — | **Smart Auto-Cut**: Tự động cắt dead air & sinh subtitle | *Đang khảo sát* |

---

## 2. Điểm Khác Biệt Giữa Bản Catalog GROUPS Mới & Catalog Cũ

1. **Cài đặt trọn vẹn (No Cherry-picking):**
   - Bản cũ bỏ qua `blendi-remade/dioramas` (~306MB) và `Vincentwei1021/mg-styles-15` (~567MB) do bộ lọc >200MB.
   - Bản mới đã cài đặt đầy đủ cả 2 repo này với cờ `--depth 1`, tận dụng 41GB dung lượng đĩa khả dụng mà không gây cạn kiệt tài nguyên Mac mini.
2. **Kiến trúc hướng Module hóa (Studio-first Architecture):**
   - Catalog cũ xếp theo phán quyết hành động (`adopt-now`, `pilot`, `watch`, `blocked`).
   - Catalog mới phân chia rành mạch theo cụm nghiệp vụ, cung cấp Blueprint toàn diện [STUDIO-COMPLETE.md](file:///studio-groups/STUDIO-COMPLETE.md) để các kỹ sư Qoder và Gemini thi công theo từng module.
3. **Tính độc lập và an toàn tuyệt đối:**
   - 9 repo được cô lập hoàn toàn trong `studio-groups/`, không làm ô nhiễm các kit Remotion chuẩn trong `~/.claude/skills/` hay làm gián đoạn mã nguồn studio live `sokinl-ai/**`.
