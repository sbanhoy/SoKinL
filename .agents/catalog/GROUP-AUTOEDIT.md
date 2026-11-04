# Catalog & Báo Cáo Kỹ Thuật: Group Auto-Edit (Biên Tập & Cắt Dựng Tự Động)

Tài liệu xác minh thực tế, tìm kiếm repository thay thế cho 3 repo 404, và cài đặt trọn vẹn nhóm **Tự động hóa Biên tập & Cắt dựng hàng loạt** phục vụ **SoKinL AI Studio**.  
Thời điểm xác minh & clone: **2026-10-27T11:00+07:00** qua GitHub Search API, GitHub CLI (`gh`), và Git shallow clone (`--depth 1`).

---

## 1. Bối Cảnh & Quá Trình Tìm Kiếm Repo Thay Thế (Điều Tra Thực Tế)

Trong tài liệu nguồn `Tổng hợp Repository AI 3D & Video.md` (mục *Tự động hóa Biên tập & Cắt dựng hàng loạt*), nhóm này gồm 4 công cụ:
1. `jianying-headless` (`github.com/mcncarl/jianying-headless`)
2. `Seecut` (`github.com/seecut`)
3. `OpenShorts` (`github.com/openshorts`)
4. `OpenCreator` (`github.com/krillinai/OpenCreator`)

Ba repo đầu tiên gặp tình trạng **HTTP 404 Not Found** hoặc thiếu tên chủ sở hữu (owner missing) trong đợt khảo sát ban đầu tại `.agents/catalog/REPOS-3D-VIDEO.md` (được đánh dấu tạm thời là `blocked`). Ngày 2026-10-27, R&D thực hiện truy vấn chi tiết để truy vết mã nguồn gốc hoặc repo tương đương:

### 1.1 `jianying-headless` (CapCut / JianYing draft JSON automation)
- **Truy vấn đã thực hiện**:
  - `gh search repos "jianying-headless"`: 17 repository khớp tên.
  - `gh search repos "jianying draft" --sort stars`: 58 repository.
  - `gh search repos "pyJianYingDraft"`: 5 repository.
- **Kết quả điều tra**:
  - Repo gốc `mcncarl/jianying-headless` từng là bản preview riêng của tác giả mcncarl / yichen, sau đó bị xóa/chuyển thành private.
  - Tồn tại các fork/backup bảo lưu đầy đủ cấu trúc `skills/yichen-jianying-edit`, engine tạo draft macOS và bridge C++/Clang:
    - `GdLinkLock/jianying-headless` (12⭐, cập nhật 2026-10-26, commit `bb1e72c`): Giữ nguyên mã nguồn gốc, README giải thích chi tiết cơ chế macOS headless draft và native export của 剪映专业版 (JianYing Pro 11.4.0 / 11.4.2).
    - `panic625/jianying-headless` (1⭐): Bản backup tương tự.
  - **Mã nguồn mở tương đương tiêu chuẩn cộng đồng**: `GuanYixuan/pyJianYingDraft` (4,697⭐, Apache-2.0) và `GuanYixuan/pyCapCut` (724⭐) — thư viện Python mạnh nhất hiện nay để tự động hóa sinh draft JSON cho CapCut và JianYing đa nền tảng.
- **Quyết định cài đặt**: Clone `GdLinkLock/jianying-headless` vào `studio-groups/autoedit/jianying-headless` để giữ đúng skill `yichen-jianying-edit` của tài liệu nguồn; đồng thời khuyến nghị dùng `pyJianYingDraft` (Apache-2.0) cho production backend.

### 1.2 `Seecut` (Cắt khoảng lặng & lọc cảnh AI)
- **Truy vấn đã thực hiện**:
  - `gh search repos "seecut"`: 6 repository.
  - `gh search repos "autocut" --sort stars`: Tìm thấy các dự án lọc silence bằng AI.
- **Kết quả điều tra**:
  - Link nguồn `github.com/seecut` thiếu tên user. Tên chính xác 100% của tác giả là **`YeJe-cpu/SeeCut`** (389⭐, cập nhật 2026-10-26, commit `c347e43`).
  - Mô tả: *"An AI editor that watches its own cut: talking-head / AI-avatar video → auto-edited short video. 网感口播精剪：数字人/真人口播 → AI 自动精剪成网感动效短视频 → 可选剪映分层草稿"*.
  - Repo này chứa một Agent Skill hoàn chỉnh (`skill/seecut/SKILL.md`) sử dụng Gemini (thông qua Antigravity CLI `agy`) để "xem" video, tự thẩm định chất lượng cắt ghép (self-QA loop), tạo visual card động qua HyperFrames, và xuất draft phân lớp cho CapCut/JianYing.
  - **Lưu ý về License**: Tác giả áp dụng license `PolyForm Noncommercial 1.0.0` (phi thương mại, GitHub API nhận diện là `NOASSERTION`/`other`). Bản thương mại cần liên hệ tác giả.
  - **Phương án tương đương chuẩn Open Source hoàn toàn**: `mli/autocut` (7,842⭐, Apache-2.0) và `WyattBlue/auto-editor` (5,634⭐, Unlicense).
