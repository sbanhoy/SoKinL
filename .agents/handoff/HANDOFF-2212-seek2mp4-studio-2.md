# HANDOFF 22/12 (2): seek2mp4 vào Studio, tiếp HANDOFF-2212-seek2mp4-studio.md

## Đã xong (chưa commit; kit thật và Studio CHƯA đổi)
- `tools/seek2mp4/` (khoá do session-cc-48f8d6b5 giữ): `cai.sh` (npm ci ghim 0.2.9 + vá + setup), `va.mjs` (bản vá 2), `engine.mjs` (chọn máy, rơi về HyperFrames), `ap-dung.mjs` (sửa hàng loạt render-and-verify, giữ CRLF), `so-sanh.mjs` (so hình thưa khung). `npm test`: 23 xanh.
- Bản vá cũ (ép vẽ mọi khung) SAI: kit-app-teardown lệch 22 px. Bản vá 2 tua giống HyperFrames (progress 1→0, nhích 1 ms, đi tuần tự); app-teardown khung thấp nhất 0,924 → 0,984.
- Luồng: 2 khi ít RAM (~1,6 GB), 4 khi dư (~3,3 GB); mặc định 7 luồng ăn ~5,8 GB mà không nhanh hơn.
- HyperFrames vẫn dùng khi: có <video>, CSS @keyframes/WAAPI/Lottie, thiếu khổ, chưa cài/vá, `SOKINL_RENDER_ENGINE=hyperframes`, seek2mp4 lỗi hoặc sai số khung.

## Quét so hình: XONG (22/12, bản sao 23 kit, `tmp/seek2mp4-thu/quet/out/ket-qua.jsonl`)
- 22 kit dựng bằng seek2mp4, `kit-kids-story` về HyperFrames (CSS @keyframes). SSIM toàn bài 0,980-0,994. app-teardown thêm bản 30 fps: 0,991.
- `kit-news-reel` khung thấp nhất 0,958 (dưới ngưỡng 0,97): đã soi, chỉ khác độ đậm viền chữ trên ảnh, không lệch bố cục.
- `kit-system-decode`: nút cuối ở HyperFrames lệch trái 15 px (tâm 525/540, cả bản 9/11 cũng vậy), seek2mp4 đúng giữa.

## Khoá
- Lệnh nền chờ khoá nằm ở chat cũ (session-cc-48f8d6b5). Chat mới tự đặt lệnh chờ của mình; chat cũ đang giữ `tools/seek2mp4`, và nếu nó lỡ giữ `sokinl-ai`/`kits` thì nó sẽ trả.

## Còn lại
1. `~/claude-bridge/run-task.sh nghiem-thu-seek2mp4-2212` (phiếu đã viết, chạy trên bản sao, không cần khoá) → `verify-task.sh`; soi lưới `tmp/seek2mp4-thu/nghiem-thu/*.luoi-*.jpg`.
2. Có khoá: `node tools/seek2mp4/ap-dung.mjs --ghi` (xem trước: 60 file sửa, 3 bản Remotion trong kit-samples-1103 bỏ qua đúng); claim thêm `skills/<3 kit>/scripts`.
3. LÕI (handoff cũ thiếu): 12 kit trong `sokinl-core/core.json` bị `applyCore` chép đè script khi tạo dự án. Claim `sokinl-core`, `ap-dung.mjs --ghi sokinl-core/pipeline`, thêm ghi chú vào MERGES trong `tools/core/make-manifest.mjs`, chạy nó, rồi `check-core.mjs` + `check-apply-core.mjs` (đo trước khi sửa để biết đỏ sẵn).
4. Bấm dựng thử 1 video trên Studio http://127.0.0.1:4317 bằng `tools/browse.mjs` (AGENTS §15), log phải có `engine: seek2mp4`.
5. Sửa `map/cong-cu/studio-kits.md`, `map/he-thong/studio.md`, `python3 tools/map-lint.py map`; trả khoá; dọn bản sao `tmp/seek2mp4-thu/{quet,nghiem-thu}`; báo anh ≤ 12 dòng. Không commit khi anh chưa bảo.

## Thứ tự giữa các chat (tin từ chat «Đổi video mẫu Studio: lượt i», 22/12 05:52)
- Chat đó làm trước, giữ `sokinl-ai` + `kits`, sửa `sokinl-ai/app/tools/*`, `kits/kit-travel-spot`, `kits/kit-english-listening`, có render qua Studio. Mình chỉ chờ, không gỡ khoá, không render khi Studio đang dựng: `so-sanh.mjs` và `nghiem-thu/chay.sh` đã tự nhường.
- Có khoá rồi mới làm bước 2-4; hai kit trên lấy bản mới nhất của họ (`ap-dung.mjs` chỉ đụng script render).
- Dự án Studio tạo nằm ở `work/studio/<slug>/` (vẫn trong workspace nên kit dò thấy `tools/seek2mp4/engine.mjs`).

