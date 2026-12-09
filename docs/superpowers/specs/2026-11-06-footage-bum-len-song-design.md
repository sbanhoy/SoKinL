# footage-bum lên sóng — thiết kế ngắn

Ngày 2026-11-06. Người quyết: anh Long. Thi công: worker Gemini 4 (`gemini-3.8-flash-high`), DSH viết spec và verify.

## 1. Ý định

Card "Video tự quay" (kit `footage-bum`) quay lại lưới studio. Bấm Dựng phải ra một project dùng được ngay: có chỗ bỏ clip, có kịch bản mẫu, có hướng dẫn, và 6 lệnh trong project chạy đúng.

"Lên sóng" ở đây không phải web tự render MP4. Người dùng tạo project trên studio, copy clip vào `raw/`, rồi chạy các bước trên trang project hoặc bằng CLI.

## 2. Hiện trạng (đã kiểm bằng code thật)

- Card bị ẩn bởi `HIDDEN_KIT_IDS` ở `sokinl-ai/web/studio-3d-live.js:329` (gồm `life-problem`, `footage-bum`, `unboxing`), splice khỏi `TYPES` trước khi vẽ lưới.
- Lý do ghi trong comment là thiếu khung tạo project. Kiểm lại thì **không đúng với kit này**: `createProject` có nhánh `createMode: "kit-copy"` copy thẳng `video-kit-vn` ra project. Đã chạy thử, ra project 12MB, marker `{"kit":"footage-bum"}` đúng, rồi xoá.
- `HIDDEN_KITS` trong `sokinl-ai/app/kits.mjs:2424` đã rỗng, nên `/api/kits` trả 41 kit có `footage-bum`. Chỉ UI ẩn. Hai nơi lệch nhau.
- Project copy ra thiếu thứ để dùng: không có `raw/`, không có `script.txt`, không có hướng dẫn.
- 4 lệnh trong `kit.steps` sai với CLI thật: `transcribe.py` chỉ có `--out-srt` và `--words-json` (không có `--out`), còn `--src` đang trỏ `work_src/raw.mkv` không tồn tại trong project.
- Thumb có sẵn: `sokinl-ai/web/thumbs/footage-bum.gif` và `.jpg`.
- QC của kit đã pass: `out/footage-bum/qc.json` verdict `pass`, `theme-gate --strict` 41/41 PASS.

## 3. Cách đã cân nhắc

- **A. Chuẩn hoá kit-copy** (anh chọn): thêm `raw/`, `script.txt`, `HUONG-DAN.md` vào `video-kit-vn`, sửa steps cho khớp CLI, bỏ kit khỏi danh sách ẩn. Ít code, khớp kiến trúc đang chạy.
- **B. Chỉ bỏ ẩn**: một dòng, nhưng project ra vẫn không có chỗ đặt clip và lệnh chạy sai. Loại.
- **C. Viết `new-project.mjs` riêng**: kiểm soát từng file nhưng lặp logic kit-copy, thêm đường hỏng. Loại.

## 4. Phạm vi

1. `video-kit-vn/raw/.gitkeep` để project copy ra có sẵn thư mục nhận clip.
2. `video-kit-vn/script.txt` copy nguyên `studio/script-mau.txt` (8 câu đã có, không bịa nội dung mới).
3. `video-kit-vn/HUONG-DAN.md`: 4 bước, đường dẫn tương đối, lệnh copy được.
4. Sửa `kit.steps` của `footage-bum` trong `sokinl-ai/app/kits.mjs`:
   - transcribe: `python3 studio/transcribe.py --src raw --out-srt src-cut.srt --words-json out/words.json --model medium`
   - render: `python3 studio/run.py --src raw --srt src-cut.srt --words out/words.json --style bang-kem --out out/final`
   - qc giữ `bash studio/selftest-src.sh`, deliver giữ nguyên.
   - Bỏ lệnh longform khỏi quickActions nếu nó không chạy được với project rỗng; giữ trong steps dạng optional.
5. Bỏ `"footage-bum"` khỏi `HIDDEN_KIT_IDS`, giữ `life-problem` và `unboxing`.
6. Không thêm `data/script.json`: pipeline Python không đọc file này, UI cũng không dùng. Thêm vào là hai nguồn sự thật.

## 5. Không làm

- Không viết `new-project.mjs`.
- Không cho web upload video lớn hay render MP4 từ trình duyệt.
- Không đụng `life-problem`, `unboxing`.
- Không đổi giao diện kit, style, hay engine Python.

## 6. Nghiệm thu

- Tạo project thật qua `createProject({kitId:"footage-bum"})`: có `raw/`, `script.txt`, `HUONG-DAN.md`, `studio/`, marker đúng; `/api/projects` liệt kê kit `footage-bum`.
- Lưới studio có card "Video tự quay", thumb là `thumbs/footage-bum.gif`, mở được, wizard chạy hết, bấm Dựng ra project.
- Trang project hiện 6 bước; mỗi lệnh copy ra chạy được trong project (`--help` exit 0), không còn đường dẫn `work_src/`.
- Chạy thật một lần trên clip ≥10s có tiếng người: transcribe ra `src-cut.srt` + `out/words.json`, render ra MP4 1080×1920, `out/qc.json` pass.
- `node tools/kit-gate/theme-gate.mjs --strict` vẫn PASS 41/41.

## 7. Phân vai

Worker viết toàn bộ file. DSH không sửa tay: chỉ viết task spec, đọc `RESULT.md`, chạy 1-2 lệnh verify, rồi báo anh.
