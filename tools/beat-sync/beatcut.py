#!/usr/bin/env python3
"""beatcut — tìm nhịp nhạc và sinh điểm cắt video (port từ ý tưởng
RhythmDetector của HKUDS/VideoAgent, viết lại bằng numpy+scipy để chạy
trên Mac arm64 với 0 dependency nặng / 0 model).

Ý tưởng gốc: environment/roles/vid_rhythm/rhythm_detector.py (librosa).
Bản này: decode bằng ffmpeg -> onset strength (spectral flux) -> ước lượng
tempo (autocorrelation) -> phase + beat grid -> lọc min-gap -> snap về frame.

Ví dụ:
  python3 tools/beat-sync/beatcut.py music-lib/moods/comic-hype.mp3
  python3 tools/beat-sync/beatcut.py in.mp3 --bpm 128 --min-cut 1.0 --fps 30
  python3 tools/beat-sync/beatcut.py in.mp3 --emit-ffmpeg out/beatcut.sh
"""

from __future__ import annotations

import argparse
import json
import math
import os
import shutil
import subprocess
import sys
import tempfile
import wave

import numpy as np

SR = 22050
FRAME = 2048
HOP = 512

MIN_BPM, MAX_BPM = 55.0, 200.0


# ---------------------------------------------------------------- audio io
def decode_mono(path: str, sr: int = SR, limit: float | None = None) -> np.ndarray:
    """ffmpeg -> wav mono float32 numpy. Không cần soundfile/librosa."""
    if not os.path.exists(path):
        raise FileNotFoundError(path)
    if not shutil.which("ffmpeg"):
        raise RuntimeError("ffmpeg không có trong PATH")
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, "a.wav")
        cmd = ["ffmpeg", "-v", "error", "-y", "-i", path,
               "-ac", "1", "-ar", str(sr), "-f", "wav", wav]
        if limit:
            cmd[4:4] = ["-t", str(limit)]
        subprocess.run(cmd, check=True)
        with wave.open(wav, "rb") as w:
            data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
    return data.astype(np.float32) / 32768.0


# ---------------------------------------------------------------- analysis
def onset_envelope(y: np.ndarray, frame: int = FRAME, hop: int = HOP) -> np.ndarray:
    """Spectral flux (nửa sóng dương), chuẩn hoá theo median -> float array."""
    if y.size < frame * 2:
        return np.zeros(0, dtype=np.float32)
    n = 1 + (y.size - frame) // hop
    idx = np.arange(frame)[None, :] + hop * np.arange(n)[:, None]
    frames = y[idx] * np.hanning(frame)[None, :]
    mag = np.abs(np.fft.rfft(frames, axis=1))
    # nén log để bớt lệch giữa nhạc to/nhạc nhỏ
    mag = np.log1p(10.0 * mag)
    flux = np.diff(mag, axis=0)
    flux = np.maximum(flux, 0.0).sum(axis=1)
    flux = np.concatenate([[0.0], flux])
    # làm mượt nhẹ + chuẩn hoá
    if flux.size >= 3:
        kernel = np.array([0.25, 0.5, 0.25])
        flux = np.convolve(flux, kernel, mode="same")
    med = float(np.median(flux))
    mad = float(np.median(np.abs(flux - med)))
    if mad > 1e-9:
        flux = (flux - med) / (mad * 1.4826)
    flux = np.maximum(flux, 0.0)
    return flux.astype(np.float32)


def _snapped(env: np.ndarray, tol_sec: float, fps: float) -> np.ndarray:
    """Đỉnh onset gần nhất trong cửa sổ ±tol (sliding max)."""
    w = max(1, int(round(tol_sec * fps)))
    from scipy.ndimage import maximum_filter1d
    return maximum_filter1d(env, size=2 * w + 1, mode="nearest")


def _grid(env_snap: np.ndarray, period: float) -> tuple[float, int]:
    """Quét pha cho 1 chu kỳ (frame), trả (score trung bình, offset frame)."""
    n = env_snap.size
    best_score, best_off = -1.0, 0
    for off in range(max(1, int(math.ceil(period)))):
        idx = np.round(off + period * np.arange(0, int((n - off) / period) + 1)).astype(int)
        idx = idx[idx < n]
        if idx.size < 2:
            continue
        score = float(env_snap[idx].mean())
        if score > best_score:
            best_score, best_off = score, off
    return best_score, best_off


