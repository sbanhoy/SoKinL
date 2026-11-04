# Kế Hoạch Áp Dụng 13 Repository R&D Vào Hệ Thống SoKinL AI

Tài liệu thiết kế kiến trúc và lộ trình triển khai chi tiết: map toàn bộ 13 repository được khảo sát vào hệ sinh thái SoKinL AI Studio, xác định rõ vị trí đích, khối lượng công việc, chi phí và mức độ rủi ro.

---

## 1. Bản Đồ Áp Dụng Tổng Thể (System Architecture Mapping)

```mermaid
flowchart TD
    subgraph ReposRND["Kho R&D Khảo Sát (13 Repo)"]
        VS["video-shotcraft (13.8k⭐)"]
        AN["anatomy (21.1k⭐)"]
        LO["lemo-opuscar (8.2k⭐)"]
        MG["mg-styles-15 (2.3k⭐)"]
        I3["img2threejs (19.4k⭐)"]
        BP["dsh-blender-plugin (1.3k⭐)"]
        PF["printfilm (7.2k⭐)"]
        MM["Motion2MixamoRig"]
        DO["dioramas"]
        OC["OpenCreator"]
        JH["jianying-headless (404)"]
        OS["OpenShorts (404)"]
        SC["Seecut (404/NOASSERTION)"]
    end

    subgraph SoKinLSystem["SoKinL AI Production Ecosystem"]
        subgraph VideoKits["6 Kit Video Remotion 9:16"]
            TB["sokinl-kit-tech-brief"]
            PP["sokinl-kit-product-promo"]
            EX["sokinl-kit-explainer"]
            OCP["sokinl-kit-option-compare"]
        end
        subgraph StudioEngine["Engine & Kịch Bản Studio"]
            PL["Shot Planning & Director Protocol"]
            CS["Code-First Canvas/WebGL Renders"]
        end
        subgraph Visual3D["Nhánh Visual 3D & Web Landing"]
            WEB3D["Three.js Procedural Web Assets"]
            BL3D["Blender Headless Product Turntables"]
        end
    end

    VS -->|"124 Shot Cards Component"| TB
    VS -->|"Cinematic Shots Template"| PP
    AN -->|"Blueprint/Isometric SVG"| TB
    AN -->|"Technical Schematic"| EX
    LO -->|"51+ Phong cách code-first"| CS
    MG -->|"15 Motion Graphics Styles"| OCP
    I3 -->|"Procedural Three.js Models"| WEB3D
    BP -->|"Headless Turntable Renders"| BL3D
    PF -->|"Cinedance Shot Rules"| PL

    JH -.->|Bị chặn 404| X1["Không áp dụng"]
    OS -.->|Bị chặn 404| X2["Không áp dụng"]
    SC -.->|Bị chặn License| X3["Không áp dụng"]
    OC -.->|Cồng kềnh Monolith| X4["Theo dõi ý tưởng UX"]
    MM -.->|P2 Mocap| X5["Đưa vào hàng đợi 3D"]
    DO -.->|P2 Web Diorama| X6["Đưa vào hàng đợi Web"]
```

---

## 2. Phân Tích & Kế Hoạch Áp Dụng Chi Tiết Từng Repository

### Nhóm 1: Áp dụng ngay lập tức (`adopt-now`) — Giá trị cốt lõi cao nhất

#### 1. `video-shotcraft` (13.8k⭐, Apache-2.0)
- **Áp dụng vào đâu**: Nâng cấp trực tiếp 2 kit video Remotion chủ lực: `sokinl-kit-tech-brief` và `sokinl-kit-product-promo`.
- **Việc áp dụng cụ thể**: Trích xuất 124 công thức shot cards chuẩn điện ảnh thành thư viện component React/Remotion tái sử dụng (`src/components/shotcraft/`), tích hợp các preset chuyển động camera mượt mà, khung thẻ tính năng (feature callouts) và template giới thiệu sản phẩm.
- **File / Khu vực đích**: `~/.claude/skills/sokinl-kit-tech-brief/` & `sokinl-brand/components/shots/`.
- **Ước lượng công**: 1.5 ngày công (DSH thiết kế spec + Qoder port component sang chuẩn 9:16 Remotion).
- **Cần credit/tiền không**: **$0** (chạy code Remotion local, 0 token API bên ngoài).
- **Rủi ro license**: **Rất thấp** (Apache-2.0 hoàn toàn cho phép thương mại).
- **Hành động**: Đã tạo task spec triển khai `.agents/tasks/rnd-video-shotcraft-port.md`.

