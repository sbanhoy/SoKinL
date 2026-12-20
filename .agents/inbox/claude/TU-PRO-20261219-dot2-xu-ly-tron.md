# TU-PRO 19 và 20/12/2026: xử lý trọn đợt 2 big update Studio (#45 tới #48)

- **Quyền:** anh Long cho phép trong chat Pro, lượt 19/12: «note lại là anh Long cho phép», làm trọn đợt mà không chờ lệnh chỉ huy. Lượt 20/12 anh giao tiếp danh sách còn lại trong `HANDOFF-1912-pro-dot2-4kit.md`. Pro claim `sokinl-ai` (session-cc-110b881a) trước khi sửa, đã trả khi xong.
- **Không commit.** Không đụng Studio chính cổng 4317 (phiên «Nhận lệnh từ chỉ huy và Gem» đang dùng).

## Kết quả từng kit

Mỗi kit: dự án thử `work/studio/_test-<id>` (bản kit không có `out/`), `kit.sh check`, `render.sh`, `kit.sh qc` đều PASS; soi lưới 1 fps; bản 2D cũ cất `out/archive/*.v0-gem-2d.*`; ảnh đại diện 720x1280 ở `sokinl-ai/web/thumbs/<id>.jpg`.

| Kit | Video mẫu | qc (giây, LUFS, TP, đứng hình) | Soi lưới |
|---|---|---|---|
| #45 factory-sim-3d | dây chuyền lắp drone 9 trạm, 400/ngày; máy bay tới chỗ nghẽn, thêm 1 máy, nghẽn dời sang trạm khác | PASS 25 s, -15.6, -2.0, 0 | nhà máy 3D thật tự lắp, dự báo 534 → 538 → 584, chữ Việt đúng dấu |
| #46 anatomy-3d | động cơ tên lửa Raptor bung 11 phần, đánh lửa | PASS 30 s, -14.4, -1.5, 0 | đủ 11 phần theo thứ tự, lửa ở 20 s tới 26 s |
| #47 anima-science | cocaine và amphetamine tại DAT, 3 pha 8 s | PASS 24 s, -14.2, -1.8, 0 | 3 pha đúng (dấu X đỏ, đẩy ngược màu xanh), nguồn Giros 1996, Sulzer 2005 và 2011, Wang 2015 có trong trang gốc |
| #48 tinycharts-video | «Một hộp pizza dính mỡ làm cả mẻ đi vòng lại», dây chuyền phân loại rác | PASS 22 s, -13.9, -6.5, 0 | chạy hết 2 vòng, kết ở «Đủ ba kiện. Xe tải đầy.» |

Ghi chú trung thực:
- anima: lần quay đầu qc tạch `noFrozenFrames` vì hạt dopamine chỉ là chấm nhỏ. Pro thêm máy đẩy chậm vào khe synapse trong từng pha (`layout-vi.html`), không sửa bộ kiểm.
- tinycharts: ảnh soi tĩnh (`--stills`) cho mốc kết khác bản quay thật. Đo trên bản quay thật: câu cuối hiện ở 20.6 s, trang tự quay về đầu ở 22.1 s, nên chốt 22 s, câu cuối giữ khoảng 1.4 s, có nhịp đẩy máy ở 1.5 s cuối. Tiêu đề trong sheet bị cắt khi máy lia nên đã chuyển lên đầu khung.
- tinycharts dùng font Noteworthy của macOS cho chữ viết tay (chỉ khi render, không phát hành file font). Máy không phải macOS sẽ hiện font khác.

## Phần chung

- Engine ở `sokinl-ai/kits/_shared/engines/{factory-skill,anatomy,anima,tinycharts}`, giữ LICENSE gốc; recorder tất định `bin/film.mjs`, bộ Việt hoá `bin/vi-page.py`; README ghi nguồn, giấy phép, chỗ sửa (`factory-skill/scripts/record.mjs` thêm `PW_CHANNEL`). Playwright cài một lần ở `_shared/engines/node_modules` (không vào git).
- `kits.mjs` khối #45 tới #48: check `bash scripts/kit.sh check`, render `bash scripts/render.sh && bash scripts/kit.sh qc`, qc chỉ chạy khi có `out/master-9x16.mp4`. `node --check` OK. tinycharts giữ cờ `nonCommercial` và tên «(Phi thương mại)».
- 4 `kit.json`: `bridge` là `scripts/render.sh`, thêm `engine`, `note`.
- `kit-roadmap.md` dòng #45 tới #48: `live`, ghi pipeline thật.
- `theme-gate.mjs --strict`: PASS 48/48 (chạy lại sau khi sửa roadmap). `self-test-kits.mjs`: PASS 25/25.

