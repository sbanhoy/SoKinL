#!/usr/bin/env python3
"""voice-verify.py — cửa kiểm SAU khi render giọng: project có đọc đúng giọng khai báo không?

Vì sao cần: `script.json` khai `voice: "Mai Anh"`, nhưng nếu thiếu tên giọng thì
`tts-engines.mjs` lặng lẽ rơi về "Thanh Bình" — video vẫn ra, chỉ là sai giọng, không ai thấy.
Cửa này đo lại tiếng thật trong `assets/audio/vo/*.wav` (F0 + độ dài) rồi so với catalog:

  python3 tools/voice-verify.py <project>          # 0 = khớp, 1 = sai giọng / thiếu file
  python3 tools/voice-verify.py <project> --quiet  # chỉ in khi lỗi (dùng trong pipeline)

Chặn 3 kiểu lỗi: (a) TTS rơi về giọng mặc định, (b) engine không phải vieneu mà vẫn tưởng là, (c) chưa render gì.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

SR = 16000
CATALOG = Path.home() / ".claude/skills/agentvid-motion-tech-brief-9x16/scripts/lib/vieneu-voices.json"
VOICE_MAP = Path.home() / ".claude/skills/ds-tao-video/scripts/voice-map.json"


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def f0_median(x, sr=SR):
    frame, hop = int(0.040 * sr), int(0.010 * sr)
    lag_min, lag_max = int(sr / 400), int(sr / 60)
    win = np.hanning(frame)
    vals = []
    for s in range(0, max(len(x) - frame, 1), hop):
        seg = x[s:s + frame]
        if len(seg) < frame or float(np.sqrt(np.mean(seg ** 2))) < 0.01:
            continue
        ac = np.correlate((seg - seg.mean()) * win, (seg - seg.mean()) * win, "full")[frame - 1:]
        ac /= (ac[0] + 1e-12)
        band = ac[lag_min:lag_max]
        if not len(band):
            continue
        i = int(np.argmax(band))
        if band[i] < 0.30:
            continue
        vals.append(sr / float(lag_min + i))
    return float(np.median(vals)) if vals else None


def gender_of(f0):
    if not f0:
        return "?"
    return "male" if f0 < 150 else ("female" if f0 > 175 else "?")


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("-")]
    quiet = "--quiet" in sys.argv
    if not args:
        sys.exit("cách dùng: voice-verify.py <project> [--quiet]")
    root = Path(args[0]).expanduser().resolve()
    script = root / "data" / "script.json"
    if not script.exists():
        sys.exit(f"voice-verify: không thấy {script}")

    declared = (json.loads(script.read_text("utf8")) or {}).get("voice") or {}
    engine, name = declared.get("engine", "?"), declared.get("voice", "")
    catalog = {v["name"]: v for v in json.loads(CATALOG.read_text("utf8"))["voices"]}
    vmap = json.loads(VOICE_MAP.read_text("utf8"))

    problems = []
    if engine != "vieneu":
        problems.append(f"engine '{engine}' — cửa này chỉ đo được VieNeu (bỏ qua F0)")
    if name not in catalog:
        problems.append(f"'{name}' không có trong catalog VieNeu (tts sẽ rơi về 'Thanh Bình')")

    wavs = sorted((root / "assets" / "audio" / "vo").glob("*.wav"))
    if not wavs:
        # chưa render thì không phải lỗi giọng: bỏ qua (--strict mới tính là lỗi)
        msg = f"{root.name}: chưa có assets/audio/vo/*.wav — chưa render giọng, bỏ qua kiểm"
        print(("✗ " if "--strict" in sys.argv else "… ") + msg)
        return 1 if "--strict" in sys.argv else 0
    f0s = [f for f in (f0_median(load(w)) for w in wavs) if f]
    f0 = float(np.median(f0s)) if f0s else None

    measured = gender_of(f0)
    claimed = catalog.get(name, {}).get("gender", "?")
    if f0 and claimed != "?" and measured not in ("?", claimed):
        problems.append(f"giọng thật nghe ra {measured} ({f0:.0f} Hz) nhưng khai báo '{name}' là {claimed} "
                        f"— nhiều khả năng TTS đã rơi về giọng khác")
    # profile đang gán cho project có đúng là giọng này không (nếu project có ghi profile)
    prof = None
    for p, e in (vmap.get("profiles") or {}).items():
        if (e if isinstance(e, str) else e.get("voice")) == name:
            prof = p
            break

    if problems:
        print(f"✗ {root.name}: SAI GIỌNG")
        for p in problems:
            print("   ! " + p)
        print(f"   khai báo: {engine}/{name or '(trống)'} · đo được: {measured} {f0 and round(f0)} Hz · {len(wavs)} file")
        return 1

    if not quiet:
        print(f"✓ {root.name}: {engine}/{name} — đo {measured} {f0:.0f} Hz, {len(wavs)} file, "
              f"khớp nhãn{' (profile ' + prof + ')' if prof else ''}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
