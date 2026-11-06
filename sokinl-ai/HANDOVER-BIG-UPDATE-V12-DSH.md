# BÁO CÁO BÀN GIAO KIẾN TRÚC BIG UPDATE v12, CÁC LỖI ĐÃ SỬA & VẤN ĐỀ THẢO LUẬN CÙNG DSH (`studio.kimminso.com`)

- **Ngày bàn giao**: 2026-11-06
- **Người thực hiện**: Gemini (Kiến trúc sư & Triển khai lõi v12)
- **Người nhận bàn giao**: Anh Long (Chỉ huy trưởng) & **DSH** (DeepSeek Helper / Vận hành & Triển khai hệ thống)
- **Phạm vi**: Tái cấu trúc **SoKinL Studio (`sokinl-ai`)** thành nền tảng kép **Web Studio + MCP Server (`sokinl-studio-mcp`)**, tích hợp **Client-Owned Storage Vault (Zero Mac mini Retention)**, hệ thống **Playbook & Style riêng cho từng Kit (138 Playbooks · 154 Styles)**, và luồng **Đóng gói Project 2 nhóm người dùng (Casual MXH vs Marketer chuyên sâu)**.

---

## 1. TỔNG QUAN ĐỊNH HƯỚNG MỚI (5 LUẬT KIẾN TRÚC BẤT BIẾN CỦA ANH LONG)

> **Lưu ý bắt buộc cho DSH**: Khi bảo trì hoặc viết thêm tính năng cho `sokinl-ai`, DSH phải tuân thủ tuyệt đối 5 luật kiến trúc dưới đây, **cấm sửa ngược lại cơ chế cũ**:

1. **Miễn phí 100% & Giải quyết bài toán "Không biết bắt đầu từ đâu"**:
   - Trang web mở ra phải giúp người dùng có ngay ý tưởng làm video chỉ bằng 1 chạm (**Thẻ Ý Tưởng Tức Thì / Instant Ideation Cards**).
2. **Không giữ dữ liệu người dùng cố định trên Mac mini (`Zero Permanent Server Retention`)**:
   - Mac mini chỉ đóng vai trò **Ephemeral Compute Node** (trạm dựng tạm thời).
   - Toàn bộ dữ liệu Project (kịch bản, storyboard, lịch sử nhận xét FrameJam, cấu hình Playbook/Style) được đồng bộ tự động về **Trình duyệt (`IndexedDB: SoKinLUserVault_v2`)**, **Thư mục máy tính/Cloud riêng (`File System Access API`)**, hoặc tải về máy/điện thoại dưới dạng **`.sokinl-project.json`** và **`.sokinl-project.zip`**.
   - Trên Mac mini, Project được gắn nhãn `ephemeral` và tự động dọn dẹp sau TTL (mặc định 2 giờ, quét mỗi 5 phút) hoặc xoá ngay lập tức khi người dùng bấm nút **🧹 Xoá bản tạm trên Mac mini**.
3. **Bước 1 Bắt buộc (Mandatory Intake Packaging — Giống 100% FrameJam)**:
   - Khi người dùng bấm vào bất kỳ Kit nào, **phải qua Bước 1 ít nhất 1 lần**: nhập nội dung (hoặc chọn Thẻ Ý Tưởng), đính kèm ảnh/clip (nếu có), chọn **Kit Playbook** & **Kit Style** rồi bấm **🚀 Tạo Video & Đóng Gói Project Riêng**.
   - Hệ thống đóng gói thành 1 Project riêng cho họ và dựng ra video đầu tiên (`v1`).
4. **Phân luồng rõ 2 nhóm người dùng sau khi có Video `v1`**:
   - **Nhóm 1 — Làm chơi chơi đăng mạng xã hội (`Casual`)**: Nhận ngay video `v1` từ gợi ý của Studio, bấm tải MP4 + lưu gói `.json`/`.zip` về máy/điện thoại là xong.
   - **Nhóm 2 — Cần Edit thật sự tốt để Marketing (`Marketer`)**: Khi muốn chỉnh sửa sâu sau khi đã có `v1`, bấm nút **`🎬 Mở Cửa Sổ FrameJam Cho Project Này ↗`** để mở cửa sổ FrameJam riêng (`/review/rev_<projectId>`) — tự do chấm ghim toạ độ (`Pin`), kéo vùng thời gian (`Range`), bôi đen từ trên `Transcript` để sửa lời thoại, đổi `Style/Playbook` và xuất các bản `v2`, `v3`...
5. **Kiến trúc kép: Studio vừa là Trang Web dựng sẵn, vừa là MCP Server (`sokinl-studio-mcp`)**:
   - Hoạt động đồng thời làm Web App tại `http://127.0.0.1:4317` (`https://studio.kimminso.com`) VÀ làm MCP Server chuẩn JSON-RPC 2.0 qua cả **STDIO** (`node app/mcp-server.mjs`) lẫn **HTTP** (`POST /mcp`, `GET /mcp`).

