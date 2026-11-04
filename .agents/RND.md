# Mô Hình Phòng R&D Thay Thế — SoKinL AI Studio

Tài liệu vận hành mô hình Nghiên cứu & Phát triển (R&D Operator Model) tự động dành cho công ty khi **không có bộ phận R&D chuyên trách con người**.
Hệ thống sử dụng liên minh AI 3 cấp (CEO anh Long + Tổng chỉ huy DSH + Kỹ sư thực thi Worker Qoder/Gemini) để liên tục cập nhật công nghệ AI tiên tiến toàn cầu vào sản xuất video thực tế.

---

## 1. Phân Định Vai Trò Trong Phòng R&D Thay Thế

| Vai trò | Chủ thể | Nhiệm vụ chính trong chu trình R&D | Quyền hạn & Giới hạn |
| :--- | :--- | :--- | :--- |
| **CEO / Product Sponsor** | **Anh Long** | - Duyệt định hướng chiến lược và các đề xuất rủi ro cao (`risk=high`).<br>- Duyệt chi tiêu ngân sách / API credit mới.<br>- Phê duyệt chính thức việc hợp nhất tính năng lớn vào sản phẩm golive. | Quyền tối cao, phê duyệt mọi can thiệp tầng đóng băng và chi phí. |
| **Head of R&D & Architect** | **DSH (DeepSeek Harness)** | - Horizon scanning: Quét công nghệ mới hàng tuần từ GitHub, arXiv, HuggingFace.<br>- Khảo sát, viết tài liệu kiến trúc, task spec và tiêu chuẩn nghiệm thu đo lường được.<br>- Duyệt task thường (G1), đánh giá kết quả từ worker và cập nhật changelog R&D. | Không tự code/render nặng; kiểm tra bằng script verify và nhật ký kết quả ngắn gọn. |
| **R&D Engineers (Workers)** | **Qoder Worker (ưu tiên)** & **Gemini 4 (fallback)** | - Kỹ sư thi công thực tế: Clone repo, verify môi trường, port component, chạy test benchmark.<br>- Báo cáo kết quả bằng số liệu đo lường cụ thể (benchmark, thời gian, FPS, kích thước, QC pass/fail). | Chỉ ghi trong `write_scope` được giao; không tự ý thay đổi hệ thống ngoài task. |

---

## 2. Chu Trình R&D 6 Bước Khép Kín (R&D Operating Cycle)

Chu trình vận hành theo vòng tròn lặp lại định kỳ:

```mermaid
flowchart LR
    SCAN["1. Horizon Scan<br>(Quét hàng tuần)"] --> VERIFY["2. Verify Thực Tế<br>(API, stars, license)"]
    VERIFY --> PILOT["3. Pilot Nhỏ<br>(Thử nghiệm trong sandbox)"]
    PILOT --> EVAL["4. Eval Đo Lường<br>(Chất lượng/Thời gian/Credit)"]
    EVAL --> ADOPT["5. Adopt Chuẩn Hóa<br>(Ghi RND-CHANGELOG)"]
    ADOPT --> RETIRE["6. Retire & Dọn Dẹp<br>(Lưu trữ hoặc gỡ bỏ)"]
    RETIRE -.-> SCAN
```

1. **Horizon Scan (Quét định kỳ hàng tuần)**:
   - DSH quét các nguồn thông tin công nghệ: GitHub Trending, Awesome-AI, tài liệu do anh Long gửi, paper mới về Computer Vision/Generative Video/3D.
   - Lọc các ứng viên tiềm năng có tính tương thích cao với hệ thống SoKinL AI (Remotion, WebGL, 3D, Audio TTS).
2. **Verify Thực Tế (Xác minh không bịa đặt)**:
   - Worker chạy script tự động kiểm tra GitHub API: repo có tồn tại không (tránh 404), số stars thực tế, ngày commit cuối cùng, giấy phép mã nguồn (`license`).
   - Clone shallow `--depth 1` các repo nhẹ (<200MB) vào `writings/rd-repos/` để khảo sát cấu trúc mã nguồn.
   - Xếp loại sơ bộ vào bảng Catalog theo 4 verdict: `adopt-now`, `pilot`, `watch`, `blocked`.
3. **Pilot Nhỏ (Thí điểm trong sandbox)**:
   - Triển khai thí điểm tính năng trong một nhánh cô lập hoặc dự án mẫu nhỏ (micro-pilot) mà không làm ảnh hưởng đến các kit đang sản xuất.
   - Thử nghiệm 1-2 tính năng trọng tâm (ví dụ: render 1 shot card, vẽ 1 sơ đồ isometric SVG, render 1 turntable).
4. **Eval Đo Lường (Đánh giá định lượng)**:
   - Đo lường 3 chỉ số cốt lõi:
     - **Chất lượng đầu ra**: Độ phân giải, tính thẩm mỹ, đúng chuẩn 9:16 (1080×1920) 30fps.
     - **Tốc độ render**: Thời gian hoàn thành trên phần cứng Mac mini (giây/khung hình).
     - **Chi phí**: Số token tiêu thụ, credit Qoder, chi phí API ($0 là tối ưu).
