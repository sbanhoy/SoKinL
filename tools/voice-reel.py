#!/usr/bin/env python3
"""voice-reel.py — dựng MỘT file nghe thử cho cả 25 giọng VieNeu (để anh nghe trên điện thoại).

Mỗi giọng: một câu nhãn do VieNeu "Hải Đăng" đọc ("Mai Anh, cho tech brief") rồi tới mẫu thật
của chính giọng đó. Thứ tự: các giọng ĐANG ĐƯỢC GÁN cho loại video trước, phần còn lại sau.

Dùng (phải chạy bằng python của venv VieNeu):
  ~/.agentvid/vieneu-env/bin/python tools/voice-reel.py            # -> out/voice-samples/nghe-thu-25-giong.mp3
  ~/.agentvid/vieneu-env/bin/python tools/voice-reel.py --out /tmp/x.mp3
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

WS = Path(__file__).resolve().parent.parent
SAMPLES = WS / "out" / "voice-samples"
VOICE_MAP = Path.home() / ".claude/skills/ds-tao-video/scripts/voice-map.json"
CATALOG = Path.home() / ".claude/skills/agentvid-motion-tech-brief-9x16/scripts/lib/vieneu-voices.json"
LABEL_VOICE = "Hải Đăng"
SR = 48000
GAP = 0.45


def ff(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def synth(text, out, tts):
    raw = out.with_suffix(".raw.wav")
    tts.save(tts.infer(text, voice=LABEL_VOICE), str(raw))
    ff("-i", str(raw), "-ar", str(SR), "-ac", "1", str(out))
    raw.unlink(missing_ok=True)
    return out


def silence(out, dur):
    ff("-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=mono", "-t", str(dur), str(out))
    return out


def norm(src, out):
    ff("-i", str(src), "-ar", str(SR), "-ac", "1",
       "-af", "loudnorm=I=-18:TP=-2:LRA=9", str(out))
    return out


def main():
    out = Path(sys.argv[sys.argv.index("--out") + 1]) if "--out" in sys.argv else \
        SAMPLES / "nghe-thu-25-giong.mp3"
    vmap = json.loads(VOICE_MAP.read_text("utf8"))
    catalog = {v["name"]: v for v in json.loads(CATALOG.read_text("utf8"))["voices"]}
    sample = {p.stem: p for p in SAMPLES.glob("*.wav")}
    if not sample:
        sys.exit(f"không thấy mẫu nào trong {SAMPLES}")

    # giọng -> danh sách loại video đang gán (theo đúng thứ tự trong voice-map.json)
    assigned = {}
    for prof, entry in (vmap.get("profiles") or {}).items():
        voice = entry if isinstance(entry, str) else entry.get("voice", "")
        if voice and not voice.startswith("(") and voice in sample:
            assigned.setdefault(voice, []).append(prof)

    used = [v for v in assigned if v in sample]
    rest = [v for v in sorted(sample) if v not in assigned]
    order = used + rest

    from vieneu import Vieneu
    tts = Vieneu()
    tmp = Path(tempfile.mkdtemp())
    parts = []

    intro = tmp / "00-intro.wav"
    synth("Nghe thử 25 giọng tiếng Việt của VieNeu. Mỗi giọng đọc cùng một câu. "
          "Phần đầu là những giọng đang được dùng cho video.", intro, tts)
    parts.append(intro)
    parts.append(silence(tmp / "g0.wav", 0.9))

    for i, voice in enumerate(order, 1):
        n = f"{i:02d}"
        label = tmp / f"{n}-label.wav"
        text = f"{i}. {voice}."
        if voice in assigned:
            text += " Cho " + ", ".join(assigned[voice]).replace("-", " ") + "."
        synth(text, label, tts)
        body = tmp / f"{n}-body.wav"
        norm(sample[voice], body)
        parts.append(label)
        parts.append(body)
        parts.append(silence(tmp / f"{n}-gap.wav", GAP))
        print(f"{i:>2}/25 {voice:<16} {'→ ' + ', '.join(assigned.get(voice, [])) if voice in assigned else ''}", flush=True)

    lst = tmp / "list.txt"
    lst.write_text("".join(f"file '{p}'\n" for p in parts), "utf8")
    out.parent.mkdir(parents=True, exist_ok=True)
    ff("-f", "concat", "-safe", "0", "-i", str(lst), "-ar", "44100", "-ac", "1",
       "-b:a", "96k", "-metadata", "title=25 giọng VieNeu — nghe thử", str(out))
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                "-of", "csv=p=0", str(out)], capture_output=True, text=True).stdout.strip())
    size = out.stat().st_size / 1e6
    print(f"\nXONG: {out}  ({dur/60:.1f} phút, {size:.1f} MB)")
    print(f"  {len(used)} giọng đang gán + {len(rest)} giọng còn lại = {len(order)}")


if __name__ == "__main__":
    main()
