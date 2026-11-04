# facts.md — "VideoAgent: một câu lệnh ra cả video — nhưng có đáng?"

Mọi con số / ngày / tên hiện trên màn hình hoặc đọc trong video phải có một dòng ở đây.
Cột **Status**: `verified` = đã mở nguồn; `derived` = tính từ dòng khác; `illustrative` = số minh hoạ, phải ghi rõ trên màn hình.

| Claim (as shown) | Source and date | Status |
|---|---|---|
| 1.982 sao GitHub, license MIT | github.com/HKUDS/VideoAgent, 31/10/2026 | verified |
| Paper "VideoAgent", EMNLP 2026, HKUDS | repo description/README | verified |
| Cần GPU 8 GB | README mục Environment | verified |
| Cần 4 API key: Claude (bắt buộc cho graph router), GPT, Gemini, DeepSeek | README mục LLM Configuration | verified |
| 6 bộ model: CosyVoice, fish-speech, seed-vc, DiffSinger, Whisper large-v3-turbo, ImageBind | README Model Download | verified |
| Paper báo success rate workflow 0,95 | README mục Evaluation | verified |
| Lõi xử lý tiếng Trung (funasr, pypinyin, g2pM) | pyproject.toml | verified |
| Bản port beatcut: 88–140 BPM sai ≤0,1%, lệch nhịp 6–17 ms | test_beatcut.py + test_real.py, 31/10/2026 | verified (nội bộ) |
| ~2.000 sao GitHub | 1.982 làm tròn | derived |
| 2 vòng tự sửa | VideoAgent architecture, README | verified |
| 3 việc chính: hiểu video, dựng video, remake theo nhịp | README mục Capabilities / Overview | verified |