## Studio phụ cổng 4327 (`SOKINL_SMOKE=1`)

Pro tự bật `SOKINL_SMOKE=1 PORT=4327 node app/server.mjs`, dự án `work/studio/pro-nghiemthu-<id>`, chạy `pipeline` rồi `render` cho từng kit, nối tiếp nhau. Trước mỗi lần render, script chờ khoá `.claims/render` trống và hàng heavy của 4317 trống (chỉ đọc `/api/queue`), vì Studio 4317 lúc đó đang render `ban-do-tu-duy-mo-quan` mà không đặt khoá. Tắt server 4327 khi xong; 4317 không bị đụng.

| Kit | pipeline (check) | render (render.sh và qc) | qc của bản Studio |
|---|---|---|---|
| factory-sim-3d | done | done, 257 s | PASS 25 s, 0 đứng hình |
| anatomy-3d | done | done, 81 s | PASS 30 s, 0 đứng hình |
| anima-science | done | done, 55 s | PASS 24 s, 0 đứng hình |
| tinycharts-video | done | done, 64 s | PASS 22 s, 0 đứng hình |

Soi 1 khung mỗi 5 s của 4 bản Studio: cùng nội dung với video mẫu trong kit (mã băm khác vì x264 mã hoá không tất định). Lần chạy đầu, bước check từ chối đúng vì đang có khoá render của DSH.

## Giấy phép tinycharts

Engine tinycharts là PolyForm Noncommercial 1.0.0. Kênh SoKinL cũng không thương mại (anh Long xác nhận 20/12/2026), nên dùng kit này cho kênh SoKinL là đúng giấy phép. **Video làm cho khách trả tiền thì không dùng kit này.**

## Đưa 7 kit lên giao diện công khai (anh Long duyệt 20/12/2026, chọn «3: cả hai»)

- `web/studio-next.js`: thêm 7 mục vào danh sách kiểu (tên, mô tả, cần gì, ví dụ lấy đúng từ video mẫu). tinycharts ghi rõ chỉ dùng phi thương mại, không dùng cho video khách trả tiền.
- `web/kit-groups.js`: nhóm việc mới «Mô phỏng 3D & cơ chế» (factory-sim-3d mặc định, machine-sim-3d, machine-teardown-3d, anatomy-3d, anima-science); seecode-diagram và tinycharts-video vào «Bài giảng & sơ đồ». Trang chủ thành 11 việc, 40 phong cách.
- Video mẫu: `out/g3-samples/<id>/{master-9x16.mp4,poster.jpg,qc.json}` (server tự quét, không cần khởi động lại); ảnh nhỏ `web/thumbs/sm/<id>.jpg`. Đóng dấu lại `?v=` trong `studio-next.html` (kể cả `studio-next.css` vốn đã lệch từ trước).
- Kiểm: `node --check` OK; `impeccable-agent.sh check` PASS cả hai file; CI Studio: syntax, kit-gate, asset-versions, health PASS. `links` FAIL vì `/studio.html` (có sẵn trong bản đã commit), `ui-contract` và `ui-next` không chạy được vì thiếu `puppeteer-core` ở `hypit-lab/probe/node_modules`; cả ba là nợ cũ, Pro không sửa.
- Bấm thử trên Chrome thật (`tools/browse.mjs`, ảnh `tmp/eyes/pro-2012-*.png`): Studio phụ 4327, Studio chính 4317 (chỉ mở xem) và tên miền công khai `https://studio.sokinl.io.vn/`. Thẻ nhóm mới hiện đúng, bấm vào mở trang kit có đủ 5 phong cách, bấm ▶ thì video mẫu phát (giây 5, 1080x1920); cả 7 kit có nhãn «Video mẫu» và đúng file; chế độ Danh sách đủ 42 dòng (gồm 7 kit mới); khổ 390 px không tràn ngang; 0 lỗi console. Không cần khởi động lại 4317.

## Còn lại

1. Studio chính 4317 đã được phiên khác khởi động lại trong lúc Pro làm (pid 79082 thành 97452). Pro không tắt hay gửi job vào 4317; trang công khai đã thấy 7 kit mà không cần khởi động lại.
2. `kit-roadmap.md` nằm trong `.agents/state/` (git bỏ qua) nên chỉ sửa ở máy, không vào commit.