#### 2. `wheresryan22/anatomy` (21.1k⭐, MIT)
- **Áp dụng vào đâu**: Nâng cấp kit `sokinl-kit-tech-brief` và `sokinl-kit-explainer` với các cảnh minh họa bóc tách kỹ thuật.
- **Việc áp dụng cụ thể**: Thiết lập skill và component adapter biến các bản vẽ isometric SVG (blueprint cơ khí, vi mạch, cấu tạo hệ thống, tên lửa/động cơ) thành visual asset động có animation mượt mà, bốn sắc độ đổ bóng (4-tone shading) và khung readout thông số trực tiếp trong video.
- **File / Khu vực đích**: `~/.claude/skills/x-anatomy/` và thư viện SVG generator trong `tech-brief`.
- **Ước lượng công**: 1 ngày công (DSH viết spec + Qoder dựng Remotion SVG Wrapper).
- **Cần credit/tiền không**: **$0** (thuần SVG/CSS code-first, render siêu tốc).
- **Rủi ro license**: **Rất thấp** (MIT sạch).
- **Hành động**: Đã tạo task spec triển khai `.agents/tasks/rnd-anatomy-blueprint.md`.

#### 3. `lemomo-ai/lemo-opuscar` (8.2k⭐, MIT)
- **Áp dụng vào đâu**: Mở rộng look & format video cho SoKinL AI Studio, giải quyết bài toán định dạng explainer/phim ngắn.
- **Việc áp dụng cụ thể**: Tích hợp các phong cách làm video bằng code Canvas/WebGL (đặc biệt là 2 style giá trị cao: *Satellite Briefing* - phân tích vệ tinh dữ liệu và *Exploded Teardown* - bóc tách linh kiện đa tầng) vào pipeline sản xuất video lập trình.
- **File / Khu vực đích**: `.agents/formats/opuscar-styles/` và studio pipeline.
- **Ước lượng công**: 2 ngày công (Qoder thiết lập headless render runner và trích xuất 2 style chủ đạo).
- **Cần credit/tiền không**: **$0** (sử dụng Canvas/WebGL local, tiết kiệm hoàn toàn chi phí video diffusion).
- **Rủi ro license**: **Rất thấp** (MIT sạch).
- **Hành động**: Đã tạo task spec triển khai `.agents/tasks/rnd-lemo-opuscar-styles.md`.

---

### Nhóm 2: Thử nghiệm có chọn lọc (`pilot`)

#### 4. `Vincentwei1021/mg-styles-15` (2.3k⭐, MIT)
- **Áp dụng vào đâu**: Bổ sung hiệu ứng kinetic typography và dynamic motion graphics cho `sokinl-kit-option-compare` và `tech-brief`.
- **Việc áp dụng cụ thể**: Trích xuất chọn lọc mã nguồn của 15 phong cách MG mẫu (bỏ qua file video mẫu nặng >500MB), chuyển thể các chuyển động chữ và hiệu ứng thẻ so sánh sang component Remotion.
- **File / Khu vực đích**: `sokinl-brand/components/motion-graphics/`.
- **Ước lượng công**: 1 ngày công.
- **Cần credit/tiền không**: $0.
- **Rủi ro license**: Rất thấp (MIT).

#### 5. `img2threejs/img2threejs` (19.4k⭐, Apache-2.0)
- **Áp dụng vào đâu**: Nhánh phát triển web landing page tương tác 3D và tạo asset visual 3D procedural xoay 360 độ.
- **Việc áp dụng cụ thể**: Thí điểm tạo 1 mô hình 3D Three.js bằng code thuần từ ảnh chụp sản phẩm để làm hero element trên landing page giới thiệu tính năng của SoKinL AI.
- **File / Khu vực đích**: `web/landing/components/three-hero/`.
- **Ước lượng công**: 2 ngày công.
- **Cần credit/tiền không**: $0.
- **Rủi ro license**: Rất thấp (Apache-2.0).

#### 6. `sixtysevenlf/dsh-blender-plugin` (1.3k⭐, BSD-3-Clause / MIT)
- **Áp dụng vào đâu**: Pipeline render tự động 3D turntable trong Blender cho video quảng cáo sản phẩm.
- **Việc áp dụng cụ thể**: Thí điểm kết nối DSH/Worker với Blender headless thông qua 15 tools có sẵn trong plugin (`blender_rt_see`, `rt_do`, `rt_headless`) để render video xoay 360 độ (.mp4 9:16) của vỏ hộp/thiết bị tự động.
- **File / Khu vực đích**: `pipeline/blender-runner/`.
- **Ước lượng công**: 2 ngày công.
- **Cần credit/tiền không**: $0 (chạy local trên Mac mini).
- **Rủi ro license**: Rất thấp (BSD / MIT).

