#!/usr/bin/env python3
"""voice-qc.py — soi 25 mẫu giọng VieNeu bằng số đo, không cần tai người.

Đo mỗi file: độ dài, mức âm (RMS/peak, clip), tỉ lệ lặng, cao độ nền F0 (median + p10/p90)
rồi suy ra nam/nữ và so với nhãn trong `vieneu-voices.json`. Kèm kiểm tra bảng phân loại
`voice-map.json`: mỗi loại video trỏ tới giọng có tồn tại và có giới tính đúng như lý do ghi.

Dùng:
  python3 tools/voice-qc.py                       # bảng + cảnh báo
  python3 tools/voice-qc.py --json out/vqc.json   # lưu JSON để so lần sau
Thoát: 0 = không có cảnh báo cứng, 1 = có giọng lệch nhãn / thiếu file / âm hỏng.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

WS = Path(__file__).resolve().parent.parent
SAMPLES = WS / "out" / "voice-samples"
CATALOG = Path.home() / ".claude/skills/agentvid-motion-tech-brief-9x16/scripts/lib/vieneu-voices.json"
VOICE_MAP = Path.home() / ".claude/skills/ds-tao-video/scripts/voice-map.json"
SR = 16000
# cả 25 mẫu đọc CÙNG một câu (đã kiểm bằng whisper) -> độ dài/thời gian nói là tốc độ đọc so sánh được
SENTENCE = "Xin chào, đây là giọng đọc thử của Studio. Hôm nay chúng ta làm một video ngắn."


def probe(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "stream=sample_rate,channels",
         "-show_entries", "format=duration", "-of", "json", str(path)],
        capture_output=True, text=True, check=True).stdout
    j = json.loads(out)
    st = j["streams"][0]
    return int(st["sample_rate"]), int(st["channels"]), float(j["format"]["duration"])


def load(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def f0_track(x, sr=SR):
    """Cao độ nền theo khung: autocorrelation 40 ms / hop 10 ms, lọc khung vô thanh."""
    frame, hop = int(0.040 * sr), int(0.010 * sr)
    lag_min, lag_max = int(sr / 400), int(sr / 60)
    win = np.hanning(frame)
    f0 = []
    rms_all = []
    for start in range(0, max(len(x) - frame, 1), hop):
        seg = x[start:start + frame]
        if len(seg) < frame:
            break
        rms = float(np.sqrt(np.mean(seg ** 2)))
        rms_all.append(rms)
        if rms < 0.01:  # khung lặng
            continue
        seg = (seg - seg.mean()) * win
        ac = np.correlate(seg, seg, "full")[frame - 1:]
        ac = ac / (ac[0] + 1e-12)
        band = ac[lag_min:lag_max]
        if not len(band):
            continue
        i = int(np.argmax(band))
        if band[i] < 0.30:  # không đủ tuần hoàn -> coi là vô thanh
            continue
        lag = float(lag_min + i)
        if 0 < i < len(band) - 1:  # nội suy parabol cho mịn
            a, b, c = band[i - 1], band[i], band[i + 1]
            den = a - 2 * b + c
            if abs(den) > 1e-12:
                lag += 0.5 * (a - c) / den
        if lag > 0:
            f0.append(sr / lag)
    return np.array(f0), np.array(rms_all)


def gender_of(f0):
    if not len(f0):
        return "?", None
    m = float(np.median(f0))
    if m < 150:
        return "male", m
    if m > 175:
        return "female", m
    return "?", m


def analyse(path):
    sr, ch, dur = probe(path)
    x = load(path)
    if not len(x):
        return {"error": "không đọc được mẫu âm"}
    rms = float(np.sqrt(np.mean(x ** 2)))
    peak = float(np.max(np.abs(x)))
    clip = int(np.sum(np.abs(x) >= 0.999))
    f0, rms_frames = f0_track(x)
    g, m = gender_of(f0)
    silent = float(np.mean(rms_frames < 0.01)) if len(rms_frames) else 1.0
    speech = max(dur * (1 - silent), 0.1)
    return {
        "chars_per_sec": round(len(SENTENCE) / speech, 1),
        "duration": round(dur, 2),
        "sr": sr,
        "channels": ch,
        "rms_dbfs": round(20 * np.log10(rms + 1e-12), 1),
        "peak_dbfs": round(20 * np.log10(peak + 1e-12), 1),
        "clip_samples": clip,
        "silence_ratio": round(silent, 2),
        "voiced_frames": int(len(f0)),
        "f0_median": round(m, 1) if m else None,
        "f0_p10": round(float(np.percentile(f0, 10)), 1) if len(f0) else None,
        "f0_p90": round(float(np.percentile(f0, 90)), 1) if len(f0) else None,
        "measured_gender": g,
    }


def main():
    json_out = None
    if "--json" in sys.argv:
        json_out = Path(sys.argv[sys.argv.index("--json") + 1])

    catalog = {v["name"]: v for v in json.loads(CATALOG.read_text("utf8"))["voices"]}
    vmap = json.loads(VOICE_MAP.read_text("utf8"))
    files = sorted(p for p in SAMPLES.glob("*.wav"))
    if not files:
        print(f"Không thấy mẫu nào trong {SAMPLES}")
        return 1

    rows, problems = [], []
    for f in files:
        name = f.stem
        try:
            r = analyse(f)
        except subprocess.CalledProcessError as e:
            problems.append(f"{name}: ffmpeg lỗi ({e})")
            continue
        cat = catalog.get(name, {})
        claimed = cat.get("gender", "?")
        r.update({"voice": name, "claimed_gender": claimed,
                  "region": cat.get("region", "?"), "style": cat.get("style", "?")})
        # cảnh báo cứng: lệch nhãn giới tính, âm hỏng, clip, quá ngắn
        if r["measured_gender"] not in ("?", claimed):
            problems.append(f"{name}: nhãn '{claimed}' nhưng đo ra '{r['measured_gender']}' (F0 {r['f0_median']} Hz)")
        if r["duration"] < 1.0:
            problems.append(f"{name}: quá ngắn ({r['duration']} s)")
        if r["silence_ratio"] > 0.6:
            problems.append(f"{name}: {int(r['silence_ratio']*100)}% là lặng")
        if r["clip_samples"] > 0:
            problems.append(f"{name}: {r['clip_samples']} mẫu bị clip")
        if r["peak_dbfs"] > -0.5:
            problems.append(f"{name}: đỉnh {r['peak_dbfs']} dBFS — sát trần, dễ vỡ tiếng")

        rows.append(r)

    # tốc độ đọc: cả 25 mẫu cùng một câu -> so với trung vị của nhóm, lệch >25% mới đáng nói
    if rows:
        med = float(np.median([r["chars_per_sec"] for r in rows]))
        for r in rows:
            d = (r["chars_per_sec"] - med) / med
            if d > 0.25:
                problems.append(f"{r['voice']}: đọc nhanh hơn nhóm {int(d*100)}% ({r['chars_per_sec']} ký tự/giây)")
            elif d < -0.25:
                problems.append(f"{r['voice']}: đọc chậm hơn nhóm {int(-d*100)}% ({r['chars_per_sec']} ký tự/giây)")

    # bảng phân loại: giọng có tồn tại, và có đúng giới tính như lý do ghi không
    by_name = {r["voice"]: r for r in rows}
    map_issues = []
    for prof, entry in (vmap.get("profiles") or {}).items():
        voice = entry if isinstance(entry, str) else entry.get("voice", "")
        why = "" if isinstance(entry, str) else (entry.get("why") or "")
        if not voice or voice.startswith("("):
            continue
        if voice not in by_name:
            map_issues.append(f"{prof}: giọng '{voice}' không có trong 25 mẫu")
            continue
        want = "female" if "nữ" in why.lower() else ("male" if "nam" in why.lower() else None)
        got = by_name[voice]["measured_gender"]
        if want and got != "?" and want != got:
            map_issues.append(f"{prof}: lý do ghi '{why[:28]}…' nhưng '{voice}' đo ra {got} (F0 {by_name[voice]['f0_median']} Hz)")

    print(f"SOI {len(rows)} MẪU GIỌNG — out/voice-samples/  (F0: <150 nam · >175 nữ · ở giữa: chưa chắc; tốc: ký tự/giây)")
    print(f"{'giọng':<16}{'nhãn':<7}{'đo':<7}{'F0':>7}{'p10':>7}{'p90':>7}{'dài':>7}{'tốc':>6}{'RMS':>7}{'lặng':>7}")
    for r in rows:
        flag = "" if r["measured_gender"] in ("?", r["claimed_gender"]) else "  ← LỆCH"
        print(f"{r['voice']:<16}{r['claimed_gender']:<7}{r['measured_gender']:<7}"
              f"{r['f0_median'] or 0:>7.0f}{(r['f0_p10'] or 0):>7.0f}{(r['f0_p90'] or 0):>7.0f}"
              f"{r['duration']:>7.1f}s{r['chars_per_sec']:>6.1f}{r['rms_dbfs']:>7.1f}{int(r['silence_ratio']*100):>6}%{flag}")

    if problems:
        print("\nCẢNH BÁO (âm thanh / nhãn):")
        for p in problems:
            print("  ! " + p)
    if map_issues:
        print("\nBẢNG PHÂN LOẠI (voice-map.json) có chỗ đáng soi:")
        for p in map_issues:
            print("  ? " + p)
    if not problems and not map_issues:
        print("\nKhông có cảnh báo: nhãn giới tính khớp số đo, âm sạch, bảng phân loại nhất quán.")

    if json_out:
        json_out.parent.mkdir(parents=True, exist_ok=True)
        json_out.write_text(json.dumps({"schema": "studio.voice-qc/1", "rows": rows,
                                        "problems": problems, "map_issues": map_issues},
                                       ensure_ascii=False, indent=1), "utf8")
        print(f"\nJSON: {json_out}")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
