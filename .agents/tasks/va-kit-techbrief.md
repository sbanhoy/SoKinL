<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=45
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
approved_at=2026-10-31T16:35+07:00
write_scope=video-videoagent-kit-9x16/**
write_scope=sokinl-ai/web/media/va-kit**
qc=test -s video-videoagent-kit-9x16/out/master-9x16.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 video-videoagent-kit-9x16/out/master-9x16.mp4 | grep -q '^1080,1920$'
-->

# Task: dựng tech-brief 75–85s về HKUDS/VideoAgent bằng kit HyperFrames

## Mục tiêu
Video 9:16 1080x1920, 75–85s, look "night-teal", tiếng Việt, về repo HKUDS/VideoAgent.
Dùng skill `~/.claude/skills/agentvid-motion-tech-brief-9x16` và pipeline của nó.

## Cách nhanh nhất (bắt buộc dùng)
Project mẫu đã render thành công: `tech-brief-wifi7-9x16/` (86s, cùng kit).
1. `cp -R tech-brief-wifi7-9x16 video-videoagent-kit-9x16` rồi `cd video-videoagent-kit-9x16`.
2. Xoá artifact cũ: `rm -rf renders snapshots out/* data/align/*` (giữ scripts, styles, runtime, fonts.css, hyperframes.json, brand.json).
3. Viết lại **data/facts.md, data/script.json, data/storyboard.json, data/cues.json, data/timeline-config.json**.
   Schema mẫu: `data/*.example.vi.json` trong cùng project. Mỗi scene storyboard ứng 1 line script.
4. `export GEMINI_API_KEY=$(grep -h '^export GEMINI_API_KEY' ~/.zshrc | sed 's/.*=//;s/"//g')`
   (KHÔNG in key ra output). Voice: dùng provider gemini nếu `generate-voiceover.mjs` hỗ trợ, không thì vieneu.
5. Chạy đúng thứ tự, mỗi bước xem exit code:
   ```
   node scripts/generate-voiceover.mjs
   node scripts/align-voiceover.mjs        # không có SONIOX_API_KEY -> auto fallback local/estimate, cứ chạy
   node scripts/compose-calm-bed.mjs
   node scripts/build-timeline.mjs --stems
   node scripts/snapshot-scenes.mjs
   npx --yes hyperframes@0.8.75 check
   node scripts/render-and-verify.mjs --social
   ```
6. Copy `renders/*.mp4` → `out/master-9x16.mp4` (bản social → `out/master-9x16-social.mp4`).

## Nội dung (10 cảnh, ~8 giây/cảnh)
1. Hook: một câu lệnh ra cả video — nhưng có đáng? (`title`)
2. Dựng video thủ công: cắt, ghép, phụ đề, nhạc — hàng giờ (`stack`)
3. Cách cũ: template + kéo thả, vẫn phải tự ráp (`compare`)
4. Repo 2.000 sao, MIT, paper EMNLP 2026 (`stat`)
5. Nó làm 3 việc: hiểu video, dựng video, remake (meme/MV theo nhịp) (`tree`)
6. Cơ chế: ý định → graph router → chọn tool → tự sửa 2 vòng, paper báo 0,95 (`flow`)
7. Bằng chứng: bản port của mình cắt đúng beat, lệch 6–17 ms (`bars` hoặc `stat`)
8. Giới hạn: cần GPU 8 GB và 4 API key trả tiền (`stat`, verdict "Không rẻ")
9. Nên làm gì: lấy ý tưởng (tool registry + beat-cut), đừng bê nguyên (`compare`)
10. Outro: "Anh muốn thử dựng video nào bằng nó?" (`outro: true`)

## Facts (mọi số trên màn hình phải nằm ở đây; chép vào data/facts.md kèm nguồn)
| claim | nguồn | trạng thái |
|---|---|---|
| 1.982 sao GitHub, license MIT | github.com/HKUDS/VideoAgent, 31/10/2026 | verified |
| Paper "VideoAgent", EMNLP 2026, HKUDS | repo description/README | verified |
| Cần GPU 8 GB | README mục Environment | verified |
| Cần 4 API key: Claude (bắt buộc cho graph router), GPT, Gemini, DeepSeek | README mục LLM Configuration | verified |
| 6 bộ model: CosyVoice, fish-speech, seed-vc, DiffSinger, Whisper large-v3-turbo, ImageBind | README Model Download | verified |
| Paper báo success rate workflow 0,95 | README mục Evaluation | verified |
| Lõi xử lý tiếng Trung (funasr, pypinyin, g2pM) | pyproject.toml | verified |
| Bản port beatcut: 88–140 BPM sai ≤0,1%, lệch nhịp 6–17 ms | test_beatcut.py + test_real.py, 31/10/2026 | verified (nội bộ) |

## Ràng buộc
- Không bịa số/nguồn. Không dùng logo/ảnh của brand khác.
- Không chạy 2 render song song. Không đụng project khác ngoài `video-videoagent-kit-9x16/`.
- Không in API key ra output/log.
- Bí quá 2 lần thử ở 1 bước: dừng, ghi lỗi cụ thể vào RESULT.md.

## Xong khi
- `out/master-9x16.mp4` tồn tại, 1080x1920, 30fps, 75–85s, −14 LUFS (±1), 0 frame đen.
- `out/qc-report.txt` ghi số đo thật (đừng chép lời).
- Copy sang `sokinl-ai/web/media/va-kit.mp4` + `va-kit-poster.jpg`.
- RESULT.md ≤ 40 dòng: số đo, cảnh nào lệch, lỗi còn lại.