#### 7. `yi1108/printfilm` (7.2k⭐, MIT)
- **Áp dụng vào đâu**: Quy chuẩn đạo diễn phân cảnh (camera director) trong quy trình viết `shotlist.md` của SoKinL AI.
- **Việc áp dụng cụ thể**: Tiếp thu bộ quy tắc `cinedance-seedance` (quy định rõ ràng về khung hình đầu tiên phải có chủ thể hành động, cấm đổi góc máy nhảy trục, quy ước cự ly cận/trung/toàn cảnh) vào prompt kịch bản của DSH.
- **File / Khu vực đích**: `.agents/guidelines/DIRECTOR-RULES.md`.
- **Ước lượng công**: 0.5 ngày công.
- **Cần credit/tiền không**: $0.
- **Rủi ro license**: Rất thấp (MIT).

---

### Nhóm 3: Theo dõi định kỳ (`watch`)

#### 8. `MaxLiu22/Motion2MixamoRig` (1.7k⭐, Apache-2.0)
- **Đánh giá**: Rất hữu ích cho diễn hoạt nhân vật 3D avatar, nhưng hiện tại SoKinL AI Studio tập trung 100% vào motion graphics, video bóc tách kỹ thuật và video bán hàng 9:16. Chưa có nhu cầu cấp bách cho mocap nhân vật 3D.
- **Hành động**: Đưa vào backlog P2, theo dõi khi studio mở nhánh sản xuất nhân vật hoạt hình 3D.

#### 9. `blendi-remade/dioramas` (582⭐, MIT)
- **Đánh giá**: Dung lượng lớn (>300MB), thiên về web 3D interactive diorama hơn là video production.
- **Hành động**: Đưa vào backlog P2, xem xét áp dụng cho các landing page dự án đặc biệt.

#### 10. `krillinai/OpenCreator` (14.0k⭐, Apache-2.0)
- **Đánh giá**: All-in-one AI Creator workspace dạng monolithic, giao diện desktop phức tạp. SoKinL AI đã có kiến trúc headless tinh gọn và hiệu quả hơn nhiều.
- **Hành động**: Không cài đặt; chỉ theo dõi các pattern sinh storyboard prompt mới.

---

### Nhóm 4: Bị chặn (`blocked`) — Tuyệt đối không cài đặt

#### 11. `mcncarl/jianying-headless`
- **Lý do**: Repo gốc 404 (đã bị gỡ bỏ). Các fork trôi nổi trên GitHub không rõ nguồn gốc, rủi ro mã độc và thiếu tài liệu hỗ trợ phiên bản CapCut mới. SoKinL AI kiên định dùng Remotion + FFmpeg chuẩn mở.

#### 12. `OpenShorts`
- **Lý do**: Không xác định được repo chính thống (link gốc 404). SoKinL AI đã có kit `product-promo` làm video e-commerce chất lượng cao hơn.

#### 13. `Seecut`
- **Lý do**: Link gốc 404. Candidate `YeJe-cpu/SeeCut` có license NOASSERTION (chưa rõ điều khoản thương mại). Ngoài ra, công cụ này thiên về cắt video podcast/talking-head thô, không phù hợp với studio làm video lập trình từ số 0.

---

## 3. Danh Sách Task Spec Sẵn Sàng Giao Cho Qoder Worker

Để DSH có thể giao việc ngay trong các lượt tiếp theo mà không cần khảo sát lại, 3 task spec chuẩn template `.agents/task-template.md` đã được khởi tạo trong `.agents/tasks/`:

1. [`.agents/tasks/rnd-video-shotcraft-port.md`](file:///Users/luongthanhvanlong/Documents/VScode/Content%20Creater/.agents/tasks/rnd-video-shotcraft-port.md): Port 124 shot cards của `video-shotcraft` thành component thư viện cho kit `tech-brief` và `product-promo`.
2. [`.agents/tasks/rnd-anatomy-blueprint.md`](file:///Users/luongthanhvanlong/Documents/VScode/Content%20Creater/.agents/tasks/rnd-anatomy-blueprint.md): Tích hợp engine vẽ isometric blueprint SVG của `anatomy` vào `sokinl-kit-tech-brief`.
3. [`.agents/tasks/rnd-lemo-opuscar-styles.md`](file:///Users/luongthanhvanlong/Documents/VScode/Content%20Creater/.agents/tasks/rnd-lemo-opuscar-styles.md): Thiết lập 2 phong cách video code-first (Satellite Briefing & Exploded Teardown) từ `lemo-opuscar`.