---

## 2. DANH MỤC TỆP BÀN GIAO & API MỚI TRONG BẢN v12

Toàn bộ mã nguồn đã qua kiểm tra cú pháp (`node --check`) và vượt qua bộ test tích hợp (`138 Playbooks`, `154 Styles`, `10 MCP Tools`) tại `/private/tmp/viral-studio-upgrade/sokinl-ai`:

| STT | Đường dẫn tệp (trong `sokinl-ai/`) | Loại | Chức năng cốt lõi bàn giao cho DSH |
| :--- | :--- | :--- | :--- |
| 1 | `app/tools/kit-playbooks-styles.mjs` | **Tạo mới (30.2 KB)** | Bộ máy sinh **3 Playbooks đặc thù** (`<kitId>--instant-social`, `<kitId>--marketing-conversion`, `<kitId>--story-authority`), **3+ Visual Styles riêng** (`<kitId>--<styleId>`) và **3 Thẻ Ý Tưởng Tức Thì** cho từng Kit trong `KITS`. Tương thích 100% schema `playbook.json` (`SKILL.md`, `bring`, `get`, `steps`, `qualityBar`, `featuredStyles`) và `style.json` (`palette`, `fonts`, `easing`, `transitions`, `rhythm`, `guide`) của FrameJam. |
| 2 | `app/tools/ephemeral-vault.mjs` | **Tạo mới (10.7 KB)** | Quản lý vòng đời Project tạm thời trên Mac mini: `registerEphemeralProject`, `sweepExpiredEphemeralProjects`, `purgeProjectFromServerDisk`, đóng gói `buildClientVaultSnapshot`, nén `createPortableProjectZip`, và khôi phục `restoreProjectFromClientSnapshot` khi người dùng mở lại Project từ máy cá nhân. |
| 3 | `app/mcp-server.mjs` | **Tạo mới (21.5 KB)** | MCP Server kép (**STDIO** + **HTTP JSON-RPC 2.0**) cung cấp 10 công cụ (`studio_list_kits`, `studio_ideate`, `studio_get_playbook`, `studio_get_style`, `studio_open_picker`, `studio_create_project`, `studio_open_framejam`, `studio_get_feedback`, `studio_export_user_vault`, `studio_import_user_vault`). |
| 4 | `web/client-vault.js` | **Tạo mới (9.1 KB)** | Thư viện lưu trữ phía trình duyệt (`window.SoKinLClientVault`): lưu Project vào `IndexedDB` (`SoKinLUserVault_v2`), đồng bộ trực tiếp ra thư mục máy tính/iCloud/Google Drive qua `window.showDirectoryPicker()`, xuất/nhập file `.sokinl-project.json`, và tự động re-hydrate Project lên server tạm khi mở cửa sổ FrameJam. |
| 5 | `app/tools/framejam-bridge.mjs` | **Nâng cấp** | Gộp toàn bộ Kit Playbooks & Kit Styles từ `kit-playbooks-styles.mjs` vào `listFramejamCatalog()` (nâng tổng số lên **138 Playbooks** và **154 Styles**) và cập nhật `applyFramejamStyleToProject()` để nhận diện mọi ID của Kit Playbook / Kit Style. |
| 6 | `app/server.mjs` | **Nâng cấp** | Tích hợp `playbookId`, `styleId`, `personaMode` và `registerEphemeralProject` vào `POST /api/quickstart`; mở các route mới: `GET /api/kits/:id/playbooks-styles`, `POST /api/ideate`, `GET /api/vault/snapshot/:id`, `GET /api/vault/export/:id.zip`, `POST /api/vault/import`, `POST /api/vault/purge/:id`, `GET /mcp`, `POST /mcp`, kèm bộ quét dọn tự động 5 phút/lần. |
| 7 | `web/studio-3d-live.js` | **Nâng cấp** | Thiết kế lại `#ap-composer` (Bước 1 bắt buộc + Thanh Client Vault + 2 Tab Persona + 3 Thẻ Ý Tưởng Tức Thì + Bộ chọn Kit Playbook & Style); sửa `restoreSessionIfNeeded()` không tự mở project mẫu; thêm Banner phân luồng 2 nhóm người dùng và nút **`🎬 Mở Cửa Sổ FrameJam Cho Project Này ↗`** trong `finishBuild()`. |
| 8 | `web/studio-3d-live.html` | **Nâng cấp** | Nhúng `<script src="client-vault.js?v=big-update-v12"></script>` và cập nhật cache-busting query `?v=big-update-v12`. |
| 9 | `web/framejam-clone.css` | **Nâng cấp** | Bổ sung hệ thống class giao diện `.su-vault-bar`, `.su-kit-studio-box`, `.su-persona-tabs`, `.su-ideation-grid`, `.su-pb-style-grid`, `.su-pick-card`, `.su-postbuild-banner`, `.su-vault-saved-box`. |

