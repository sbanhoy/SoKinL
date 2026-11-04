# Learnings — big-canvas-sample-9x16 (2026-10-30)

1. **`musicDb` phải là −3, không copy từ example**: `data/timeline-config.json` example để `musicDb: 0.5` (hợp với track ngoài đã arrange), còn nhạc synth được normalize −16 LUFS → nhạc chỉ kém giọng **1,8 dB**. Đo bằng `measure-mix-balance.py` (cần `build-timeline --stems` trước) rồi sửa −3 → **5,3 dB** đúng spec 4–6 dB. Chỉ cần remux audio (`-c:v copy`) + `render-and-verify --verify-only`, không phải render lại.
2. **Anchor kiểm trước khi TTS**: validator `scripts-local/make-sample-data.py` so `at/subAt/noteAt/items[].at` với từ trong `script.json` (bỏ dấu câu, giữ dấu tiếng Việt) → bắt lỗi anchor ngay, tránh vòng lặp voice 25 s + align 26 s + check. Viết nhánh "1 list 3 item + note" (~8 s pen) an toàn dưới 12–13 s voice, `hyperframes check` sạch ngay lần đầu.
3. **Voice/align**: `generate-voiceover` xong vẫn phải chạy `align-voiceover` mới có `data/vo-lines.json` cho `compose-synth-music` + `build-timeline`. Nếu worker chết giữa chừng sẽ để lại `data/.generate-voiceover.lock` → phải xoá khi pid không còn sống.
4. **Cầu worker Gemini đang hết credit toàn bộ** (429 cả 2 account) → task `bigcanva-sample-content-1030` blocked ở attempt 1; nội dung phải do DSH viết tay; nhớ báo anh nạp credit trước khi giao task nặng tiếp theo.

5. **Poster vào thẻ wizard**: `.kit-preview` có `aspect-ratio:9/16` nên dùng `background:url(...) center/cover` là đủ, nhưng đổi `width` thôi thì **body đè lên ảnh** vì `.kit-option` là grid `74px minmax(0,1fr)` — phải đổi luôn `grid-template-columns` (132px). Scoped bằng `[data-kit="big-canvas"]` để 8 thẻ khác nguyên vẹn.
6. **iOS auto-zoom**: ô nhập <16px ở mobile làm Safari iOS zoom khi focus → đặt 16px trong `@media (max-width:700px)`. `safe-area-inset` chỉ nên bật cùng `viewport-fit=cover` và **phải có thiết bị thật để đo** — không sửa mù.

7. **Review gate cho worker**: đừng để worker tự chạy `review-ui.py --capture` (nó background hoá rồi hết lượt → `unparsed`). Tách 2 bước: DSH chạy script capture (dùng bundled python vì cần **Pillow**), worker chỉ đọc `review/*.md` + `review/ui-contact-sheet.jpg` + `snapshots/frame-*.png` rồi tick checklist và stamp. Worker Gemini Flash đọc được ảnh → làm reviewer được.

8. **Gate C cần receipt**: chỉ stamp được trên MP4 do `render-and-verify --require-review` (hoặc `review-gate.py render`) sinh ra — MP4 render thường sẽ bị từ chối "not produced by review-gate.py render". Nên chạy A/B trước, rồi render lại có guard, rồi extract frame bundle (`scripts-local/make-gatec-bundle.py`) và để reviewer độc lập stamp C.
