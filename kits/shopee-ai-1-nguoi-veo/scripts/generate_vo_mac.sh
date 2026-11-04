#!/usr/bin/env bash
# generate_vo_mac.sh — Tạo toàn bộ giọng đọc Tiếng Việt (Voiceover) cho 6 phân cảnh Shopee 45s
# Tự động ưu tiên VieNeu-TTS (Thanh Bình / Hải Đăng) nếu đã cài, hoặc fallback sang giọng Linh (vi_VN) có sẵn trên macOS.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p out/audio

VIENEU_PY="${AGENTVID_HOME:-$HOME/.agentvid}/vieneu-env/bin/python"

cat > out/audio/vo_jobs.json << 'EOF'
[
  {
    "id": "01-hook",
    "text": "Tự vận hành một gian hàng Shopee 60 đơn một ngày mà không thuê nhân viên. Trong 40 giây tới mình chỉ anh cách giao 3 việc ngốn thời gian nhất cho AI.",
    "out": "out/audio/vo-01-hook.wav"
  },
  {
    "id": "02-photoroom",
    "text": "Đầu tiên là khâu làm ảnh đăng sản phẩm. Thay vì tốn 2 triệu thuê studio chụp mẫu mới, anh lấy điện thoại chụp đại trên bàn làm việc rồi quăng vào Photoroom, bấm nút Instant Backgrounds, tức là tạo nền tự động. Nhưng ảnh đẹp mà khách bấm vào đọc mô tả thấy chán thì họ vẫn thoát ra.",
    "out": "out/audio/vo-02-photoroom.wav"
  },
  {
    "id": "03-claude",
    "text": "Đừng tự ngồi rặn chữ nữa. Anh qua thẳng gian hàng đối thủ, gom 20 cái đánh giá 1 sao và 2 sao khách đang chê họ đưa cho con Claude. Bảo nó viết lại tiêu đề và mô tả sản phẩm xoáy đúng vào chỗ khách đang bức xúc đó, mất đúng 1 phút cho 1 mã hàng.",
    "out": "out/audio/vo-03-claude.wav"
  },
  {
    "id": "04-chat",
    "text": "Nhiều anh sợ dùng AI trả lời khách trên Shopee nghe như cái máy, khách đọc xong chạy mất. Mẹo là anh chỉ cần copy 30 đoạn chat mà chính anh đã chốt đơn thành công trước giờ nạp cho nó học theo, khách nhắn hỏi size lúc 1 giờ sáng nó vẫn tư vấn y hệt giọng anh đang thức.",
    "out": "out/audio/vo-04-chat.wav"
  },
  {
    "id": "05-cost",
    "text": "Thay vì mỗi tháng gồng 15 triệu trả lương nhân viên thiết kế với trực chat khi shop mới lời mỏng, tổng chi phí nuôi dàn nhân sự ngầm này chưa tới 480 nghìn một tháng.",
    "out": "out/audio/vo-05-cost.wav"
  },
  {
    "id": "06-printer",
    "text": "Sáng dậy việc duy nhất của anh là bấm in phiếu gửi hàng, đóng thùng giao cho bưu tá rồi đi uống cà phê thôi.",
    "out": "out/audio/vo-06-printer.wav"
  }
]
EOF

if [[ -x "$VIENEU_PY" ]] && "$VIENEU_PY" -c "import vieneu" >/dev/null 2>&1; then
  echo "🎙️ Đang tạo giọng đọc bằng VieNeu-TTS (giọng Hải Đăng)..."
  "$VIENEU_PY" ../chom-chom-long-khanh-45k-kg/scripts/tts-vieneu-batch.py out/audio/vo_jobs.json --voice "Hải Đăng"
else
  echo "🎙️ Đang tạo giọng đọc bằng macOS Vietnamese Neural TTS (giọng Linh - vi_VN, tốc độ 195 wpm)..."
  python3 - << 'PYEOF'
import json, subprocess, pathlib

jobs = json.loads(pathlib.Path("out/audio/vo_jobs.json").read_text(encoding="utf-8"))
for job in jobs:
    aiff_path = job["out"].replace(".wav", ".aiff")
    wav_path = job["out"]
    subprocess.run(["say", "-v", "Linh", "-r", "195", "-o", aiff_path, job["text"]], check=True)
    subprocess.run([
        "/opt/homebrew/bin/ffmpeg", "-y", "-v", "error",
        "-i", aiff_path, "-ar", "48000", "-ac", "2", wav_path
    ], check=True)
    pathlib.Path(aiff_path).unlink(missing_ok=True)
    dur = subprocess.check_output([
        "/opt/homebrew/bin/ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", wav_path
    ], text=True).strip()
    print(f"  ✓ {wav_path} ({float(dur):.2f}s)")
PYEOF
fi

# Nối toàn bộ 6 đoạn VO với khoảng nghỉ tự nhiên 0.22s giữa các phân cảnh
/opt/homebrew/bin/ffmpeg -y -v error \
  -i out/audio/vo-01-hook.wav \
  -i out/audio/vo-02-photoroom.wav \
  -i out/audio/vo-03-claude.wav \
  -i out/audio/vo-04-chat.wav \
  -i out/audio/vo-05-cost.wav \
  -i out/audio/vo-06-printer.wav \
  -filter_complex "\
[0:a]apad=pad_dur=0.20[a0];\
[1:a]apad=pad_dur=0.20[a1];\
[2:a]apad=pad_dur=0.20[a2];\
[3:a]apad=pad_dur=0.20[a3];\
[4:a]apad=pad_dur=0.20[a4];\
[5:a]apad=pad_dur=0.30[a5];\
[a0][a1][a2][a3][a4][a5]concat=n=6:v=0:a=1[vo_full]" \
  -map "[vo_full]" -ar 48000 -ac 2 out/audio/vo-full.wav

echo "✅ Đã xuất file giọng đọc đầy đủ: out/audio/vo-full.wav"
