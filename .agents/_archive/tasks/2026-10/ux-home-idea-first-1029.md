# Task: Trang chủ 3D — ý tưởng trước, kiểu video sau (UX người mới, P0)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=40
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-29T15:20+07:00
write_scope=sokinl-ai/web/studio-3d-live.html
qc=bash tools/qc-ux-home-1029.sh
-->

## Mục tiêu
Trên trang chủ (`/` đang phục vụ `web/studio-3d-live.html`), **đảo thứ tự nhận thức**: người mới gặp **ô ý tưởng** trước, danh mục 8 kiểu video *sau*; mỗi kiểu có thẻ 4 dòng (Kết quả / Dành cho ai / Cần đưa gì / ▶ mở sân khấu 3D); chip ý mẫu sinh từ chính dữ liệu 8 kiểu. Chỉ sửa **1 file**, không đụng logic 3D, không đụng `/api/quickstart`.

## Input
- Đọc `sokinl-ai/docs/UX-JOURNEY-NGUOI-MOI-2026-10-29.md` §3, §4, §8 (mục 1, 3, 4).
- File sửa: `sokinl-ai/web/studio-3d-live.html` (1991 dòng). Vùng cần sửa:
  - `const TYPES = [...]` (~dòng 534–575): mảng 8 kiểu, mỗi kiểu đã có `id,name,cat,tags,okNoAsset,sub,canDo,need,example`.
  - `renderCardTile()` (~1218–1237), `renderListRow()` (~1240–1261), `viewHome()` (~1280–1329).
  - CSS quanh `h1.ask`, `.sub-ask`, `.chat`, `.suggests`, `.chatbar`, `.tile-info`, `.krow-info` (~dòng 140–345 và media query ~dòng 500).
- Handler đã có, **không được đổi tên id**: `#say` (input), `#go` (nút), `#reply` (khối kết quả), và `[data-say]` (~dòng 1706) tự điền giá trị vào `#say`.
- Server đang chạy sẵn ở `http://127.0.0.1:4317` — ** KHÔNG restart, KHÔNG kill, KHÔNG chạy `npm start`**.

## Việc phải làm

### 1. Thêm 3 field cho cả 8 kiểu trong `TYPES`
Thêm `result:`, `forWho:`, `ideas:[]` vào **từng** phần tử. Dùng **đúng copy** ở bảng dưới, không tự sáng tác, không thêm số liệu mới:

| id | result | forWho | ideas (mảng 2–3 câu) |
|---|---|---|---|
| english-learning | Video 75 giây sửa 2–3 lỗi tiếng Anh con bạn nói sai mỗi ngày, có phiên âm chuẩn. | Phụ huynh có con 6–11 tuổi, giáo viên tiểu học. | "Con tôi nói I'm agree mỗi ngày", "Con nói informations", "Con nói I very like" |
| farm | Video 35 giây kể chuyện một món hàng bằng ảnh thật của bạn. | Nhà vườn, người bán nông sản online ở tỉnh. | "Nhà tôi bán mật ong rừng", "Chôm chôm Long Khánh 45k/kg, đặt qua Zalo", "Vựa xoài nhà tôi mới hái hôm nay" |
| tech | Video 60 giây giải thích một tin công nghệ, có dẫn nguồn ở cảnh cuối. | Người làm nội dung công nghệ, chủ kênh review đồ. | "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu", "Chip 3nm nhanh hơn 5nm bao nhiêu" |
| option-compare | Video 48 giây đặt 3–4 lựa chọn cạnh nhau và chốt một cái. | Người đang phân vân chọn mua, người hay tư vấn trong group. | "CapCut, Premiere hay AI editor cho người mới?" |
| explainer | Video 75 giây biến một việc làm tay thành quy trình có phần mềm làm thay. | Chủ hộ kinh doanh, người làm nghề muốn dạy lại cho nhân viên. | "Nghề tôi đang ghi sổ tay, muốn giải thích cách tự động hoá", "Mỗi tối chép công nợ vào sổ" |
| comic | Video 35 giây truyện tranh cho một thông báo ra mắt. | Chủ thương hiệu nhỏ cần báo tin ra mắt hoặc bùng nổ. | "Ra mắt bộ 12 mẫu dựng mới", "Khai trương chi nhánh thứ 2" |
| product-promo | Video 20 giây cho 1–6 sản phẩm, nhịp nhanh, không cần thu giọng. | Chủ shop online bán ít mẫu, cần video nhanh trong ngày. | "Shop tôi có 3 mẫu túi da mới, 199k", "Mới về 5 mẫu áo hè" |
| profile-intro | Video 40 giây hồ sơ nghề nghiệp, khổ ngang, lấy từ website. | Người hành nghề muốn gửi khách một hồ sơ ngắn. | "Giới thiệu tôi là kiến trúc sư 12 năm nghề", "Tôi làm mộc 8 năm, xưởng ở Thủ Đức" |