def estimate_tempo(env: np.ndarray, hop: int = HOP, sr: int = SR,
                   lo: float = MIN_BPM, hi: float = MAX_BPM) -> tuple[float, float, list[dict]]:
    """Ước lượng BPM: autocorrelation lấy ứng viên -> comb filter chấm điểm.

    Vì sao không dùng thẳng đỉnh autocorrelation: bản gốc (librosa) hay bị
    lỗi quãng tám (120 -> 60). Ở đây lấy các đỉnh ac làm *ứng viên* (kèm
    1/2x, 2x), rồi chấm bằng độ khớp lưới beat + ưu tiên dải 75–170 BPM.
    """
    if env.size < 16:
        return 0.0, 0.0, []
    fps = sr / hop
    x = env - env.mean()
    ac = np.correlate(x, x, mode="full")[x.size - 1:]
    ac = ac / (abs(float(ac[0])) + 1e-9)
    lag_lo = max(2, int(fps * 60.0 / hi))
    lag_hi = min(int(fps * 60.0 / max(lo, 1.0)) + 1, ac.size - 2)
    if lag_hi <= lag_lo + 1:
        return 0.0, 0.0, []
    seg = ac[lag_lo:lag_hi]
    if seg.max() <= 0:
        return 0.0, 0.0, []

    # 1) ứng viên: đỉnh cục bộ của ac
    cand: list[float] = []
    thr = 0.25 * float(seg.max())
    for i in range(1, seg.size - 1):
        if seg[i] >= seg[i - 1] and seg[i] >= seg[i + 1] and seg[i] > thr:
            lag = lag_lo + i
            a, b, c = seg[i - 1], seg[i], seg[i + 1]
            den = a - 2 * b + c
            if abs(den) > 1e-9:
                lag += 0.5 * (a - c) / den
            cand.append(60.0 * fps / max(lag, 1e-9))
    if not cand:
        cand = [60.0 * fps / (lag_lo + int(np.argmax(seg)))]
    for b in list(cand):
        for f in (0.5, 2.0):
            v = b * f
            if lo <= v <= hi:
                cand.append(v)
    # gộp ứng viên gần nhau (<0.7 BPM) để không lặp 1 nhịp thành 2 dòng
    merged: list[float] = []
    for b in sorted(cand):
        b = round(b, 2)
        if lo <= b <= hi and (not merged or b - merged[-1] > 0.7):
            merged.append(b)
    cand = merged

    # 2) chấm điểm bằng lưới beat (mean đỉnh onset rơi đúng lưới)
    snap = _snapped(env, 0.07, fps)
    scores: list[tuple[float, float]] = []
    for b in cand:
        period = 60.0 * fps / b
        if period < 1.0 or period > snap.size:
            continue
        sc, _ = _grid(snap, period)
        if not (75.0 <= b <= 170.0):
            sc *= 0.96          # nhẹ thôi: đủ để phá hoà 60 vs 120
        scores.append((sc, b))
    if not scores:
        return 0.0, 0.0, []
    scores.sort(reverse=True)
    best_sc, best_bpm = scores[0]
    # 3) tinh chỉnh quanh ứng viên tốt nhất
    for b in np.arange(max(lo, best_bpm - 1.5), min(hi, best_bpm + 1.5) + 1e-9, 0.05):
        period = 60.0 * fps / float(b)
        if period < 1.0 or period > snap.size:
            continue
        sc, _ = _grid(snap, period)
        if not (75.0 <= b <= 170.0):
            sc *= 0.96
        if sc > best_sc:
            best_sc, best_bpm = sc, float(b)
    second = scores[1][0] if len(scores) > 1 else 1e-9
    conf = best_sc / (second + 1e-9)
    top = [{"bpm": round(b, 1), "score": round(sc, 1)} for sc, b in scores[:3]]
    return float(best_bpm), float(min(conf, 9.99)), top


