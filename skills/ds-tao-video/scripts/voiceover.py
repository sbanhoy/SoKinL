#!/usr/bin/env python3.11
"""voiceover.py — text -> giọng đọc tiếng Việt + WAV 48k + captions khớp cụm.

Chiến lược (đây là lý do caption khớp giọng, không phải đặt giờ bằng cảm giác):
  1. chia script thành clause (≤ 12 từ) tại dấu câu
  2. synth TỪNG clause -> biết chính xác mốc đầu/cuối của từng clause
  3. trong clause, chia thời gian cho từng từ theo độ dài ký tự
     (edge-tts thì dùng word-boundary thật, chính xác hơn)
  4. ghép wav + tạo SRT 2-5 từ/cụm bằng cùng logic với captions.py

Engine (chốt 2026-10-31: **VieNeu là mặc định, 100% offline**):
  vieneu — VieNeu-TTS local, chạy trong venv dùng chung ~/.agentvid/vieneu-env
           (48 kHz, miễn phí, không cần mạng). Đây là engine chuẩn của studio.
  edge   — edge-tts (cũ, cần mạng, hay 403). Chỉ dùng khi chỉ định rõ --engine edge.
  gtts   — Google Translate TTS (cũ, cần mạng).
  say    — macOS `say -v Linh` (cũ, giọng máy).

Dùng: xem scripts/tts-vi.sh (wrapper bash). Thoát 0 = OK.
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import captions as cap  # noqa: E402

SENT_BREAK = re.compile(r"(?<=[.!?…])\s+")
CLAUSE_BREAK = re.compile(r"(?<=[,;:])\s+")
HARD_PUNCT = ".!?…;:"


def run(cmd, timeout=90, quiet=True):
    return subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, check=False,
                          **({"stdin": subprocess.DEVNULL} if True else {}))


def split_clauses(text, max_words=12):
    text = re.sub(r"\s+", " ", text).strip()
    out = []
    for sent in SENT_BREAK.split(text):
        sent = sent.strip()
        if not sent:
            continue
        parts = [p.strip() for p in CLAUSE_BREAK.split(sent) if p.strip()]
        cur = ""
        for p in parts:
            cand = (cur + " " + p).strip()
            if cur and len(cand.split()) > max_words:
                out.append(cur)
                cur = p
            else:
                cur = cand
        if cur:
            out.append(cur)
    # clause quá dài (>= 40 từ, không có dấu câu) -> cắt theo 12 từ
    final = []
    for c in out:
        ws = c.split()
        while len(ws) > 2 * max_words:
            final.append(" ".join(ws[:max_words]))
            ws = ws[max_words:]
        final.append(" ".join(ws))
    return [c for c in final if c]


def ffprobe_dur(path):
    r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "csv=p=0", str(path)])
    try:
        return float(r.stdout.strip())
    except Exception:
        return 0.0


def to_wav(src, dst):
    r = run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-ac", "1",
             "-ar", "48000", "-c:a", "pcm_s16le", str(dst)])
    return r.returncode == 0


def synth_say(text, out_dir, idx, voice, rate):
    caf = out_dir / f"c{idx:03d}.caf"
    wav = out_dir / f"c{idx:03d}.wav"
    r = run(["say", "-v", voice, "-r", str(rate), "--data-format=LEI16@48000",
             "-o", str(caf), text], timeout=60)
    if r.returncode != 0 or not caf.exists():
        raise RuntimeError(f"say lỗi: {r.stderr.strip()[:120]}")
    if not to_wav(caf, wav):
        raise RuntimeError("ffmpeg convert say lỗi")
    caf.unlink(missing_ok=True)
    return wav, []


def synth_gtts(text, out_dir, idx, voice, rate):
    from gtts import gTTS
    mp3 = out_dir / f"c{idx:03d}.mp3"
    wav = out_dir / f"c{idx:03d}.wav"
    tld = "com.vn"
    gTTS(text, lang="vi", tld=tld, slow=False).save(str(mp3))
    if not to_wav(mp3, wav):
        raise RuntimeError("ffmpeg convert gtts lỗi")
    mp3.unlink(missing_ok=True)
    return wav, []


def synth_edge(text, out_dir, idx, voice, rate):
    mp3 = out_dir / f"c{idx:03d}.mp3"
    srt = out_dir / f"c{idx:03d}.raw.srt"
    wav = out_dir / f"c{idx:03d}.wav"
    r = run(["edge-tts", "--voice", voice, "--rate", rate, "--text", text,
             "--write-media", str(mp3), "--write-subtitles", str(srt)], timeout=45)
    if r.returncode != 0 or not mp3.exists() or mp3.stat().st_size == 0:
        last = (r.stderr or "").strip().splitlines()
        raise RuntimeError(f"edge-tts lỗi: {last[-1][:90] if last else 'không rõ'}")
    if not to_wav(mp3, wav):
        raise RuntimeError("ffmpeg convert edge lỗi")
    words = [(c[0], c[1], c[2]) for c in cap.parse_srt(srt)] if srt.exists() else []
    mp3.unlink(missing_ok=True)
    srt.unlink(missing_ok=True)
    return wav, words


ENGINES = {"say": synth_say, "gtts": synth_gtts, "edge": synth_edge}

# --- VieNeu (engine chuẩn của studio) -------------------------------------
# Chạy trong venv dùng chung của các kit AgentVid: $AGENTVID_HOME/vieneu-env
# (mặc định ~/.agentvid). Nạp model một lần cho cả batch, không nạp mỗi clause.
VIENEU_SCRIPT = r'''
import json, sys
cfg = json.loads(sys.argv[1])
from vieneu import Vieneu
eng = Vieneu()
texts = cfg["texts"]
if not texts:
    print(json.dumps({"voice": "", "count": 0})); sys.exit(0)
try:
    presets = eng.list_preset_voices()
except Exception:
    presets = []
names = []
for p in presets:
    if isinstance(p, (list, tuple)) and len(p) >= 2:
        v = p[1]            # (label, id) — id mới là tên truyền vào infer()
    else:
        v = p
    if isinstance(v, str) and v and v not in names:
        names.append(v)
want = cfg.get("voice") or ""
if "Hải Đăng" in names:            # giọng nam Bắc, tự nhiên — mặc định của studio
    names = ["Hải Đăng"] + [n for n in names if n != "Hải Đăng"]
order = ([want] if want else []) + names
chosen, first, err = None, None, None
for n in order:
    try:
        first = eng.infer(texts[0], voice=n); chosen = n; break
    except Exception as e:
        err = e
if chosen is None:
    if not order:
        first = eng.infer(texts[0]); chosen = ""
    else:
        raise err
eng.save(first, cfg["dir"] + "/raw000.wav")
for i, t in enumerate(texts[1:], start=1):
    eng.save(eng.infer(t, voice=chosen) if chosen else eng.infer(t),
             cfg["dir"] + "/raw%03d.wav" % i)
print(json.dumps({"voice": chosen, "count": len(texts)}))
'''


def vieneu_python():
    home = Path(os.environ.get("AGENTVID_HOME") or (Path.home() / ".agentvid"))
    for rel in ("vieneu-env/bin/python", "vieneu-env/bin/python3"):
        p = home / rel
        if p.exists():
            return p
    return None


def voice_map():
    p = Path(__file__).resolve().parent / "voice-map.json"
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except Exception:
        return {}


def map_voice(profile):
    """profile -> tên giọng, theo scripts/voice-map.json (phân loại giọng theo loại video)."""
    m = voice_map()
    prof = (m.get("profiles") or {}).get(profile) or {}
    v = prof.get("voice") if isinstance(prof, dict) else None
    if v and not str(v).startswith("("):
        return v
    return m.get("default", "")


def build_vieneu(clauses, tmp, voice, timeout=900):
    """Synth cả batch trong 1 tiến trình (model chỉ nạp 1 lần)."""
    py = vieneu_python()
    if py is None:
        raise RuntimeError(
            "chưa cài VieNeu (thiếu ~/.agentvid/vieneu-env) — chạy: python3 scripts/setup-vieneu.py")
    cfg = json.dumps({"dir": str(tmp), "texts": clauses, "voice": voice or ""})
    r = run([str(py), "-c", VIENEU_SCRIPT, cfg], timeout=timeout)
    if r.returncode != 0:
        tail = (r.stderr or "").strip().splitlines()
        raise RuntimeError("vieneu lỗi: " + (tail[-1][:140] if tail else "không rõ"))
    out = []
    for i, cl in enumerate(clauses):
        raw, wav = tmp / f"raw{i:03d}.wav", tmp / f"c{i:03d}.wav"
        if not raw.exists():
            raise RuntimeError(f"vieneu không tạo clause {i}")
        if not to_wav(raw, wav):
            raise RuntimeError("ffmpeg convert vieneu lỗi")
        raw.unlink(missing_ok=True)
        dur = ffprobe_dur(wav)
        if dur <= 0.05:
            raise RuntimeError(f"clause {i} rỗng")
        out.append((wav, dur, cl, []))
    meta = (r.stdout or "").strip().splitlines()
    return out, (meta[-1] if meta else "")


def build(engine, clauses, tmp, voice, rate):
    synth = ENGINES[engine]
    wavs = []
    for i, cl in enumerate(clauses):
        w, wswords = synth(cl, tmp, i, voice, rate)
        dur = ffprobe_dur(w)
        if dur <= 0.05:
            raise RuntimeError(f"clause {i} rỗng")
        wavs.append((w, dur, cl, wswords))
    return wavs


def main():
    p = argparse.ArgumentParser(description="TTS tiếng Việt + caption khớp cụm")
    p.add_argument("--text", default="")
    p.add_argument("--file", default="")
    p.add_argument("--out", default="out/vo")
    p.add_argument("--engine", default="vieneu",
                   choices=["vieneu", "auto", "edge", "gtts", "say"],
                   help="mặc định vieneu (local, offline). auto = vieneu → edge → gtts → say")
    p.add_argument("--profile", default="",
                   help="loại video trong scripts/voice-map.json (vd tech-brief, explainer, "
                        "documentary, comic-hype) — tự chọn giọng phù hợp")
    p.add_argument("--voice", default="",
                   help="vieneu: tên giọng có sẵn, mặc định Hải Đăng (hoặc env STUDIO_TTS_VOICE) · "
                        "edge: vi-VN-NamMinhNeural|vi-VN-HoaiMyNeural · say: Linh")
    p.add_argument("--rate", default="+0%", help="edge: +5% · say: số 160-220")
    p.add_argument("--gap", type=float, default=0.10, help="lặng giữa clause (giây)")
    p.add_argument("--chunk-max", type=int, default=5)
    p.add_argument("--max-chars", type=int, default=20)
    p.add_argument("--no-normalize", action="store_true")
    a = p.parse_args()

    body = Path(a.file).read_text(encoding="utf-8") if a.file else a.text
    body = re.sub(r"\s+", " ", body).strip()
    if not body:
        print("FAIL: chưa có text", file=sys.stderr)
        return 2

    out = Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    clauses = split_clauses(body)
    tmp = Path(tempfile.mkdtemp(prefix="vo-"))

    engine = a.engine
    wavs = None
    vieneu_voice = a.voice or os.environ.get("STUDIO_TTS_VOICE") or ""
    if not vieneu_voice and a.profile:
        vieneu_voice = map_voice(a.profile)
        if not vieneu_voice:
            print(f"! profile '{a.profile}' không có trong voice-map.json — dùng mặc định",
                  file=sys.stderr)
    vieneu_voice = vieneu_voice or "Hải Đăng"
    if engine in ("vieneu", "auto"):
        try:
            wavs, vmeta = build_vieneu(clauses, tmp, vieneu_voice)
            engine = "vieneu"
            if vmeta:
                print(f"  {vmeta}", file=sys.stderr)
                try:
                    a.voice = json.loads(vmeta).get("voice") or a.voice
                except Exception:
                    pass
        except Exception as e:
            print(f"! vieneu: {str(e)[:130]}", file=sys.stderr)
            for f in list(tmp.glob("*")):
                f.unlink(missing_ok=True)
            if a.engine == "vieneu":
                print("FAIL: VieNeu không chạy được. Cài: python3 scripts/setup-vieneu.py "
                      "(dự phòng cũ: --engine edge)", file=sys.stderr)
                return 3
            wavs = None

    if wavs is None and a.engine == "auto":
        for cand in ("edge", "gtts", "say"):
            if cand == "say" and not shutil.which("say"):
                continue
            voice0 = "Linh" if cand == "say" else a.voice
            rate0 = "190" if cand == "say" else a.rate
            try:
                wavs = build(cand, clauses, tmp, voice0, rate0)
                engine = cand
                break
            except Exception as e:
                print(f"! {cand}: {str(e)[:90]}", file=sys.stderr)
                for f in tmp.iterdir():
                    f.unlink()
        if wavs is None:
            print("FAIL: không engine nào chạy được (edge/gtts/say)", file=sys.stderr)
            return 3
    elif a.engine not in ("vieneu", "auto"):
        wavs = build(engine, clauses, tmp, "Linh" if engine == "say" else a.voice,
                     "190" if engine == "say" else a.rate)

    if wavs is None:
        print("FAIL: không engine nào chạy được", file=sys.stderr)
        return 3

    voice = {"say": "Linh", "gtts": "gtts:vi"}.get(engine, a.voice or "(giọng đầu của VieNeu)")
    rate = "190" if engine == "say" else a.rate
    print(f"> engine={engine} voice={voice} rate={rate} | {len(clauses)} clause | {len(body)} ký tự")

    words, cursor = [], 0.0
    for i, (w, dur, cl, wswords) in enumerate(wavs):
        if wswords:
            words += [(cursor + s, cursor + e, t) for s, e, t in wswords]
        else:
            toks = cl.split()
            total_chars = sum(len(t) for t in toks) or 1
            t = 0.0
            for tok in toks:
                d = dur * len(tok) / total_chars
                words.append((cursor + t, cursor + t + d, tok))
                t += d
        cursor += dur
        gap = a.gap if cl[-1] not in HARD_PUNCT else a.gap * 2
        if i != len(wavs) - 1:
            cursor += gap

    # concat wav + chèn lặng
    sil = tmp / "sil.wav"
    run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i",
         "anullsrc=r=48000:cl=mono", "-t", f"{a.gap:.2f}", "-c:a", "pcm_s16le", str(sil)])
    listfile = tmp / "list.txt"
    lines = []
    for i, (w, dur, cl, _) in enumerate(wavs):
        lines.append(f"file '{w}'")
        gap = a.gap if cl[-1] not in HARD_PUNCT else a.gap * 2
        if i != len(wavs) - 1 and sil.exists():
            lines.append(f"file '{sil}'")
            if abs(gap - a.gap) > 0.001:
                lines.append(f"file '{sil}'")
    listfile.write_text("\n".join(lines) + "\n")
    raw = tmp / "concat.wav"
    r = run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0",
             "-i", str(listfile), "-c", "copy", str(raw)])
    if not raw.exists():
        print("FAIL: concat lỗi", file=sys.stderr)
        return 3

    final = out.with_suffix(".wav")
    af = "" if a.no_normalize else "loudnorm=I=-16:TP=-1.5:LRA=11"
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-ac", "1", "-ar", "48000"]
    if af:
        cmd += ["-af", af]
    cmd += ["-c:a", "pcm_s16le", str(final)]
    run(cmd)

    words_ok = [w for w in words if w[1] > w[0]]
    cues = cap.chunk_words(words_ok, chunk_min=2, chunk_max=a.chunk_max,
                           max_chars=a.max_chars, min_dur=0.6, max_dur=2.8, gap=a.gap)
    srt = out.with_suffix(".srt")
    cap.write_srt(cues, str(srt), a.max_chars)
    wjson = out.parent / (out.name + ".words.json")
    wjson.write_text(json.dumps([{"start": round(s, 3), "end": round(e, 3), "text": t}
                                 for s, e, t in words_ok], ensure_ascii=False, indent=1),
                     encoding="utf-8")
    meta = out.parent / (out.name + ".meta.json")
    meta.write_text(json.dumps({
        "engine": engine, "voice": voice, "rate": rate, "clauses": len(clauses),
        "chars": len(body), "duration": round(ffprobe_dur(final), 3),
        "srt": str(srt), "words": str(wjson), "chunks": len(cues),
    }, ensure_ascii=False, indent=1), encoding="utf-8")

    for f in tmp.iterdir():
        f.unlink()
    tmp.rmdir()
    print(f"OK voiceover -> {final} ({ffprobe_dur(final):.2f}s) | {srt} ({len(cues)} cụm) | {wjson}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