### 2. `viewHome()` — đảo thứ tự (việc chính)
Thứ tự render mới, từ trên xuống:
1. `<div class="chat">` (tái dùng nguyên container + CSS sẵn có, **không tạo khối mới**) chứa:
   - `h1.ask`: **`Bạn muốn làm video về việc gì?`** + `<em>— studio tự chọn kiểu.</em>`
   - `p.sub-ask`: `Gõ một câu là đủ · 5/8 kiểu không cần ảnh · studio tự chọn kiểu và viết kịch bản nháp.`
   - `.chatbar` (giữ `#say` + `#go`): placeholder `Con tôi nói I'm agree mỗi ngày`; nút `#go` đổi chữ thành **`Để studio chọn kiểu →`**.
   - `.suggests` **sinh động** từ dữ liệu, không hard-code 5 chip nữa:
     `<span class="lbl">Hoặc bấm một ý mẫu:</span>` + với mỗi kiểu trong `TYPES`, một chip
     `<button data-say="${esc(t.ideas[0])}" title="${esc(t.name)}">“${esc(t.ideas[0])}”</button>`.
     (Dùng `data-say` để handler cũ tự điền vào `#say`.)
   - Dưới ô nhập, một dòng nhỏ: `Chưa có gì cũng được — bấm một ý mẫu, sửa lại, rồi bấm nút.`
   - `#reply` giữ nguyên.
   - `.foot` (giữ, sửa nội dung thành): `<b>5/8 kiểu</b> không cần ảnh` · `<b>0đ</b>, không tốn API credit` · `Lưu trên máy bạn, không cần tài khoản` · link `Studio đầy đủ` → `/index.html`.
2. `<div class="head-row">` (mode-switch Dải 3D/Danh sách + filters) — giữ nguyên, thêm tiêu đề phụ nhỏ: `Hoặc chọn thẳng một kiểu:`
3. `<div class="stage-box">` với `viewStageContent(list)` — giữ nguyên.
4. `<div class="demo-note">` — giữ nguyên câu hiện có, đặt **cuối** trang.

### 3. `renderCardTile()` — thẻ 4 dòng
Trong `.tile-info` thay `<p>${t.canDo}</p>` bằng:
```
<p class="ti-result">${t.result}</p>
<p class="ti-who">Dành cho: ${t.forWho}</p>
<p class="ti-need">Cần: ${t.need}</p>
```
Dòng thứ 4 là overlay `▶` + `.dur` sẵn có — giữ, thêm `title="Mở sân khấu 3D"` cho `.play`. Badge `không cần ảnh` giữ nguyên.
CSS: `.ti-result{...}` cỡ ~11.5px, `.ti-who{font-size:10.5px;color:var(--muted)}`, mỗi dòng `-webkit-line-clamp:2` để thẻ không cao vống; thẻ cao bằng nhau (đã dùng grid/flex — kiểm tra không lệch).

### 4. `renderListRow()` — thêm 2 dòng
Thêm trước dòng `Cần cung cấp`: `<p class="ki"><b>Kết quả</b><span>${t.result}</span></p>` và `<p class="ki"><b>Dành cho ai</b><span>${t.forWho}</span></p>`. Giữ `Ví dụ`, badge, CTA.

### 5. Không được làm
- Không viết "xem mẫu 6 giây"/"video mẫu"/"clip mẫu" — **chưa có clip thật**, viết thế là bịa.
- Không sửa code 3D (canvas, `renderFaces`, sync, camera), không sửa `sayVideo()`/`quickstart()`.
- Không đổi khung 3D scale/tâm (đã duyệt scale 2.2, tâm 0.52, camDist 3.6).
- Không xoá `head-row`, `mode-switch`, `filters`, `#reply`, `demo-note`.

## Acceptance (đo được)
- [ ] `bash tools/qc-ux-home-1029.sh` → **QC PASS** (từ gốc workspace).
- [ ] Thẻ hiển thị đúng 3 dòng chữ mới + overlay `▶` (không tràn, không chồng chữ).
- [ ] Bấm một chip ý mẫu → chữ điền vào ô nhập; Enter hoặc bấm nút → vẫn gọi quickstart như trước.
- [ ] Không sửa file nào ngoài `sokinl-ai/web/studio-3d-live.html`.
- [ ] Báo cáo đúng mục "Báo cáo cần có".

## Ràng buộc
- Tiếng Việt đúng dấu; giữ nguyên phong cách code hiện có (template string, `esc()`), không thêm thư viện, không đổi `type="module"`.
- File 1991 dòng: sửa **cục bộ theo vùng**, không format lại toàn file, không đổi indentation các vùng không liên quan.
- Server 4317 đang chạy: **không** restart/kill; QC tự `curl` kiểm tra bản phục vụ.
- Thời gian tối đa 40 phút. Nếu kẹt >15 phút ở một lỗi → ghi lý do vào báo cáo và dừng, đừng đập phá.

## Báo cáo cần có
- Tóm tắt 5 dòng; danh sách vùng đã sửa (số dòng); output đầy đủ của `bash tools/qc-ux-home-1029.sh`; rủi ro còn lại (ví dụ: thẻ có thể cao lên trên mobile); việc nên làm tiếp.