---

## 3. CÁC LỖI ĐÃ PHÁT HIỆN & SỬA CHỮA (DSH CẦN BIẾT ĐỂ KHÔNG GHI ĐÈ LẠI)

1. **Lỗi #1 — Tự động nạp Project mẫu làm bung khung FrameJam trước khi người dùng nhập liệu (`web/studio-3d-live.js`)**:
   - *Hiện tượng cũ*: Trong `restoreSessionIfNeeded()`, ngay khi người dùng vừa bấm vào bất kỳ Kit nào ở trang chủ, code cũ tự động tìm `defaultProj` trên server và gọi `await finishBuild(defaultProj.id, ...)`. Hệ quả là người dùng chưa kịp gõ chữ hay chọn ý tưởng đã bị đẩy thẳng vào giao diện chỉnh sửa FrameJam của một project mẫu có sẵn, đi ngược hoàn toàn với triết lý đóng gói Project của FrameJam.
   - *Bản sửa v12*: Đã xoá bỏ lệnh gọi `finishBuild(defaultProj.id)` tự động khi mới vào Kit. Giờ đây, khi vào Kit, người dùng tập trung hoàn toàn vào **Bước 1 (Khởi tạo Ý tưởng & Đóng gói Project)**; ở bên dưới chỉ hiện gọn danh sách các Project mà chính người dùng đó đã lưu trong trình duyệt (`IndexedDB`) để họ chủ động bấm mở lại nếu muốn.
2. **Lỗi #2 — Rác dự án tích tụ làm đầy ổ cứng Mac mini (`WORKSPACE`)**:
   - *Hiện tượng cũ*: Mỗi lần khách bấm tạo nháp hoặc dựng video là sinh thêm một thư mục cố định trong `WORKSPACE`, không có cơ chế tự thu hồi sau khi khách tải video xong.
   - *Bản sửa v12*: Mọi Project tạo qua `/api/quickstart` hoặc `studio_create_project` đều được đăng ký vào `ephemeral-vault.mjs` (`data/ephemeral.json`). Ngay khi `finishBuild()` chạy trên trình duyệt, `SoKinLClientVault.syncProjectFromServerToClient(projectId)` tự động kéo bản chụp dữ liệu về lưu tại máy người dùng, đồng thời server tự động dọn thư mục tạm sau khi hết hạn TTL (hoặc khi người dùng bấm nút xoá bản tạm).
3. **Lỗi #3 — Chưa đồng bộ Playbook & Style cấp độ Kit vào luồng `/api/quickstart`**:
   - *Hiện tượng cũ*: `/api/quickstart` trước đây chỉ truyền `body.style` (tên ngắn như `gift`, `kraft`) vào `createProject` mà chưa gọi `applyFramejamStyleToProject()` với `playbookId` và `styleId` đầy đủ.
   - *Bản sửa v12*: Ngay cuối `/api/quickstart`, server tự động gọi `applyFramejamStyleToProject(dir, { styleId: framejamStyleId, playbookId, kitId })` để tiêm `framejam-style.css` và lưu `data/framejam-style.json` ngay từ bản dựng `v1`.
4. **Lỗi #4 — Phụ thuộc cứng `./projects.mjs` khi chạy `mcp-server.mjs` độc lập**:
   - *Hiện tượng*: Khi chạy `node app/mcp-server.mjs` ở môi trường tách rời hoặc kiểm thử độc lập, nếu thiếu biến môi trường hoặc module phụ trợ có thể gây lỗi import.
   - *Bản sửa v12*: Đã bọc cơ chế dynamic import an toàn trong `app/mcp-server.mjs` để MCP Server luôn khởi động ổn định trong mọi môi trường.

---

## 4. CÁC VẤN ĐỀ CẦN THẢO LUẬN & VIỆC GIAO CHO DSH XỬ LÝ TIẾP