5. **Adopt Chuẩn Hóa (Đưa vào sản xuất & ghi nhận changelog)**:
   - Chuyển mã nguồn đã kiểm chứng vào kit chính thức của SoKinL AI (`sokinl-brand/components/` hoặc template kit).
   - Cập nhật đầy đủ vào nhật ký phát triển [`.agents/RND-CHANGELOG.md`](file:///Users/luongthanhvanlong/Documents/VScode/Content%20Creater/.agents/RND-CHANGELOG.md).
6. **Retire & Dọn Dẹp**:
   - Gỡ bỏ các module lỗi thời, dọn dẹp các thư mục clone thử nghiệm tạm thời để bảo toàn dung lượng ổ cứng.

---

## 3. Các Cổng Kiểm Soát Nghiêm Ngặt (Quality & Safety Gates)

Mọi công nghệ muốn được adopt vào hệ sinh thái SoKinL AI đều phải vượt qua 4 cổng bắt buộc:

- **Gate 1: Pháp lý & Giấy phép (License Gate)**:
  - Chỉ chấp nhận các giấy phép mã nguồn mở sạch cho phép mục đích thương mại: `MIT`, `Apache-2.0`, `BSD-2/3-Clause`, `ISC`.
  - Từ chối hoặc đưa vào diện `blocked` đối với các repo không rõ license, `NOASSERTION`, hoặc giấy phép phi thương mại (CC-BY-NC, GPL hạn chế thương mại đóng).
- **Gate 2: Bảo vệ tầng đóng băng (Frozen Layer Gate)**:
  - Tuyệt đối không can thiệp hoặc ghi đè trực tiếp vào các skill lõi đang ổn định (`~/.claude/skills/**`, `sokinl-ai/**`).
  - Các kỹ năng bổ trợ bên thứ ba phải đặt tiền tố `x-` (ví dụ `x-video-shotcraft`, `x-anatomy`) và kết nối qua symlink hoặc adapter.
- **Gate 3: Cơ chế hoàn tác tức thì (Rollback Gate)**:
  - Mỗi thay đổi phải có khả năng rollback ngay lập tức chỉ bằng cách tắt cờ (flag), xóa symlink hoặc revert 1 commit mà không gây sụp đổ hệ thống studio.
- **Gate 4: Đo lường trước/sau (A/B Benchmark Gate)**:
  - Bắt buộc phải có bằng chứng số liệu so sánh trước và sau khi áp dụng: thời gian render không tăng quá 20%, không tiêu tốn thêm credit ngoài dự toán.

---

## 4. Các Artifact Cố Định Của Hệ Thống R&D

Để thông tin được lưu giữ liên tục và minh bạch qua nhiều phiên làm việc:

1. **Thư mục Catalog**: [`.agents/catalog/`](file:///Users/luongthanhvanlong/Documents/VScode/Content%20Creater/.agents/catalog/)
   - `REPOS-3D-VIDEO.md`: Bảng catalog tổng hợp các repo đã khảo sát kèm verdict.
   - `THIRD-PARTY-SKILLS.md`: Danh mục các skill Claude/Codex trích xuất kèm hướng dẫn.
   - `APPLY-TO-SYSTEM.md`: Bản đồ kiến trúc chi tiết map công nghệ vào hệ thống.
   - `source/`: Bản lưu trữ vĩnh viễn các tài liệu đầu vào gốc.
2. **Nhật ký R&D Changelog**: [`.agents/RND-CHANGELOG.md`](file:///Users/luongthanhvanlong/Documents/VScode/Content%20Creater/.agents/RND-CHANGELOG.md)
   - Lưu trữ lịch sử từng vòng nghiên cứu theo thứ tự mới nhất ở trên đầu.
3. **Kho thí nghiệm mã nguồn**: `writings/rd-repos/`
   - Chứa các bản clone nông (`--depth 1`) phục vụ nghiên cứu và trích xuất component.
4. **Hàng đợi Task R&D**: `.agents/tasks/rnd-*.md`
   - Các task spec đã soạn sẵn đúng template để giao việc ngay cho Qoder.

---

## 5. Quy Ước Vận Hành Cốt Lõi (Golden Rules)

1. **Nhịp quét hàng tuần**: Tối thiểu 1 tuần chạy 1 vòng horizon scan cập nhật catalog.
2. **Catalog trước, cài đặt sau**: Bất kỳ repo hay thư viện mới nào cũng phải được ghi nhận và đánh giá trong catalog trước khi được phép clone hoặc áp dụng.
3. **Kỷ luật tốc độ áp dụng**: Không tích hợp quá **1 thay đổi lớn/tuần** vào studio sản xuất để đảm bảo tính ổn định tối đa cho các đơn hàng video của khách hàng.
4. **Ưu tiên giải pháp Code-First / $0 Cost**: Luôn ưu tiên các giải pháp dùng code thuần (Remotion, SVG, Canvas, Three.js) so với các giải pháp gọi API khuếch tán tốn tiền.