- **Quyết định cài đặt**: Clone `YeJe-cpu/SeeCut` vào `studio-groups/autoedit/seecut` (389⭐, 832KB).

### 1.3 `OpenShorts` (Tạo video ngắn e-commerce từ URL sản phẩm / video)
- **Truy vấn đã thực hiện**:
  - `gh search repos "openshorts"`: Tìm thấy các repository liên quan.
  - `gh repo view mutonby/openshorts`: Xác minh thông số trực tiếp.
- **Kết quả điều tra**:
  - Link nguồn `github.com/openshorts` thiếu tên tổ chức. Dự án thật nổi tiếng chính là **`mutonby/openshorts`** (7,133⭐, cập nhật 2026-10-27, commit `45c9820`).
  - Mô tả: *"Open source AI clip generator: turns long videos into viral 9:16 shorts with AI moment detection, face tracking, subtitles and dubbing. Self-host free with Docker (MIT), or use the cloud with GPU speed from $12/mo. MCP server and API for AI agents. Open source AI video platform with 3 tools in one: Clip Generator, AI Shorts (UGC videos with AI actors), and YouTube Studio."*
  - License: MIT License cho core application, CLI, và MCP server (`cloud/` có license thương mại riêng).
  - Khả năng tích hợp: Cung cấp `mcp_server.py` (FastMCP), script cắt ghép dọc 9:16, face tracking (tự căn chỉnh mặt vào khung dọc), speaker-stacked layout (2 người nói xếp chồng), subtitle burnt-in, và agent skill tại `skills/openshorts/SKILL.md`.
- **Quyết định cài đặt**: Clone `mutonby/openshorts` vào `studio-groups/autoedit/openshorts` (7.1k⭐, 187MB).

### 1.4 `OpenCreator` (All-in-one AI Creator Workspace)
- **Kết quả điều tra**:
  - Repo **`krillinai/OpenCreator`** (13,950⭐, Apache-2.0, cập nhật 2026-10-27, commit `d17bdc1`).
  - Workspace hoàn chỉnh cho creator: scriptwriting → storyboard generation → voiceover/translation → avatar video.
  - Dung lượng repo: ~648MB trên đĩa (~2,750 files) dạng pnpm monorepo (Electron + React).
- **Quyết định cài đặt**: Clone `--depth 1` vào `studio-groups/autoedit/opencreator` theo đúng yêu cầu cài trọn group.

---

## 2. Bảng Đánh Giá & Phân Loại Chi Tiết (Group Auto-Edit)

