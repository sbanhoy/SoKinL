# IMPLEMENTATION PLAN — SoKinL Studio v2

Viết 14/11/2026 · Claude. Mỗi việc dưới đây là **một task nhỏ cho DSH** theo PROTOCOL v2: em viết bộ kiểm trước (DSH không sửa được), DSH thi công, em chạy lại kiểm độc lập + soi ảnh, lên live bằng `release.sh`.
Thời gian ghi là **ước lượng** theo tốc độ thật của DSH ca 13/11 (task 3–25 phút, 3–4 task song song). Chưa chắc.

## Đợt 0 — xử lý gấp (anh đã ra lệnh, đang làm)

- [x] `c14-ds-only` — bộ duyệt AI chỉ gọi DS 4.1 Flash, gỡ Gemini (commit `3a3a42a`, kiểm độc lập 3/3).
- [x] `c14-ds-sweep` — gỡ model chết `beam:free` khỏi 4 công cụ (commit `eeacbca`, `0092e80`, kiểm độc lập 4/4).
- [x] `c14-route-fix` + `c14-route-fix2` — bộ chọn kiểu hết rơi về bộ từ khoá (hạn giờ 6 s → 20 s), bỏ kit thử nghiệm khỏi chọn tự động. Eval 24/24 + 7/7 ca mơ hồ. Đã restart studio 14/11 ~00:35, live: "làm video về hesman" → `comic` (llm, 2 s). CI live 8 PASS / 0 FAIL. Commit `4f1a214`.
- [x] `c14-kit-matrix` — đo kỹ thuật 41 kit: 35/41 HyperFrames, 64% dòng script là bản sao (ARCHITECTURE §3.4).

## Đợt 1 — KẾT QUẢ (anh duyệt sáng 14/11, xong 14/11 ~10:15; commit `3abfdf0` `4196c68` `d4d3094` `79d832d`, chưa push)

- [x] 1.1 Cổng LLM chung `tools/llm/gateway.mjs` + sổ `llm-usage.jsonl`; route-llm, review-llm, auto-rescue, simple-draft (+`callGemmaChat` cho server/FrameJam/viral) đi qua cổng; bỏ FOSTA, agy, proxy 9788, Gemini API khỏi studio. Cổng CI `llm-direct`: file mới gọi LLM trực tiếp → đỏ (còn 18 file công cụ phụ là nợ).
- [x] 1.2 Chặn gửi trùng ở máy chủ (quickstart 120 s, auto-build trả job đang chạy) + sổ `.studio/route-log.jsonl`.
- [x] 1.3 Tìm hiểu có nguồn (`research.mjs`: Wikipedia + DuckDuckGo) chạy trước khi viết kịch bản; kịch bản dùng sự thật có nguồn; facts.md giữ link.
- [x] 1.4 Duyệt nội dung TRƯỚC render (`content-review.mjs`, chỉ kit LLM viết kịch bản); fail → viết lại 1 lần → vẫn fail thì dừng, không render. Cờ tắt: `sokinl-ai/data/pipeline.json`.
- [~] 1.5 Trang Vận hành `tools/ops/` chạy tay (nohup) ở `http://100.108.187.23:4320` — mất khi Mac khởi động lại; cài LaunchAgent = R3, chờ anh.
- [~] 1.6 `tools/ops/brief.mjs` in bản tin ≤ 12 dòng; CHƯA đặt lịch/gửi Telegram (R3).
- [x] Ngoài kế hoạch: sửa lỗi trang chủ làm hỏng ca 06h 14/11 (`checkRecentExpiry` bỏ thân 404 → `networkidle2` không đạt).
- Nghiệm thu thật: "làm video về hesman" qua trang công khai → kit comic (chiều 13/11: tech), 8 sự thật/4 nguồn, hook "Đọc Hesman 160 tập mà không biết gốc Voltron.", duyệt trước dựng đạt, MP4 1080×1920.
- **Còn yếu (chuyển Đợt 2):** video chỉ 12,1 s/4 cảnh (kit comic 20–60 s); khung mở đầu là logo giữ chỗ, không có hình chủ đề; duyệt trước dựng lọt 1 lỗi suy diễn số ("1,5 ngày mỗi tập") mà duyệt sau render bắt được; nợ cũ Gate B `review-ui.py` lỗi.

