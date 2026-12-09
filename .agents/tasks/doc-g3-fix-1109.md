# Task: Sửa lỗi layout documentary để G3 render được (kit-documentary)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=50
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-09T09:35+07:00
write_scope=kits/kit-documentary/documentary.css
write_scope=kits/kit-documentary/scenes/**
write_scope=kits/kit-documentary/index.html
qc=node --check kits/kit-documentary/scenes/documentary-scenes.js
qc=test -f kits/kit-documentary/documentary.css
-->

## Mục tiêu
`npx --yes hyperframes@0.8.75 check` trên `kits/kit-documentary` phải trả **0 error, 0 warning** để cổng render G3 chạy được. Hiện `hyperframes check` fail nên `scripts/render-and-verify.mjs` dừng trước bước render (không có `renders/documentary.mp4`).

## Lỗi thật (trích log render 01:38 ngày 09/11)
```
Layout
  ✗ t=105.78-113.79s (11 samples) content_overlap div.evidence.clip > div:nth-of-type(2) inside div.evidence.clip > div:nth-of-type(3) "BIỂN KIM LOẠI" — Two text blocks overlap and may render unreadable.
        Fix: Give each block its own zone, or mark intentional layering with data-layout-allow-overlap.
  1 error(s), 0 warning(s), 0 info(s)
◇  Check failed
```
Bối cảnh: `div.evidence.clip` là thẻ giấy bằng chứng của cảnh `s11-bien-thi-cong` (kicker "BIỂN KIM LOẠI", quote "1899 – 1902 · Daydé & Pillé · Paris", foot "Ảnh: biển thi công còn nguyên trên cầu"), dựng bằng `scenes/documentary-scenes.js` (`.pin`, `.kicker`, `.quote`, `.foot` là 4 div con) + style ở `documentary.css` (`.evidence`, `.evidence .kicker`, `.evidence .quote`, `.evidence .foot`, `.evidence.clip { left:132px; width:756px; top:700px }`). Lỗi lặp 11 sample liên tiếp (~8s) nên là lỗi bố cục tĩnh, không phải nhiễu lúc chuyển cảnh.

## Việc phải làm
1. Tái hiện: `cd kits/kit-documentary && export npm_config_cache="$PWD/../../tmp/npmcache" && npx --yes hyperframes@0.8.75 lint && npx --yes hyperframes@0.8.75 check` (dùng `npm_config_cache` này, `~/.npm` có file root-owned nên npx sẽ EPERM nếu không đổi).
2. Đo tại chỗ, đừng đoán: mở `index.html` bằng Chrome thật (dùng `hypit-lab/probe/node_modules/puppeteer-core`, Chrome `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`, viewport 1080×1920, deviceScaleFactor 1), seek timeline về t≈108s (thử `window.renderAt?.(108)`, hoặc `window.__timelines?.main?.progress(...)`, hoặc gọi hàm seek mà `runtime/motion-runtime.js` xuất ra), rồi in `getBoundingClientRect()` của `.evidence.clip`, `.kicker`, `.quote`, `.foot` + `getComputedStyle` (height, margin, line-height, font-size) để thấy CHÍNH XÁC vì sao box của `.quote` giao với `.kicker` (nghi vấn: card `top:700px` + quote 44px wrap nhiều dòng làm card cao vượt khung, hoặc `.kicker` margin/line-height âm do font fallback). Ghi số đo vào báo cáo.
3. Sửa bằng **bố cục thật**, giữ nguyên gu "mảnh giấy bằng chứng" (nền giấy kem, chữ mực đen, viền mảnh, xoay nhẹ 2–4°, pin đồng). Hướng hợp lệ (chọn theo số đo):
   - cho mỗi khối một vùng riêng (card dùng `display:flex; flex-direction:column; gap:` thay vì margin dồn), tăng `min-height`/giãn dòng, hoặc thu `font-size`/tăng `width` của `.evidence.clip` để quote không wrap quá dòng, hoặc hạ `top` để card nằm trọn trong khung 1920.
   - **Chỉ dùng `data-layout-allow-overlap` khi lớp chồng thật sự là chủ ý thiết kế**, và phải giải thích trong báo cáo. Mặc định KHÔNG dùng.
4. Chạy lại `lint` + `check` tới khi **0 error, 0 warning**. Không được nới/hạ cấu hình check, không sửa `hyperframes.json` để tắt cổng, không thêm ngoại lệ.
5. Chụp 1 ảnh frame t≈108s vào `tmp/eyes/doc-clip-108.png` để chứng minh thẻ giấy vẫn đẹp và chữ không đè nhau.

## Acceptance (bắt buộc dán lệnh + output vào báo cáo)
1. `npx --yes hyperframes@0.8.75 lint` → 0 errors, 0 warnings.
2. `npx --yes hyperframes@0.8.75 check` → exit 0, `0 error(s)`, dòng "Check failed" KHÔNG còn.
3. Ảnh `tmp/eyes/doc-clip-108.png` tồn tại (ghi kích thước file).
4. Số đo trước/sau của `.kicker` / `.quote` / `.foot` trong báo cáo.
5. Không có file nào bị sửa ngoài `write_scope` (`git status --short kits/kit-documentary` dán vào báo cáo).

## Ràng buộc
- **KHÔNG render** (`scripts/render-and-verify.mjs` bị cấm chạy trong task này — video 480s, ~60 phút; DSH sẽ render sau khi check pass). Không tạo `renders/*.mp4`.
- Không đổi lời thoại/nội dung kịch bản, không đổi ảnh, không đổi `data/*.json` trừ khi bất khả kháng và phải nêu lý do.
- Không đụng kit khác, không đụng `tools/`.
- Không commit git.
