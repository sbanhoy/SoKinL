# Ba kit ngắn: math-formula, niche-explainer, stickman-meme — thiết kế

Ngày 2026-11-04. Người viết: DSH. Trạng thái: anh Long đã chốt "làm 3 kit ngắn", đang thi công.

## Ý định và vì sao

Ba slot #30, #35, #37 trong lộ trình 40 kiểu đã qua G0 (slot), G1 (research, 4 nguồn mỗi kit) và G2
(mục "Luật tách" đã có trong `sokinl-ai/docs/research/KIT-*.md`). Thiếu duy nhất G3: video mẫu render + `qc.json` pass.
Cả ba đều dựng bằng chữ/SVG nên không cần ảnh có giấy phép, chi phí thấp nhất trong 11 kit còn nợ G3.

Kết quả mong đợi: ba kit live trên studio, mỗi kit có playbook, engine tái dùng được bằng dữ liệu (script + storyboard),
và ba video mẫu qua cổng QC máy.

## Không làm

- Không làm `science-paper` (3–5 phút, cần bài báo thật + biểu đồ; tách đợt sau).
- Không đổi UI mặt tiền studio trong đợt này (đổi UI công khai phải có anh duyệt riêng; đề xuất dải "Mới lên sóng" sau).
- Không mua/ dùng ảnh, nhạc mới. Nhạc dùng lại bed đã có giấy phép trong `kits/` (xem `MUSIC-LICENSE.md`).

## Cách làm đã cân nhắc

1. **Copy khung `kit-system-decode` rồi thay ruột** (chọn): pipeline đã chạy được (voiceover → timeline → render → QC),
   mỗi kit cô lập rủi ro, không đụng kit đang live.
2. Dựng một runtime đồ hoạ dùng chung cho cả ba: ít code lặp nhưng sửa một chỗ gãy cả ba, và phải sửa kit cũ nếu muốn dùng lại.
3. Dựng bằng Remotion: khác hệ, phải viết lại pipeline âm thanh/phụ đề/QC, không đáng cho ba video ngắn.

## Quyết định kỹ thuật

- **math-formula**: công thức render bằng **KaTeX nhúng trong kit** (`assets/vendor/katex/`), không gọi CDN lúc render.
  Mỗi ký hiệu bọc `\htmlClass{tok-<tên>}` để lấy đúng bbox, hiện lần lượt theo `when`, khoanh bằng SVG theo bbox đo được.
  Hình (đường tròn đơn vị, cung, mũi tên) vẽ bằng SVG `stroke-dashoffset`, dựng từ cùng tham số với công thức.
  Nền `#0b0d10`, một màu nhấn, chữ trắng ngà; không quá 7 ký hiệu được bóc.
- **niche-explainer**: mascot SVG tự vẽ (ốc sên, 3 tư thế), 3 widget (thẻ số, thanh so sánh, đồng hồ). Ngách mẫu: chạy 5K.
  Mọi con số trên widget là **số học tự tính từ dữ liệu người xem nhập** (30:00 cho 5 km → 6:00/km), không có claim y tế,
  không có số liệu ngành phải dẫn nguồn.
- **stickman-meme**: 1080×1080, đúng 8 giây, lặp liền mạch (frame cuối trùng frame đầu), không giọng đọc,
  một tiếng pop ở twist. Dùng nhánh `build-beats.mjs` (kit không lời) thay `build-timeline.mjs`.
- Cả ba dùng chung: `data/script.json` (trừ stickman), `data/storyboard.json`, `data/theme.json`, `brand.json`,
  và bước cuối `qc-kit.mjs` → `qc.json` → thumb 720×1280 (stickman 720×720) → block → `golive-kit.mjs`.

## Đo "xong"

- `node tools/kit-gate/theme-gate.mjs --strict` PASS, không còn 3 kit này trong danh sách thiếu G3.
- `node tools/kit-gate/qc-kit.mjs <mp4> --kit <id>` verdict `pass`: đúng khung, 30fps, −14 LUFS ±1, true peak ≤ −1,
  0 khung đen, 0 freeze ≥ 2s, motion energy đạt.
- `sokinl-ai/app/tools/self-test-kits.mjs` tăng số kit pass; `TYPES` có 3 entry mới; roadmap #30/#35/#37 = live.
- Mỗi kit có `PLAYBOOK.md` 6 mục (khi nào dùng/không, input, nhịp dựng, lỗi hay gặp, gate, lệnh dựng).

## Còn để người thi công

Thời lượng từng cảnh, câu chữ thoại, vị trí hình; cách đặt nhãn ký hiệu; tư thế mascot cụ thể.