## Đợt 1 — kế hoạch gốc

| # | Task | Rủi ro | Bộ kiểm (em viết trước) |
|---|---|---|---|
| 1.1 | **Cổng LLM chung** `tools/llm/gateway.mjs` + chuyển 6 nơi gọi sang cổng + ghi `llm-usage.jsonl` | R1 | cổng CI: ngoài `tools/llm/` không còn `chat/completions`/tên model; máy chủ giả như `check-ds-only` |
| 1.2 | **Chặn nộp trùng**: nút khoá khi đang gửi + máy chủ bỏ yêu cầu trùng (cùng `clientId` + cùng câu trong 60 s) | R2 | test API gửi 2 lần → 1 project; ảnh trang |
| 1.3 | **Bước tìm hiểu chủ đề** trước khi viết kịch bản: tìm web, ra `facts.md` có link; chủ thể lạ không có nguồn thì kể chuyện, không bịa số | R2 | 5 câu thử (hesman, Fable 5.2, Wi-Fi 7…) → facts có ≥ 2 nguồn hoặc cờ "không nguồn" |
| 1.4 | **Duyệt nội dung TRƯỚC render**: fail → sửa kịch bản 1 vòng → vẫn fail thì dừng, báo người dùng lý do, không giao video rác | R2 | job giả có facts rỗng → không render, có thông báo |
| 1.5 | **Trang Vận hành** cổng 4320, chỉ đọc, chỉ nghe localhost + Tailscale | R1 (mã) · R3 (cài LaunchAgent) | bộ kiểm trang + kiểm không truy cập được qua `studio.kimminso.com` |
| 1.6 | Bản tin sáng ≤ 12 dòng từ trang Vận hành gửi Telegram của anh | R3 (lịch chạy mới) | chạy tay 1 lần, anh xem |

## Đợt 2 — KẾT QUẢ (anh duyệt 14/11, làm 10:00–18:30; 11 commit `acf3d80`…`84503f3`, chưa push)

**2A — nội dung (đã lên live):**
- [x] Kịch bản đủ dài theo thời lượng kit (~3,4 từ/giây): hesman comic 12 s → 32 s.
- [x] Viết kịch bản 1 lần gọi LLM (~30 s), trước đó 3–4 lần (2–3,5 phút); nhịp kể cho chủ đề kể chuyện.
- [x] Duyệt trước dựng: kiểm từng khẳng định + lượt 2 bắt phóng đại/thêm thắt ("180.000 bản mỗi tập", "một mình").
- [x] Phụ đề giữ chính tả chuẩn ("Wi-Fi 7"), phiên âm chỉ trong bảng `pronounce` cho giọng đọc → sửa luôn lỗi tách giọng (s02 im lặng) khi có chữ tiếng Anh.
- [x] Chữ hiển thị không bị cắt giữa từ (`clipWords`, 7 chỗ).

**2B — Engine v2 (đã BẬT cho comic, tech, option-compare):**
- [x] `sokinl-core/pipeline`: 14 họ script dùng chung (bản chuẩn + 9 bugfix), golden 5/5 khớp.
- [x] Nối vào `createProject` (4 nhánh), cờ `sokinl-core/core.json` đọc mỗi lần tạo project; quickstart nhận `engine:"v1"|"v2"`.
- [x] Lớp phủ bố cục 3 kit (4 vòng sửa, công cụ đo `overlay-geometry.mjs` + DSH nhìn ảnh `tools/llm/look.mjs`).
- [x] A/B dựng thật: comic 32 s, tech 36 s, option-compare 42 s — bố cục v2 tốt hơn v1, không lỗi mới do v2. CI live 15 PASS / 0 FAIL.
- Lùi: `sokinl-core/core.json` → `"enabledKits": []`.

