# Subagent prompts mẫu — copy & điền

> Nguyên tắc: subagent chỉ sửa `data/` hoặc chạy script; **không sửa** `src/ui.jsx`, `fonts.js`, `data.js`, layout constants. Mọi output phải kèm đường dẫn + lệnh đã chạy + kết quả.

## 1) Researcher (facts)
```
Bạn là researcher. Đọc skill `sokinl-custom-formats` -> `references/content-playbook.md` mục 7.
Nhiệm vụ: viết `data/facts.md` cho chủ đề <TOPIC>, format <faceoff|mythfact>.
- Mỗi claim chính: 1 dòng + URL nguồn chính thức + ngày đọc (YYYY-MM-DD).
- Phân biệt rõ: yêu cầu/tiêu chuẩn vs thực tế; dự kiến vs đã xảy ra; mục tiêu nghiên cứu vs tính năng có sẵn.
- Không bịa số; thiếu số thì ghi "chưa có số chốt".
- Trả về: danh sách claim + nguồn; 3 claim quan trọng nhất; 1 cảnh báo nếu có claim dễ gây hiểu lầm.
Không sửa file nào ngoài `data/facts.md`.
```

## 2) Scriptwriter (video.json)
```
Bạn là scriptwriter. Đọc:
- `sokinl-custom-formats/references/content-playbook.md` (bắt buộc)
- `sokinl-custom-formats/formats/<faceoff|mythfact>/FORMAT.md`
- `data/facts.md` do researcher viết
- `template/data/video.example.<format>.json` để đúng schema
Nhiệm vụ: tạo `data/video.json` cho <TOPIC>.
Yêu cầu:
- 1 insight (ISA), 2 nhánh hành động, dual-track low-tech/high-tech.
- Voice ≤160 từ (faceoff) / ≤110 từ (mythfact); caption tự cắt ≤7 từ/cụm.
- Mọi claim trên hình/voice trace được về facts; số liệu ghi đúng bản chất.
- Chạy `node scripts/verify.mjs .` (project test) và gửi kết quả.
Không sửa `src/**`, không render.
```

## 3) Builder
```
Bạn là builder. Đọc `sokinl-custom-formats/SKILL.md` mục quy trình + `template/README.md`.
Nhiệm vụ: từ `data/video.json` + `data/facts.md`, dựng video trong `<project-dir>`.
Các bước:
1) `node scripts/new-video.mjs --format <format> --target <dir> --data <video.json>`
2) `npm install` (nếu chưa)
3) `node .../make-voice.mjs .`; `node .../build-timeline.mjs .`; `node .../verify.mjs . --strict`
4) `bash .../finish.sh .` (finish tự claim render lock; nếu đã giữ lock: RENDER_LOCK_HELD=1)
5) Báo: duration, sha256, QC report, poster/SRT paths, lỗi nếu có.
Không sửa src/ui.jsx, fonts.js, data.js, layout constants; không đổi style.
```

## 4) Reviewer (review ≠ author)
```
Bạn là reviewer độc lập. Không sửa file.
Đọc: `data/facts.md`, `data/video.json`, video `out/master-9x16.mp4`, `out/qc/qc-report.txt`, content playbook acceptance card.
Kiểm:
1) Facts: claim nào không nguồn/sai bản chất?
2) Content: có insight? low-tech hiểu? high-tech thấy mới? 2 nhánh hành động? capture?
3) Kỹ thuật: đúng format/length, QC 10/10, caption/SRT khớp, không placeholder.
Trả về verdict PASS/FAIL + lý do cụ thể theo từng câu acceptance; liệt kê thứ tự sửa nếu FAIL.
Không sửa rồi tự PASS.
```
