# Voiceover chuyên sâu — generator (template v2 universal)

Ép model nhỏ/yếu (Gemma 4 E4B local, 0đ) viết lời thoại có cơ chế, thông số, số liệu cho mọi ngành.

## File
- `.agents/prompts/universal-deep-mechanism-voiceover.v2.json` — template chuẩn duy nhất (5 bước, 2 few-shot theo domain, luật thích nghi ngành + cấm lặp dữ kiện), nguyên văn.
- `tools/voice-gen.sh` + `tools/voice-gen.py` — runner: parse số đoạn/khoảng câu từ chính template, chọn few-shot theo `domain`, gọi HTTP API ollama (`think:false`), bỏ escape code + khối thinking + câu chép lại, lưu `prompt.txt`/`meta.json`/`output.txt`, tự gọi QC.
- `tools/qc-voiceover.py` — QC độc lập (đọc template qua `meta.json`): số đoạn, câu ≤ 25 từ, không tiêu đề, không `—`, không cụm sáo rỗng, mật độ số, độ dài 580–880 từ, không bịa kết quả kiểm nghiệm, `forbid` riêng, **đúng từ vựng ngành** (domain phi công nghệ → cấm từ máy tính), **không lặp cụm ≥ 8 từ giữa 2 đoạn liền kề**.
- v1 tech cũ đã archive: `.agents/backup/prompts-v1-2026-10-29/` (không dùng nữa).

## Chạy
```bash
# mặc định dùng template v2
bash tools/voice-gen.sh --input writings/<slug>/input-v2.json --out writings/<slug>/v2 --per-block
# khác
--prompt-only            # chỉ ghép prompt, không gọi model
--examples auto|all|none # chọn few-shot theo domain (mặc định auto)
--blocks 1,3,5           # sinh lại vài đoạn rồi ghép
--rejoin                 # ghép lại blocks/doan-*.txt
--qc-only                # chấm lại output có sẵn
--model <tên>            # đổi model (mặc định gemma4:e4b-it-qat)
python3 tools/qc-voiceover.py writings/<slug>   # QC trực tiếp
```

## Input JSON
Bắt buộc: `topic`, `subject_a`, `subject_b`, `price_or_constraint`.
Tuỳ chọn: `domain` (vd `food`, `tech` — chọn few-shot + bật luật từ vựng ngành), `facts` (chỉ số **thật** được dùng, model bị cấm tự chế số ngoài danh sách), `word_targets` (từ/đoạn), `forbid` (cụm phải chặn), `adapter` (ánh xạ thuật ngữ nếu cần).

## Kết quả test 29/10 (mật ong bạc hà Hà Giang)
- v2 + Gemma 4 E4B: 479 từ, 1 FAIL duy nhất (thiếu từ); đúng từ vựng ngành food, không lặp cụm 8 từ; max câu 25 từ.
- v2 + DeepSeek (agent phiên này): 601 từ, PASS khi chấm bằng bộ luật v1; chấm bằng v2 sẽ dính lỗi lặp cơ chế enzyme giữa đoạn 2-3.
- E4B vẫn hụt tổng độ dài 15–30% và tự chế vài số cụ thể → luôn đọc soát tay trước khi đăng. Chi tiết: `writings/voiceover-mat-ong-bac-ha-ha-giang-2026-10-29/brief.md`.

## Luật trung thực
- Không nêu kết quả kiểm nghiệm của một lô hàng cụ thể; chỉ nêu ngưỡng chuẩn (Codex/TCVN) và cơ chế. QC bắt mẫu câu "lô này/mẫu này … đo được".
- Số liệu sản phẩm thật phải đối chiếu phiếu kiểm nghiệm trước khi đăng.
- Fail 2 lần liên tiếp → báo anh, không tự đốt thêm lượt.