## Cập nhật 22/12 06:30 (session-cc-4c8e3b7f)
- Đã giao phiếu DSH; lệnh nền chờ khoá `sokinl-ai` + `kits` 2 phút/lần; đang giữ `tools/seek2mp4`, `sokinl-core`.
- Bộ kiểm nằm ở `tools/studio-ci/checks/` (không phải `tools/core/`). Đo TRƯỚC khi sửa: `check-core` đỏ sẵn 7 lỗi (thiếu bản chuẩn farm cũ + 5 project golden đã mất), `check-apply-core` xanh. Log: `tmp/seek2mp4-thu/loi/`.
- `make-manifest.mjs` hỏng sẵn: skill nguồn `agentvid-*` đã đổi tên `sokinl-*` và nội dung khác bản chuẩn. Cách làm: `ap-dung.mjs --ghi sokinl-core/pipeline`, chép `tmp/seek2mp4-thu/loi/make-manifest.moi.mjs` (chỉ khác ghi chú MERGES), rồi `node tmp/seek2mp4-thu/loi/cap-nhat-manifest.mjs "$PWD" tmp/seek2mp4-thu/loi/render-and-verify.loi-cu.mjs` (chỉ cập nhật 1 mục + diff; đã thử trên bản sao).
- 7 kit ngoài `kits/` chưa từng so hình (farm, tech, comic, option-compare, big-canvas, food-recipe, book-summary): đang quét, kết quả `tmp/seek2mp4-thu/quet/out-da/ket-qua.jsonl`.
- Còn dùng HyperFrames vì skill đóng băng ngoài workspace: product-promo, profile-intro. Dự án Studio đã tạo từ trước cũng giữ script cũ.
- Quét 7 kit xong: book-summary, tech, big-canvas, option-compare, food-recipe (cả 30 fps) đạt ≥ 0,977; farm về HyperFrames vì clip; **comic lệch thật** (chấm halftone, 0,80) nên `engine.mjs` cho về HyperFrames, có test (24 test). `so-sanh.mjs` thêm `shortest=1` (khung thừa ở fps thưa). Phiếu DSH 3/3 kit đạt.
- Anh Long chê hình kit app-teardown: đã đề xuất thẻ việc riêng task_4dce2ab6, không làm ở chat này.
- 22/12 10:50: thống nhất với chat app-teardown (local_da1d1370): seek2mp4 vào `kits` trước (chỉ đụng `scripts/render-and-verify.mjs`), xong trả khoá và nhắn chat đó để họ ghi kit mới. Kit mới so hình đạt 0,9917.
- 22/12 12:15: CÓ KHOÁ. Đã áp 60 kit/skill + lõi, MANIFEST cập nhật, `check-core` vẫn đúng 7 lỗi cũ, `check-apply-core` xanh, bản đồ đã sửa. Script cũ để lùi: `tmp/seek2mp4-thu/loi/truoc/render-and-verify-truoc.tgz` (giải nén ở gốc repo). Đang dựng thử Studio: `work/studio/mua-do-cu-co-kiem-tra` (kinetic-type). Còn: xem log `engine:`, thử 1 kit lõi, trả khoá + nhắn chat app-teardown, dọn, báo anh.
- 22/12 12:42: thử kinetic-type trên Studio hỏng TRƯỚC bước dựng, lỗi có sẵn: `reviewDraft()` ở `sokinl-ai/app/tools/content-review.mjs` chỉ đọc `data/script.json`, kit chỉ có storyboard bị báo «chưa có kịch bản để duyệt» (job 7b02b1b4). Không lách cổng, chưa sửa (ngoài phạm vi). Đang thử myth-busting (kit lõi): `work/studio/lam-tuong-sac-dien-thoai-qua`.
- 22/12 12:55: đã trả `kits`, skills, map. Còn giữ sokinl-ai, sokinl-core, tools/seek2mp4 tới khi dự án thử con-toi-noi-i-m-agree-3 (tech) dựng xong.
- 22/12 13:10: thử tech qua UI hỏng ở khâu LLM viết kịch bản. Đang chạy auto-build trên bản sao `work/studio/thu-seek2mp4-tech` (chép từ con-toi-noi-i-m-agree-2, áp lõi mới), job 2a0bd3c0-8bed-4e70-8406-7cafb3cbaf27. Xong thì dọn 4 dự án thử của chat này: mua-do-cu-co-kiem-tra, lam-tuong-sac-dien-thoai-qua, con-toi-noi-i-m-agree-3, thu-seek2mp4-tech.
- 22/12 13:15: STUDIO DỰNG THẬT bằng seek2mp4 OK: job 81d9e9a4-bf7d-413c-aec5-25c6b4950e6a, thu-seek2mp4-tech, 2196 khung, 7 cổng số xanh, SSIM với bản HF 0,988 (thấp nhất 0,984); 2 gate AI soát fail giống hệt bản HF cũ. Đang chạy 1 lượt bấm UI trọn (tối đa 2 lần). Sau đó: trả sokinl-ai/sokinl-core/tools/seek2mp4, dọn 4-5 dự án thử + tmp/seek2mp4-thu/{quet,nghiem-thu}, báo anh. Chờ anh quyết work/2026-12-22-app-teardown/DE-XUAT-STUDIO.md.
- 22/12 13:35: anh Long duyệt «Sửa cả hai». Đã sửa sokinl-ai/app/tools/content-review.mjs (cổng đọc phân cảnh), kit-playbooks-styles.mjs + kits.mjs (màu app-teardown), 2 file test. Bản cũ ở tmp/seek2mp4-thu/loi/truoc-studio. Test 317, 5 lỗi cũ y nguyên. Còn: chờ job bấm thử tech2 xong → hàng đợi trống → launchctl kickstart -k gui/$UID/com.sokinl.studio → bấm dựng app-teardown + kinetic-type → trả khoá, nhắn chat Review nhà (session-cc-5c78eeda, họ cần đóng dấu studio-next.html) và chat teardown.
- 22/12 13:45: đã khởi động lại Studio (pid 25111), nạp mã mới. Bấm UI kit tech 2 lần nữa đều hỏng vì simple-draft quá 180 s (lỗi LLM, chưa sửa, báo anh). Đang bấm app-teardown (work/studio/bung-may-mot-chiec-tai-nghe) rồi kinetic-type; log scratchpad bung.log, chu.log.
- 22/12 14:00: BẤM NÚT trên Studio ra video seek2mp4 cho app-teardown (đúng màu C) và kinetic-type. kinetic-type hiện «NaN» ở cảnh số: đã sửa board-fill.mjs + board-specs.mjs (ô count) + test; content-review đọc thêm meta lên hình. Test 321/5 lỗi cũ. Đang chờ hàng đợi trống → nạp lại → bấm lại kinetic-type (chu2). Dự án thử cần dọn: mua-do-cu-co-kiem-tra, lam-tuong-sac-dien-thoai-qua, con-toi-noi-i-m-agree-{3,4,5}, thu-seek2mp4-tech, bung-may-mot-chiec-tai-nghe, mua-do-cu-nho-kiem-tra*.
- 22/12 14:20: «1 LẦN» bị cổng chặn đúng → đổi cách: đề không số thì ô số trống, cảnh 3 hiện chữ lớn (kits/kit-kinetic-type scenes+css, board-specs optional, content-review gộp suffix). Khoá kits/kit-kinetic-type đang giữ. Đang chạy scratchpad/chay2.sh: chu3 (không số), chu4 (có số).
- 22/12 14:30: job 4200d9cb (espresso-2) seek2mp4 kẹt «segment reset stalled: no frame for 30 s» → tự lùi HyperFrames, vẫn ra video. Lúc đó chat này đang chạy bộ test song song (nghi máy bận, chưa chứng minh).
- 22/12 15:00: chu3/chu4 ra video seek2mp4, hết NaN. Phát hiện kit-kinetic-type cắt mất dấu (ẢNH→ẠNH): đã sửa kinetic-type.css + scenes js, check xanh 3 style; CHƯA dựng lại qua Studio. seek2mp4 kẹt lặp lại trên espresso-2 khi máy rảnh (nghi quãng tua tuần tự 3D > 30 s, va.mjs) → đang đo tmp/seek2mp4-thu/kep/do2.mjs.
- 22/12 15:20: KẸT SEEK2MP4: kit WebGL giờ 1 luồng (engine.mjs workersFor(lowMemory, webgl), test 25/25). Đo espresso 15 s: 2 luồng ~50 s, 1 luồng ~35 s (1 lượt 52,9 s), kẹt 2/6 lượt khi 2 luồng, 0/5 khi 1 luồng; SSIM 1 so 2 luồng 0,998. Map đã cập nhật + trả khoá map. Đang bấm lại kinetic-type (tag dau) để xác nhận dấu; xong thì chạy test sokinl-ai, dọn, release --mine, nhắn chat Review nhà, báo anh.
- 22/12 14:40: dấu tiếng Việt đủ trên video Studio thật (ba-buoc-chup-anh-mon-an-2, engine seek2mp4). Sửa thêm kit-kinetic-type: khoá chỗ xuống dòng (lockLines) vì từ nhảy dòng cuối cảnh 4; brutal cảnh chốt về 132px. Đang chạy scratchpad/cuoi.mjs → tmp/eyes/s2m-cuoi.jpg.
- 22/12 14:50: XONG. Kit chữ động: đủ dấu, không nhảy dòng, brutal gọn 2 dòng (check xanh, dựng thật 2 phong cách). Test sokinl-ai 388: 375 đạt, 13 đỏ = 5 lỗi cũ + 8 ở qc-criteria/ (chưa từng chạy trong các lần đo trước; 7 đỏ y hệt trên mã cũ vì bộ kiểm ghi cứng 41 kit, nay 48; mục G3 xét video mẫu, không so được). Đã xoá 10 dự án thử + quet/kep/chu-*; giữ ba-buoc-chup-anh-mon-an-2 cho anh xem, bung-may-mot-chiec-tai-nghe (chat teardown tham chiếu), nghiem-thu (bằng chứng RESULT.json), loi (đường lùi + quet-ket-qua). Đã trả mọi khoá. CHƯA commit. Chưa sửa: kit tech hỏng vì simple-draft quá 180 s.