def beat_grid(env: np.ndarray, bpm: float, hop: int = HOP, sr: int = SR,
              tol: float = 0.08) -> list[float]:
    """Chọn pha tốt nhất cho lưới BPM, rồi bắt beat tại đỉnh onset gần lưới (±tol)."""
    if env.size < 4 or bpm <= 0:
        return []
    fps = sr / hop
    period = 60.0 * fps / bpm
    if period < 1.0:
        return []
    n = env.size
    snap = _snapped(env, tol, fps)
    _, best_off = _grid(snap, period)

    beats: list[float] = []
    k = 0
    while best_off + k * period < n:
        i = int(round(best_off + k * period))
        w = max(1, int(round(tol * fps)))
        lo, hi = max(0, i - w), min(n, i + w + 1)
        j = lo + int(np.argmax(env[lo:hi])) if hi > lo else i
        # frame j phủ [j*hop, j*hop+FRAME) -> onset nằm đâu đó trong frame,
        # lấy tâm frame làm mốc thô; refine_onsets sẽ bắt chính xác sample.
        beats.append(round((j * hop + FRAME / 2) / sr, 4))
        k += 1
    return beats


def refine_onsets(y: np.ndarray, times: list[float], sr: int = SR,
                  radius: float = 0.12, max_shift: float = 0.045) -> list[float]:
    """Tinh chỉnh mốc beat về đúng điểm tấn công của transient (sample-level).

    Onset envelope chạy hop 512 (~23 ms) nên beat bị lệch tới nửa hop + đuôi
    cửa sổ. Ở đây soi lại waveform trong ±radius quanh mốc thô và lấy chỗ
    năng lượng bắt đầu tăng — cắt đúng chỗ tai nghe thấy nhịp.
    """
    if not times:
        return []
    out: list[float] = []
    k = max(1, int(0.001 * sr))
    kern = np.ones(k, dtype=np.float32) / k
    for t in times:
        a = max(0, int((t - radius) * sr))
        b = min(y.size, int((t + radius) * sr))
        if b - a < 4 * k:
            out.append(t)
            continue
        seg = y[a:b].astype(np.float32)
        e = np.sqrt(np.convolve(seg * seg, kern, mode="same"))
        d = np.diff(e)
        d[d < 0] = 0.0
        if d.size == 0 or d.max() <= 0:
            out.append(t)
            continue
        # đỉnh biến thiên mạnh nhất, rồi lùi về chỗ bắt đầu tấn công
        peak = int(np.argmax(d))
        thr = 0.25 * float(d[peak])
        idx = peak
        while idx > 0 and d[idx - 1] > thr:
            idx -= 1
        t2 = a / sr + idx / sr
        # nhạc dày (16th) dễ bắt nhầm transient kế bên -> chỉ nhận dịch nhỏ,
        # giữ đúng lưới nhịp quan trọng hơn đúng từng ms.
        out.append(round(t2 if abs(t2 - t) <= max_shift else t, 4))
    return out


def build_cuts(beats: list[float], duration: float, min_cut: float,
               fps: float = 0.0) -> list[float]:
    """Lọc beat thành điểm cắt hợp lệ: cách nhau >= min_cut, trong (0, duration)."""
    cuts: list[float] = []
    last = -1e9
    for t in beats:
        if t <= 0.02 or t >= duration - 0.05:
            continue
        if t - last < min_cut - 1e-6:
            continue
        cuts.append(t)
        last = t
    if fps and fps > 0:
        # tuỳ chọn: snap về lưới frame (chỉ khi cần khớp frame tuyệt đối)
        return [round(round(t * fps) / fps, 3) for t in cuts]
    return [round(t, 3) for t in cuts]


# ---------------------------------------------------------------- output
def analyze(path: str, bpm: float | None = None, min_cut: float = 1.2,
            fps: float = 0.0, limit: float | None = None) -> dict:
    y = decode_mono(path, limit=limit)
    duration = y.size / float(SR)
    env = onset_envelope(y)
    if env.size == 0 or float(env.max(initial=0.0)) <= 0.0:
        raise ValueError("không tìm thấy tín hiệu nhạc (im lặng?)")
    if bpm:
        bpm_used, conf, source, cands = float(bpm), 1.0, "manual", []
    else:
        bpm_used, conf, cands = estimate_tempo(env)
        source = "auto"
    beats = beat_grid(env, bpm_used) if bpm_used > 0 else []
    beats = refine_onsets(y, beats)
    cuts = build_cuts(beats, duration, min_cut, fps)
    # loại cut rơi vào đoạn lặng (intro/outro/break) — cắt ở đó là cắt vào im lặng
    if cuts:
        snap = _snapped(env, 0.05, SR / HOP)
        thr = 0.10
        cuts = [c for c in cuts
                if float(snap[min(snap.size - 1, int(round(c * SR / HOP)))]) >= thr]
    return {
        "file": os.path.abspath(path),
        "duration": round(duration, 3),
        "sample_rate": SR,
        "bpm": round(bpm_used, 2),
        "bpm_source": source,
        "confidence": round(conf, 3),
        "bpm_candidates": cands,
        "fps": fps,
        "min_cut": min_cut,
        "beats": beats,
        "cuts": cuts,
        "cuts_count": len(cuts),
    }