| Tên Module / Slug | Repository Khảo Sát & Clone | Stars Thực Tế | License Thực Tế | Trạng Thái Cài Đặt (2026-10-27) | Commit Hash Cài Đặt | Phân Loại & Kiến Trúc | Giá Trị Cốt Lõi Cho SoKinL AI | Verdict |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| **`jianying-headless`** | [GdLinkLock/jianying-headless](https://github.com/GdLinkLock/jianying-headless)<br>*(Dự phòng: `GuanYixuan/pyJianYingDraft`)* | 12<br>*(4,697)* | Custom Non-Commercial / MIT<br>*(Apache-2.0)* | **Đã cài đặt** (`studio-groups/autoedit/jianying-headless`, 936KB) | `bb1e72cfc2bbed71ba7587548cebc85330b3e29a` | Agent Skill / Python CLI + Objective-C Bridge | Tự sinh project draft JSON cho CapCut / JianYing Pro macOS để bàn giao editor dựng tay | `pilot` |
| **`seecut`** | [YeJe-cpu/SeeCut](https://github.com/YeJe-cpu/SeeCut)<br>*(Dự phòng: `mli/autocut`)* | 389<br>*(7,842)* | PolyForm Noncommercial 1.0.0<br>*(Apache-2.0)* | **Đã cài đặt** (`studio-groups/autoedit/seecut`, 832KB) | `c347e43724866789c0c91c9c76a1fbcfdb16bb0f` | Agent Skill / HyperFrames + Gemini QA Loop | Tự động phát hiện khoảng lặng (silence removal), lọc cảnh, jump cut nhịp nhàng, gắn visual card | `adopt-now` *(R&D / Skill)* |
| **`openshorts`** | [mutonby/openshorts](https://github.com/mutonby/openshorts) | 7,133 | MIT License (Core & MCP)<br>Commercial (`cloud/`) | **Đã cài đặt** (`studio-groups/autoedit/openshorts`, 187MB) | `45c98204a26c5f00989f3d4c6180f7b42a4f51af` | Python FastAPI Platform / MCP Server / Docker | Chuyển đổi video dài / URL sản phẩm thành short video 9:16 có face tracking và phụ đề động | `adopt-now` |
| **`opencreator`** | [krillinai/OpenCreator](https://github.com/krillinai/OpenCreator) | 13,950 | Apache-2.0 | **Đã cài đặt** (`studio-groups/autoedit/opencreator`, 648MB) | `d17bdc16d431db7a45b138c3180bdae533df003a` | Electron / React Monorepo (pnpm) | Tham khảo kiến trúc luồng làm việc (workflow) tích hợp đa agent từ kịch bản đến avatar | `watch` *(Tham khảo UX)* |

*Tổng dung lượng đĩa của 4 repository: ~836MB (nằm trong giới hạn ≤ 1.5GB).*

---

## 3. Mapping Vào Kiến Trúc SoKinL AI Studio

Hệ thống SoKinL AI Studio tích hợp 4 thành phần này vào các vị trí chiến lược:

```
+-----------------------------------------------------------------------------------+
|                            SoKinL AI Studio Pipeline                              |
+-----------------------------------------------------------------------------------+
                                          |
    1. INGESTION & SHORT CREATION         v
    [URL sản phẩm / Video gốc] ---> (Module openshorts: Product URL -> Shorts 9:16)
                                          |
    2. RAW FOOTAGE AUTO-CUT               v
    [Footage thô / Voiceover]  ---> (Module seecut: Silence Removal & Visual Pacing)
                                          |
    3. STUDIO GENERATION & TEMPLATE       v
    [Kịch bản & Brand Assets]  ---> (Remotion 6 Kits SoKinL AI / OpenCreator UX Flow)
                                          |
    4. HANDOFF & POST-PRODUCTION          v
    [Bàn giao Editor dựng tay] ---> (Module jianying-headless: CapCut/JianYing Draft)
```

1. **Module Auto-cut (`seecut` + `mli/autocut`)**: Tự động nhận diện khoảng lặng âm thanh và cắt tỉa footage của người nói (talking-head). Áp dụng quy tắc ngắt câu 2–5 từ của SoKinL AI.
2. **Module Edit Handoff (`jianying-headless` + `pyJianYingDraft`)**: Cho phép studio xuất toàn bộ timeline đã cắt sang định dạng CapCut / JianYing Pro draft JSON, giúp biên tập viên có thể mở ngay trên ứng dụng desktop để tinh chỉnh hiệu ứng.
3. **Module Product URL → Shorts (`openshorts`)**: Tiếp nhận link sản phẩm (Shopee, TikTok Shop, landing page), phân tích hook bán hàng và dàn trang 9:16 chuẩn viral với mặt người được căn giữa tự động.
4. **Module Studio Flow UX (`opencreator`)**: Lấy cảm hứng từ luồng quản lý dự án creator của OpenCreator để chuẩn hóa giao diện và trải nghiệm người dùng trong `sokinl-house`.

---

## 4. Kế Hoạch Triển Khai Kế Tiếp (Next Steps)

1. **Nhiệm vụ 1 (P0)**: Xây dựng Task Spec cho Qoder đóng gói tính năng **Auto-cut Silence** thành script CLI nội bộ `tools/auto-cut-footage.sh` dựa trên giải thuật VAD/FFmpeg từ `seecut` và `mli/autocut`.
2. **Nhiệm vụ 2 (P0)**: Xây dựng Task Spec cho Qoder tích hợp module **Product URL → Shorts** từ pipeline `openshorts` (sử dụng MCP server hoặc script python độc lập).
3. **Nhiệm vụ 3 (P1)**: Xây dựng adapter xuất draft JSON cho CapCut/JianYing bằng `pyJianYingDraft` (Apache-2.0) để đảm bảo an toàn tuyệt đối về mặt pháp lý khi kinh doanh dịch vụ.
4. **Rà soát bản quyền định kỳ**: Không đưa các đoạn mã có license PolyForm NC hoặc Custom Non-Commercial vào sản phẩm SaaS đóng gói bán cho khách hàng bên ngoài nếu chưa mua giấy phép thương mại từ tác giả.
