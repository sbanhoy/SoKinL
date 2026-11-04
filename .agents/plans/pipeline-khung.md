# Quy trình: KHUNG → MÁY DỰNG → DSH CHECK THEO KHUNG → PASS

Chốt bởi anh Long 2026-11-01. Đây là quy trình chuẩn cho mọi video từ nay.
Nguyên tắc: **khung là hợp đồng**, máy không được tự diễn, DSH không chấm bằng cảm tính.

## 5 chặng

| # | Chặng | Ai làm | Đầu ra | Cổng chặn |
|---|---|---|---|---|
| 0 | **Khung** | Claude Opus (prompt `.agents/prompts/SCRIPT-TEMPLATE-PROMPT-v2.md`) → DSH cắt gọt | `content-kit/script-framework.md` + `content-kit/script-framework.spec.json` | spec phải máy đọc được (JSON), có trần ký tự từng slot |
| 1 | **Điền** | anh / DSH điền 6 dòng vào khung | `scripts/<id>/storyboard.json` + `script.json` | — |
| 2 | **Khoá chữ** | máy | `script-lock.py lock` → sha256 | hash lưu lại, mọi render phải khớp |
| 3 | **Máy dựng** | worker / script local | `master-9x16.mp4` | engine không được sửa chữ (script-lock check) |
| 4 | **DSH check theo khung** | DSH | `qc.json` + PASS/FAIL | 4 lớp dưới |
| 5 | **Đăng** | — | — | **chỉ khi PASS cả 4 lớp** |

## 4 lớp check ở chặng 4 (theo đúng thứ tự, rẻ trước)
1. **Chữ khớp khung** — `python3 tools/kit-gate/script-gate.py scripts/<id>/storyboard.json --script scripts/<id>/script.json`
   → trần ký tự, đúng 5 cảnh/thứ tự, emphasis có thật, outro là câu hỏi, cấm emoji/hashtag/cụm bị cấm, số liệu phải có `source`.
2. **Không engine nào đổi chữ** — `python3 tools/kit-gate/script-lock.py check scripts/<id>/storyboard.json <project>/data/storyboard.json [...]`
   → phải khớp 100% ở cả 3 renderer.
3. **Pixel** — `python3 tools/kit-gate/qc-frames.py --dir <frames> --min-bbox 0.40 --min-std 26 --safe-top 300 --safe-bottom 1620 --min-bottom 1450 --max-bbox-width 0.92`
4. **Look (người)** — DSH cắt frame 1.0 / 4.0 / 8.0s, tự soi bằng model vision, chấm 0–10; < 8 thì FAIL, không tin điểm worker tự chấm.

## Luật
- FAIL ở lớp 1–2 = lỗi chữ → sửa chữ, **không** sửa máy.
- FAIL ở lớp 3–4 = lỗi dựng → sửa theme/máy, **không** sửa chữ.
- Fail 2 vòng liên tiếp cùng một lỗi → dừng, báo anh, ghi vào `content-kit/learnings.md`.
- Khung đổi → bump `version` trong spec, chạy lại lớp 1 cho các script đang có.