def emit_ffmpeg(result: dict, out_path: str, segment: float = 4.0) -> str:
    """Sinh script ffmpeg cắt tại mốc beat; đoạn dài quá `segment` thì chia nhỏ
    (tránh clip 7 giây chỉ vì intro lặng không có cut)."""
    cuts = sorted(set(round(c, 3) for c in result["cuts"]))
    dur = float(result["duration"])
    if not cuts:
        raise ValueError("không có cut point")

    marks = [0.0] + [c for c in cuts if 0.15 < c < dur - 0.1] + [round(dur, 3)]
    marks = sorted(set(marks))
    bounds: list[tuple[float, float]] = []
    for a, b in zip(marks, marks[1:]):
        gap = b - a
        if gap <= segment * 1.5:
            bounds.append((a, b))
            continue
        n = int(math.ceil(gap / segment))
        for k in range(n):
            bounds.append((a + gap * k / n, a + gap * (k + 1) / n))

    lines = ["#!/usr/bin/env bash", "set -euo pipefail",
             f"# beatcut: {os.path.basename(result['file'])} "
             f"{result['bpm']} BPM, {result['cuts_count']} cut points, "
             f"{len(bounds)} clips",
             'SRC="$1"; OUT="${2:-beatcut-out}"; mkdir -p "$OUT"']
    for i, (a, b) in enumerate(bounds, 1):
        if b - a < 0.15:
            continue
        lines.append(
            f'ffmpeg -v error -y -ss {a:.3f} -to {b:.3f} -i "$SRC" '
            f'-c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k '
            f'"$OUT/clip-{i:03d}.mp4"')
    lines.append(f'echo "beatcut: {len(bounds)} clips -> $OUT"')
    os.makedirs(os.path.dirname(os.path.abspath(out_path)) or ".", exist_ok=True)
    with open(out_path, "w") as f:
        f.write("\n".join(lines) + "\n")
    os.chmod(out_path, 0o755)
    return out_path


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Beat detection -> cut points (VideoAgent RhythmDetector port)")
    ap.add_argument("audio", help="audio/video file (ffmpeg đọc được)")
    ap.add_argument("--bpm", type=float, default=None, help="ép BPM thay vì tự dò")
    ap.add_argument("--min-cut", type=float, default=1.2, help="khoảng cách tối thiểu giữa 2 cut (giây)")
    ap.add_argument("--fps", type=float, default=0.0, help="snap cut về lưới frame (0 = giữ ms, mặc định)")
    ap.add_argument("--limit", type=float, default=None, help="chỉ phân tích N giây đầu")
    ap.add_argument("--json", default=None, help="ghi JSON ra file")
    ap.add_argument("--emit-ffmpeg", default=None, help="ghi script ffmpeg cắt clip theo beat")
    ap.add_argument("--quiet", action="store_true")
    a = ap.parse_args(argv)

    try:
        r = analyze(a.audio, a.bpm, a.min_cut, a.fps, a.limit)
    except Exception as e:  # noqa: BLE001 - CLI: báo lỗi gọn, exit khác 0
        print(f"beatcut: {e}", file=sys.stderr)
        return 3

    if a.json:
        with open(a.json, "w") as f:
            json.dump(r, f, ensure_ascii=False, indent=2, default=float)
    if a.emit_ffmpeg:
        emit_ffmpeg(r, a.emit_ffmpeg)
        if not a.quiet:
            print(f"beatcut: script -> {a.emit_ffmpeg}", file=sys.stderr)
    if not a.quiet:
        print(json.dumps(r, ensure_ascii=False, default=float))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