### 4.1. Đưa dự án lên Git (Theo đề xuất của anh Long)
- **Vấn đề cực kỳ quan trọng khi đưa lên Git**: Thư mục `WORKSPACE` (`Content Creater`) hiện chứa rất nhiều thư mục project đã render kèm các file `.mp4`, `.wav`, `.flac`, `snapshots/*.png` nặng hàng trăm MB đến hàng GB. Nếu `git add .` ở thư mục gốc mà không có `.gitignore` chặt chẽ sẽ làm treo Git hoặc vượt giới hạn 100MB/file của GitHub.
- **Giải pháp đã chuẩn bị sẵn trong script bàn giao**:
  1. Em đã cấu hình sẵn file `.gitignore` chuẩn cho `sokinl-ai/` (bỏ qua `node_modules/`, `.DS_Store`, `*.mp4`, `*.mov`, `*.wav`, `*.flac`, `*.zip`, `.studio/`, `renders/`, `snapshots/`).
  2. **Điểm cần anh Long & DSH chốt**:
     - **Phương án A (Khuyên dùng)**: Khởi tạo Git repo riêng tại `/Users/luongthanhvanlong/VScode/Content Creater/sokinl-ai` (và copy kèm thư mục `kits/` + `tools/` cốt lõi vào hoặc quản lý bằng submodule) rồi đẩy lên GitHub Private Repo `sokinl-studio`. Cách này giúp repo gọn nhẹ (< 15 MB), clone lên bất kỳ server hay máy Mac nào cũng chạy được ngay cả Web lẫn MCP!
     - **Phương án B**: Khởi tạo Git ở thư mục cha `/Users/luongthanhvanlong/VScode/Content Creater`, nhưng trong `.gitignore` phải chặn toàn bộ các thư mục con trừ `sokinl-ai/`, `kits/`, và `tools/`.

### 4.2. Ba hạng mục kỹ thuật giao DSH rà soát & hoàn thiện tiếp
1. **Hạng mục DSH #1 — Chuẩn hoá biến màu CSS (`var(--paper)`, `var(--ink)`, `var(--accent)`) trên toàn bộ 40 Kit**:
   - Hiện tại `applyFramejamStyleToProject()` đã tự động tạo file `framejam-style.css` và chèn vào `<head>` của `index.html` trong từng project.
   - Tuy nhiên, một số Kit đời đầu vẫn đang gán cứng mã màu hex trong file `styles/*.css` của Kit thay vì dùng biến `var(--paper)`, `var(--ink)`, `var(--accent)`.
   - **Việc của DSH**: Quét toàn bộ `kits/*/template/styles/*.css` để đảm bảo màu nền, màu chữ chính và màu nhấn ưu tiên đọc từ biến CSS của `framejam-style.css` (có fallback về màu gốc của Kit). Khi đó, người dùng đổi bất kỳ Style nào trong 154 Styles là giao diện video đổi màu 100% tức thì.
2. **Hạng mục DSH #2 — Tích hợp tính năng "Lưu thẳng MP4 & Gói Project lên Google Drive / iCloud cá nhân" trên Mobile**:
   - Trên máy tính (Chrome/Edge), nút `📂 Gắn thư mục máy / Cloud` (`showDirectoryPicker`) đã cho phép tự động ghi file `.sokinl-project.json` thẳng vào thư mục iCloud Drive hoặc Google Drive Desktop của người dùng.
   - Trên trình duyệt điện thoại (iOS Safari / Android), `showDirectoryPicker` chưa được hỗ trợ nên hệ thống đang dùng cơ chế tải file `.sokinl-project.json` / `.zip` (trên iOS sẽ mở menu lưu vào iCloud Drive / Files).
   - **Việc của DSH**: Nếu anh Long muốn trải nghiệm trên điện thoại mượt hơn nữa, DSH có thể gắn thêm nút **Web Share API (`navigator.share({ files: [...] })`)** trong `web/client-vault.js` để người dùng trên iPhone/Android bấm 1 chạm là gửi thẳng file MP4 + file Project vào ứng dụng Google Drive / Zalo / AirDrop.
3. **Hạng mục DSH #3 — Kết nối `sokinl-studio-mcp` vào DSH CLI & Claude/Cursor trên Mac mini**:
   - DSH cần đăng ký `node "/Users/luongthanhvanlong/VScode/Content Creater/sokinl-ai/app/mcp-server.mjs"` vào cấu hình MCP mặc định trên máy chủ để mọi lệnh điều khiển từ xa đều gọi qua 10 tools chuẩn của `sokinl-studio-mcp`.

---

## 5. LỆNH BÀN GIAO CHO ANH LONG / DSH CHẠY NGAY (ĐỒNG BỘ + COMMIT GIT)

Em đã tích hợp cả bước tạo `.gitignore` và khởi tạo commit Git sạch sẽ vào script `/private/tmp/apply-studio-big-update.sh`. Anh Long hoặc DSH chỉ cần chạy 1 lệnh duy nhất sau trong Terminal:

```bash
bash /private/tmp/apply-studio-big-update.sh
```

Sau khi chạy lệnh trên, để đẩy lên GitHub/GitLab remote của anh, chỉ cần chạy tiếp:

```bash
cd "/Users/luongthanhvanlong/VScode/Content Creater/sokinl-ai"
git status
# Nếu chưa gắn remote:
# git remote add origin <URL_REPO_GITHUB_CUA_ANH>
# git push -u origin main
```