**Còn yếu (chuyển Đợt 2C):**
- Hợp đồng dữ liệu kịch bản ↔ kit: tech ra bảng rỗng + tiêu đề "Chi tiết"; option-compare thẻ không phải 3 lựa chọn, "4 CÁCH" vs lời "Ba lựa chọn". Lỗi có cả ở v1.
- Gate B `review-ui.py` của comic lỗi (nợ cũ). Ngắt dòng sau gạch nối ("1024- / QAM") ở tech.
- Bộ kiểm chép project mẫu ra thư mục tạm không dọn → 6,4 GB tạm hôm nay; ổ còn 7 GB.

## Đợt 2 — kế hoạch gốc (~1 tuần)

- [ ] 2.1 Rút **lõi** `sokinl-core/` từ biến thể tốt nhất của mỗi họ script (theo ma trận kit), có test đơn vị.
- [ ] 2.2 Schema `formats/<id>.json` + trình sinh `kits.mjs` từ formats (đầu ra phải **giống hệt** `kits.mjs` hiện tại → cổng CI so byte).
- [ ] 2.3 Engine thí điểm cho cụm có `tech` + `option-compare`, sửa luôn lỗi bố cục "nửa dưới trống" + tiêu đề cảnh chung chung.
- [ ] 2.4 Cờ `engine: "v2"` cho từng format; đường cũ giữ nguyên.
- [ ] 2.5 A/B: 3 câu × 2 đường. QC máy + em soi khung hình + anh xem. Mới ≥ cũ thì bật cho 2 format này.

## Đợt 3 — chuyển các cụm còn lại (~1 cụm/tuần)

- [ ] Mỗi cụm: engine v2 + golden render + A/B + bật cờ. Template cũ chuyển vào lưu trữ (không xoá).
- [ ] Đo lại tỉ lệ job hỏng sau mỗi cụm (mục tiêu < 10%; hiện 43% trong 14 ngày tới 13/11).

## Đợt 4 — Đạo diễn: chat 1 câu ra video

- [ ] 4.1 Thêm vào MCP studio có sẵn (`sokinl-ai/app/mcp-server.mjs`, hiện 10 công cụ, chưa có dựng/tiến độ/kết quả) 4 công cụ: `studio_build`, `studio_status`, `studio_result`, `studio_cancel`; kèm `tools/studio-cli.mjs` cho DSH headless.
- [ ] 4.2 Skill `sokinl-director` (7 bước ở ARCHITECTURE §4.2) đặt trong workspace; cài vào DSH khi anh duyệt.
- [ ] 4.3 Chạy thật: "video giới thiệu Fable 5.2", anh duyệt bản cuối.

## Đợt 5 — khi có khách dùng studio bằng tài khoản (anh quyết thời điểm)

- [ ] Đăng nhập, dự án theo tài khoản, phân quyền, nút quản trị trên trang Vận hành. Toàn bộ là R3 bảo mật.

## Việc chờ anh quyết (R3 hoặc chính sách)

1. FOSTA `cx/gpt-6.1-sol` đang viết kịch bản cho studio: tắt để chỉ dùng DS 4.1 Flash, hay giữ?
2. Gỡ các đường Gemini ngoài Command Code (proxy 9788 + `agy`; tài khoản đã bị khoá ToS từ 09/11) và tắt LaunchAgent `sh.dsh.gemini-provider`, `com.sokinl.agy-worker`.
3. Sửa 3 file `sokinl-house/server/*` còn `beam:free` + restart dịch vụ house.
4. Duyệt kiến trúc v2 (ARCHITECTURE.md) để bắt đầu Đợt 1–2.
5. Xoay token Command Code (đã lộ 13/11).
6. Gửi lại link repo "kiếm tiền" anh gửi hôm qua (em không tìm thấy trong các phiên chat trên PC hay trong dữ liệu trên Mac).
