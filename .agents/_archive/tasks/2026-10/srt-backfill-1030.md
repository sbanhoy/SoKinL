# Task: Backfill captions.srt từ word-alignment cho 8 project

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-30T23:40+07:00
write_scope=tools/srt-from-align.py
write_scope=big-canvas-sample-9x16/out/captions.srt
write_scope=day-la-minh-nhot-1-dop/out/captions.srt
write_scope=gemini-4-agron-vs-claude-fable/out/captions.srt
write_scope=so-sanh-suc-manh-giua-gemini/out/captions.srt
write_scope=test6-product-promo-9x16/out/captions.srt
write_scope=xin-gioi-thieu-voi-moi-nguoi-4/out/captions.srt
write_scope=xin-gioi-thieu-voi-moi-nguoi-5/out/captions.srt
write_scope=xin-gioi-thieu-voi-moi-nguoi-6/out/captions.srt
write_scope=.agents/reports/SRT-BACKFILL-1030.md
qc=for d in big-canvas-sample-9x16 day-la-minh-nhot-1-dop gemini-4-agron-vs-claude-fable so-sanh-suc-manh-giua-gemini test6-product-promo-9x16 xin-gioi-thieu-voi-moi-nguoi-4 xin-gioi-thieu-voi-moi-nguoi-5 xin-gioi-thieu-voi-moi-nguoi-6; do test -s "$d/out/captions.srt" || { echo "MISSING $d"; exit 1; }; python3 tools/srt-qc.py "$d/out/captions.srt" --video "$d/out/master-9x16.mp4" >/dev/null || { echo "QC FAIL $d"; exit 1; }; done
-->

## Mục tiêu
Mỗi project trong danh sách có `out/captions.srt` đúng lời thoại, đúng timing thật (lấy từ `data/align/*.json`), và pass `tools/srt-qc.py` khi so với `out/master-9x16.mp4`.

## Input
- Align có sẵn: `<project>/data/align/s01-*.json … s08-*.json` (mỗi file: `{"from": <sec>, "to": <sec>, "words": [{"t","s","e"}, …]}`; `s/e` là giây tuyệt đối trong video).
- Video tham chiếu: `<project>/out/master-9x16.mp4`.
- QC sẵn có: `tools/srt-qc.py` (đọc docstring để biết giới hạn).

## Việc phải làm
1. Viết `tools/srt-from-align.py`:
   - Đọc `data/align/s*.json` (bỏ `_take-*`, `take-*`), sort theo `from`, flatten words.
   - Chia cue 2–5 từ; cắt cue khi gặp dấu câu (`. , ! ? … :`) hoặc gap giữa 2 từ > 0.5s hoặc vượt 42 ký tự.
   - Mỗi cue 1 dòng (chỉ xuống 2 dòng nếu buộc, mỗi dòng ≤ 20 ký tự), min duration 0.8s, cue sau start ≥ cue trước end + 0.04s, không vượt quá `to` của scene cuối.
   - Xuất SRT chuẩn `HH:MM:SS,mmm --> HH:MM:SS,mmm`, UTF-8, LF, không BOM.
2. Chạy generator cho 8 project trong `write_scope`, ghi `out/captions.srt`.
3. QC từng file: `python3 tools/srt-qc.py <srt> --video <mp4>` — phải exit 0 (WARN chấp nhận, ERROR thì sửa).
4. Tuỳ chọn nếu còn thời gian (< 20 phút): 3 project có audio nhưng chưa có align (`explainer-ai-music-license-9x16`, `shinhan-mylife-9x16`, `test5-explainer-9x16`) — tách audio bằng ffmpeg, chạy `/opt/homebrew/bin/whisper --model small --word_timestamps True` để lấy word timing, rồi dùng cùng generator. KHÔNG bịa timing; nếu ASR hỏng thì ghi rõ trong báo cáo và bỏ qua (không tính vào acceptance).
5. Viết `.agents/reports/SRT-BACKFILL-1030.md`: bảng `project | cues | duration | qc`, và lệnh tái lập.

## Acceptance (đo được)
- [ ] 8 file `out/captions.srt` tồn tại, mỗi file ≥ 20 cue; cue đầu `start < 2s`; cue cuối `end ≥ 90%` duration video.
- [ ] `srt-qc.py --video` exit 0 cho cả 8.
- [ ] Không sửa file nào ngoài `write_scope`; không re-render, không đụng mp4.
- [ ] Báo cáo có bảng + lệnh tái lập.

## Ràng buộc
- Không đụng `~/.claude/skills/**`, không cài package mới (dùng `whisper` có sẵn nếu cần).
- Không sửa nội dung lời thoại: caption phải là **đúng chữ trong align**, chỉ gộp/tách cụm.
- Thời gian tối đa: 45 phút.

## Báo cáo cần có
Tóm tắt; file đã ghi; QC (lệnh + kết quả); rủi ro; việc tiếp theo.
