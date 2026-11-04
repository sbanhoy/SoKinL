# Tổng Hợp & Phân Loại Các Repository AI Dựng Hình 3D & Video Bằng Code

Tài liệu tổng hợp và phân loại chi tiết các repository GitHub, công cụ và AI Agent skills được trích xuất từ chuỗi video và hình ảnh.

---

## 1. Phân loại theo từng Nguồn (Ảnh & Video)

### Ảnh 1 (`1301.jpg`)
* **`wheresryan22/anatomy`**
  * **Đặc điểm**: Đạt ~19.000 stars chỉ sau 2 tuần ra mắt.
  * **Chức năng**: Bộ kỹ năng (AI Agent Skill) hướng dẫn AI thiết kế và vẽ sơ đồ bóc tách kỹ thuật, cấu tạo máy móc phức tạp dạng blueprint/schematic (ví dụ minh họa động cơ tên lửa *Raptor 2*).

### Video (`1300.mp4` - 8 Repo AI 3D & Video)
1. **`img2threejs`** (~18.6k stars): Đưa vào một ảnh 2D tham chiếu, dùng AI Agent và code Three.js thuần tái tạo thành vật thể 3D kèm cơ chế kiểm soát chất lượng (quality-gated) và tạo animation.
2. **`MaxLiu22/Motion2MixamoRig`** (~1.4k stars): Trích xuất chuyển động người từ video clip hoặc ảnh tĩnh thông thường rồi retarget trực tiếp vào khung xương nhân vật Adobe Mixamo (.glb/.fbx), thay thế thiết bị mocap đắt tiền.
3. **`sixtysevenlf/dsh-blender-plugin`** (~1.0k stars): Cầu nối thời gian thực giữa AI Agent (DeepSeek Harness / Claude Code) và Blender, cung cấp 15 công cụ tự động hóa dựng hình, render và kiểm thử trực tiếp trong Blender.
4. **`blendi-remade/dioramas`** (~420 stars): Framework mã nguồn mở tích hợp asset AI thành website 3D tương tác phong cách điện ảnh (cinematic web) chạy trên Three.js và WebGL.
5. **`Vincentwei1021/video-shotcraft`** (~12.8k stars): Kỹ năng dành cho Claude Code & Codex sử dụng framework Remotion để lập trình video giới thiệu sản phẩm chuẩn điện ảnh, tích hợp 152 công thức shot card và hơn 200 bản xem trước chuyển động.
6. **`lemomo-ai/lemo-opuscar`** (~5.0k stars): Bộ công cụ sản xuất video hoàn toàn bằng code (Canvas / WebGL / TTS) với 51+ phong cách phim khác nhau, không cần sử dụng các model video AI khuếch tán tốn tài nguyên.
7. **`mcncarl/jianying-headless`** (~3.6k stars): Điều khiển công cụ dựng CapCut / JianYing Pro ngầm từ dòng lệnh qua file JSON draft, cho phép render và dựng video hàng loạt mà không cần thao tác thủ công trên giao diện.
8. **`Vincentwei1021/mg-styles-15`** (~1.7k stars): Thư viện mã nguồn mở cung cấp 15 phong cách Motion Graphics mẫu kèm toàn bộ prompt, mã nguồn code và video thành phẩm để học hỏi và tùy biến.

### Ảnh 2 (`1298.jpg`)
* **`OpenShorts`**
  * **Chức năng**: Hệ thống tự động phân tích và tạo video ngắn (Shorts / Reels / TikTok) phục vụ bán hàng/E-commerce chỉ từ một đường link sản phẩm.

### Ảnh 3 (`1299.jpg`)
* **`krillinai/OpenCreator`**
  * **Chức năng**: Không gian làm việc AI mã nguồn mở tất cả trong một (all-in-one workspace) dành cho nhà sáng tạo nội dung; hỗ trợ viết kịch bản, sinh storyboard, tạo avatar, voiceover, lồng tiếng và chỉnh sửa video đa kênh.

### Ảnh 4 (`1296.jpg`)
* **`Seecut`**
  * **Chức năng**: Công cụ mã nguồn mở hỗ trợ tự động hóa cắt ghép, loại bỏ khoảng lặng, lọc cảnh và biên tập video bằng AI.

### Ảnh 5 (`1297.jpg`)
* **`yi1108/printfilm`**
  * **Chức năng**: Video engine mã nguồn mở hỗ trợ biên tập, xử lý luồng dựng phim và kết xuất video lập trình theo kịch bản.

---

## 2. Bảng Phân Loại Theo Nhóm Ứng Dụng Chuyên Môn

| Nhóm chức năng | Tên Repository / Skill | Link tham khảo | Mô tả ngắn gọn |
| :--- | :--- | :--- | :--- |
| **Dựng 3D & Animation bằng Code** | `img2threejs` | `github.com/img2threejs/img2threejs` | Tạo mô hình 3D Three.js từ ảnh 2D bằng code thuần |
| | `Motion2MixamoRig` | `github.com/MaxLiu22/Motion2MixamoRig` | Chuyển động người từ video sang nhân vật Mixamo |
| | `dsh-blender-plugin` | `github.com/sixtysevenlf/dsh-blender-plugin` | AI Agent điều khiển dựng hình trong Blender |
| | `dioramas` | `github.com/blendi-remade/dioramas` | Dựng web 3D tương tác kiểu điện ảnh (Three.js/WebGL) |
| **Sản xuất Video lập trình (Programmatic Video)** | `video-shotcraft` | `github.com/Vincentwei1021/video-shotcraft` | Làm video sản phẩm bằng Remotion + Claude Code/Codex |
| | `lemo-opuscar` | `github.com/lemomo-ai/lemo-opuscar` | Tự sinh phim ngắn bằng code với 51+ style có sẵn |
| | `mg-styles-15` | `github.com/Vincentwei1021/mg-styles-15` | 15 mẫu code và prompt tạo Motion Graphics |
| | `printfilm` | `github.com/yi1108/printfilm` | Engine mã nguồn mở biên tập và xuất video bằng code |
| **Tự động hóa Biên tập & Cắt dựng hàng loạt** | `jianying-headless` | `github.com/mcncarl/jianying-headless` | Điều khiển CapCut/JianYing hàng loạt từ CLI |
| | `Seecut` | `github.com/seecut` | AI tự động cắt ghép, lọc cảnh và biên tập video |
| | `OpenShorts` | `github.com/openshorts` | Tạo video ngắn bán hàng tự động từ URL sản phẩm |
| | `OpenCreator` | `github.com/krillinai/OpenCreator` | AI workspace toàn diện từ kịch bản đến video hoàn thiện |
| **Thiết kế kỹ thuật & Blueprint** | `wheresryan22/anatomy` | `github.com/wheresryan22/anatomy` | Kỹ năng AI vẽ sơ đồ kỹ thuật, mặt cắt chi tiết động cơ |