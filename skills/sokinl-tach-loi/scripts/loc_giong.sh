#!/bin/bash
# Lọc tạp âm bằng HarmoChrono (lọc giọng, KHÔNG phải ASR).
# Dùng: bash loc_giong.sh <video|wav vào> <thư mục ra> [model, mặc định se_pro_48k]
# Ra: <ra>/goc48.wav (48 kHz mono, trích từ nguồn), <ra>/sach48.wav (đã lọc), <ra>/loc_giong.json (số đo lệch thời gian).
# Trọng số HarmoChrono: CC BY-NC-SA 4.0 -> chỉ dùng để NGHE/CHÉP LỜI nội bộ; tiếng đưa vào video vẫn lấy từ nguồn gốc.
set -euo pipefail
IN="$1"; OUT="$2"; MODEL="${3:-se_pro_48k}"
HC="${HARMOCHRONO_BIN:-$HOME/ext/harmochrono-venv/bin/harmochrono}"
PY="$(dirname "$HC")/python"
[ -x "$HC" ] || { echo "LOI: chưa cài HarmoChrono ($HC). Cài: python3.11 -m venv ~/ext/harmochrono-venv && ~/ext/harmochrono-venv/bin/pip install <clone HarmoChrono> scipy"; exit 2; }
mkdir -p "$OUT"
ffmpeg -v error -nostdin -y -i "$IN" -vn -ac 1 -ar 48000 "$OUT/goc48.wav"
"$HC" clean "$OUT/goc48.wav" "$OUT/sach48.wav" --model "$MODEL" 2>&1 | grep -v "unauthenticated" | tail -2
# kiểm lệch thời gian sạch so với gốc (mốc chữ đo trên bản sạch phải dùng được cho bản gốc)
"$PY" - "$OUT" "$MODEL" <<'PY'
import sys, json, numpy as np, soundfile as sf
out, model = sys.argv[1], sys.argv[2]
a, sr = sf.read(out + "/goc48.wav"); b, _ = sf.read(out + "/sach48.wav")
n = min(len(a), len(b)); win = sr * 20
res = []
for s in np.linspace(0, max(0, n - win - 1), 4).astype(int):
    x = a[s:s + win]; best = (-1.0, 0)
    for lag in range(-sr // 10, sr // 10 + 1, 24):
        if s + lag < 0 or s + lag + win > len(b):
            continue
        y = b[s + lag:s + lag + win]
        c = float(np.dot(x, y) / (np.linalg.norm(x) * np.linalg.norm(y) + 1e-9))
        if c > best[0]:
            best = (c, lag)
    res.append({"tai_s": round(s / sr, 1), "tuong_quan": round(best[0], 3), "lech_ms": round(best[1] / sr * 1000, 1)})
lech = max(abs(r["lech_ms"]) for r in res)
json.dump({"model": model, "do_lech": res, "lech_lon_nhat_ms": lech}, open(out + "/loc_giong.json", "w"), ensure_ascii=False, indent=1)
print("lệch thời gian lớn nhất %.1f ms" % lech)
if lech > 10:
    print("LOI: bản sạch lệch > 10 ms so với gốc, không dùng mốc của bản sạch"); sys.exit(3)
PY
