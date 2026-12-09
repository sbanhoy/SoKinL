"""Shared helpers for the narration scripts (Python stdlib only, importable from any Python).

- Where local voice files live: ~/.agentvid (override with AGENTVID_HOME)
    vieneu-env/        Python 3.12 env with VieNeu-TTS (+ kokoro-onnx for English), made by setup-voice.py
    models/kokoro/     Kokoro English model files (only for skills whose theme reads English lines)
    voice.json         the user's own choice: {"engine": "vieneu", "voice": "Thanh Bình"} (optional keys)
    keys.env           API keys for paid engines (KEY=VALUE lines), never inside a project
- Which engine and voice a skill uses: voice_settings() = theme.json "voice" preset, overridden by voice.json.
- Script sections, {English} splitting, media length, key lookup: used by every tts-*.py.
- screen_seconds(): section lengths for a music-only video (no voice), used by sync-narration.py and validate-script.py.
"""
import json
import os
import pathlib
import re
import subprocess
import sys

HOME = pathlib.Path(os.environ.get("AGENTVID_HOME") or pathlib.Path.home() / ".agentvid")
VIENEU_ENV = HOME / "vieneu-env"
VOICE_JSON = HOME / "voice.json"
KOKORO_DIR = HOME / "models" / "kokoro"
KOKORO_FILES = {  # int8 model: 92 MB instead of 310 MB, same voices
    "kokoro-v1.0.int8.onnx": "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx",
    "voices-v1.0.bin": "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin",
}
SKILL_DIR = pathlib.Path(__file__).resolve().parent.parent
# Measured speaking rates (space-separated Vietnamese syllables per second) used to estimate video length.
ENGINE_WPS = {"vieneu": 4.5, "elevenlabs": 3.2}
DEFAULT_VOICE = {"engine": "vieneu", "vi": "Thanh Bình", "en": {"engine": "vieneu", "voice": None}}
LANGUAGE_ALIASES = {
    "vi": "vi", "vn": "vi", "vi-vn": "vi", "vietnamese": "vi", "tiếng việt": "vi", "tieng viet": "vi",
    "en": "en", "eng": "en", "en-us": "en", "en-gb": "en", "english": "en",
    "mixed": "mixed", "mix": "mixed", "bilingual": "mixed", "multilingual": "mixed",
}


def utf8_stdout():
    # Windows consoles default to cp1252; Vietnamese output would crash print().
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")


def env_python():
    """The local voice env's interpreter (may not exist yet)."""
    return VIENEU_ENV / ("Scripts/python.exe" if os.name == "nt" else "bin/python")


def theme_json():
    p = SKILL_DIR / "theme.json"
    return json.loads(p.read_text(encoding="utf8")) if p.exists() else {}


def voice_preset(project=None):
    """The skill theme's "voice" preset, or <project>/voice.json (written by use-theme.py) when it exists."""
    proj_voice = pathlib.Path(project or ".") / "voice.json"
    if project and proj_voice.exists():
        return json.loads(proj_voice.read_text(encoding="utf8"))
    return theme_json().get("voice", {})


def estimate_engine(engine=None, project=None):
    """Engine to estimate narration length with. A theme whose narrator is a paid ElevenLabs voice tells the agent to
    run tts.py --engine elevenlabs, so without an explicit engine the estimate follows the theme, not ~/.agentvid/voice.json."""
    if engine:
        return engine
    preset = voice_preset(project).get("engine")
    return preset if preset == "elevenlabs" else None


def voice_settings(engine=None, project=None):
    """Skill theme preset <- <project>/voice.json (written by use-theme.py) <- ~/.agentvid/voice.json <- explicit engine.
    Returns {engine, vi, en{engine, voice}, wps}."""
    s = json.loads(json.dumps(DEFAULT_VOICE))
    preset = voice_preset(project)
    s.update({k: v for k, v in preset.items() if k != "en"})
    s["en"].update(preset.get("en", {}))
    if VOICE_JSON.exists():
        user = json.loads(VOICE_JSON.read_text(encoding="utf8"))
        if user.get("engine"):
            s["engine"] = user["engine"]
        if user.get("voice"):
            s["vi"] = user["voice"]
    if engine:
        s["engine"] = engine
    # A theme may carry its narrator's measured rate ("wps"); it applies only while that same engine + voice is used.
    same_voice = s["engine"] == preset.get("engine", s["engine"]) and s["vi"] == preset.get("vi", s["vi"])
    # A theme may also carry one measured rate per engine ("wpsByEngine": {"elevenlabs": 3.5}): its narrator on a paid voice reads
    # at another speed than the free local one. Used only for engines the theme names, so other themes keep ENGINE_WPS.
    by_engine = theme_json().get("voice", {}).get("wpsByEngine", {})
    s["wps"] = preset["wps"] if preset.get("wps") and same_voice else by_engine.get(s["engine"], ENGINE_WPS.get(s["engine"], 3.2))
    return s


def load_key(name):
    """API key from the env var, else ~/.agentvid/keys.env, $VIDEO_SKILL_KEYS_FILE, or the older key files. Never printed."""
    if os.environ.get(name):
        return os.environ[name]
    candidates = [HOME / "keys.env", os.environ.get("VIDEO_SKILL_KEYS_FILE"),
                  pathlib.Path.home() / ".claude" / "image-api-keys.env",
                  pathlib.Path.home() / ".codex" / "video-keys.env"]
    for c in candidates:
        if c and pathlib.Path(c).exists():
            for line in pathlib.Path(c).read_text(encoding="utf8").splitlines():
                if line.startswith(name + "="):
                    return line.split("=", 1)[1].strip().strip('"')
    sys.exit(f"{name} not found: add a line {name}=... to {HOME / 'keys.env'} (or set the env var)")


def sections(script):
    """Narrated sections in playback order: intro, each scene, outro."""
    out = [("intro", script["intro"].get("vo", ""))]
    out += [(f"scene-{i + 1}", sc.get("vo", "")) for i, sc in enumerate(script["scenes"])]
    out.append(("outro", script["outro"].get("vo", "")))
    return out


def normalize_language(value):
    """Return vi, en, or mixed; reject present but invalid values."""
    key = str(value).strip().lower().replace("_", "-")
    if not key or value is None:
        raise ValueError(f"unsupported script language {value!r}; use vi, en, or mixed")
    if key in LANGUAGE_ALIASES:
        return LANGUAGE_ALIASES[key]
    if key.startswith("en-"):
        return "en"
    if key.startswith("vi-"):
        return "vi"
    raise ValueError(f"unsupported script language {value!r}; use vi, en, or mixed")


def script_language(script):
    """Normalized top-level narration language; an absent field keeps the legacy Vietnamese default."""
    return "vi" if "language" not in script else normalize_language(script["language"])


# Words the voice model mispronounces: shown as written in captions, spoken as the respelling. Three layers, later wins:
# this table < theme.json "pronounce" (words common to the whole niche: ROAS, COD...) < the project's own words
# (<project>/pronounce.json or "pronounce" in script.json: a channel's brand name). Brand names of one channel stay out of the theme.
PRONOUNCE = {"EGANY": "e ga ni"}


_PRONOUNCE_TABLE = None
_PROJECT = None


def use_project(project):
    """Tell spoken() which project's own pronounce words to add (tts-*.py call this with --project)."""
    global _PRONOUNCE_TABLE, _PROJECT
    _PROJECT = pathlib.Path(project) if project else None
    _PRONOUNCE_TABLE = None


def project_pronounce(project):
    """Respelling words of one project: <project>/pronounce.json, then "pronounce" in its script.json (script wins)."""
    out = {}
    if not project:
        return out
    for f, key in ((pathlib.Path(project) / "pronounce.json", None), (pathlib.Path(project) / "script.json", "pronounce")):
        if not f.is_file():
            continue
        try:
            data = json.loads(f.read_text(encoding="utf-8-sig"))
        except ValueError:
            continue
        data = data.get(key) if key else data
        if isinstance(data, dict):
            out.update({str(k): str(v) for k, v in data.items() if isinstance(v, str) and v.strip()})
    return out


def spoken(text):
    """Narration text as sent to the voice engine (respelled brand names and acronyms); captions keep the original spelling.
    Timings are estimated from the audio and the original words, so only the sound changes, not the caption words."""
    global _PRONOUNCE_TABLE
    if _PRONOUNCE_TABLE is None:
        _PRONOUNCE_TABLE = {**PRONOUNCE, **theme_json().get("pronounce", {}), **project_pronounce(_PROJECT)}
    for word, said in _PRONOUNCE_TABLE.items():
        text = re.sub(rf"(?<![\w]){re.escape(word)}(?![\w])", said, text, flags=re.IGNORECASE)
    return text


def caption_words(words, text):
    """Real alignments describe the text that was SENT (spoken(text): "ROAS" went out as "rô át", two words). Put the caption back:
    each original word of `text` takes the span of the words it was voiced as, so captions and timings.json show "ROAS" once.
    Returns `words` unchanged when the counts do not add up (a multi-word respelling key, an alignment that split differently)."""
    toks = text.split()
    counts = [max(1, len(spoken(t).split())) for t in toks]
    if not words or sum(counts) != len(words):
        return words
    out, i = [], 0
    for t, n in zip(toks, counts):
        grp = words[i:i + n]
        i += n
        if n == 1 and spoken(t) == t:
            out.append(grp[0])
        else:
            out.append({"w": t, "start": grp[0]["start"], "end": grp[-1]["end"]})
    return out


def split_langs(text, language="vi"):
    """Split narration into routed pieces; braces retain the legacy English override."""
    default_lang = "en" if normalize_language(language) == "en" else "vi"
    out = []
    for k, piece in enumerate(re.split(r"\{([^{}]*)\}", text)):
        if piece.strip():
            out.append(("en" if k % 2 else default_lang, piece.strip()))
    return out


def media_seconds(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                       capture_output=True, text=True)
    return float(r.stdout.strip() or 0)


def splice(files, dest, gap):
    """Join audio pieces with `gap` s of silence (30 ms fade-in each) into one mp3."""
    inputs = sum((["-i", str(f)] for f in files), [])
    pre = "".join(f"[{i}:a]aresample=44100,afade=t=in:d=0.03,apad=pad_dur={gap}[p{i}];" for i in range(len(files)))
    chain = pre + "".join(f"[p{i}]" for i in range(len(files))) + f"concat=n={len(files)}:v=0:a=1[a]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", chain, "-map", "[a]",
            "-ar", "44100", "-b:a", "128k", str(dest)], check=True)


# ---------- estimated word timings (engines that return audio only, e.g. VieNeu) ----------
MIN_WORD = 0.08   # shortest believable spoken word, seconds; below it a karaoke caption cannot be seen
_FLOOR = 0.09     # slot floor per word: slot * 0.92 (the word ends a little before the next starts) stays >= MIN_WORD


def _chunk_edges(chunks, lead, tail, inner):
    """Boundaries between chunks as [(end_of_left_chunk, start_of_right_chunk)].
    Monotone dynamic programme: each edge is the proportional guess or one detected pause, pauses used in time order,
    every chunk keeps at least _FLOOR seconds per word. A greedy nearest-pause pick could give two edges the same pause
    or swap them, which produced words with end < start. Returns None when no placement fits (caller falls back)."""
    weight = lambda s: sum(len(w) + 2 for w in s.split())  # noqa: E731
    total = sum(weight(c) for c in chunks)
    acc, guess = 0.0, []
    for c in chunks[:-1]:
        acc += weight(c)
        guess.append(lead + (tail - lead) * acc / total)
    need = [_FLOOR * len(c.split()) for c in chunks]
    inf = float("inf")
    # options[e]: -1 = no pause (edge at the guess), j = inner pause j
    best = [dict() for _ in guess]  # best[e][j] = (cost, previous j)
    for e, g in enumerate(guess):
        for j in [-1] + list(range(len(inner))):
            left, right = (g, g) if j == -1 else inner[j]
            if j != -1 and abs((left + right) / 2 - g) >= 1.2:
                continue
            cost = (0.6 if j == -1 else 0.0) + abs((left + right) / 2 - g)
            if e == 0:
                if left - lead >= need[0]:
                    best[0][j] = (cost, None)
                continue
            pick = (inf, None)
            for pj, (pc, _) in best[e - 1].items():
                if pj != -1 and j != -1 and pj >= j:
                    continue
                pright = guess[e - 1] if pj == -1 else inner[pj][1]
                if left - pright < need[e]:
                    continue
                if pc + cost < pick[0]:
                    pick = (pc + cost, pj)
            if pick[0] < inf:
                best[e][j] = pick
    if not guess:
        return []
    last = best[-1]
    # the last chunk must also fit between its left edge and the end of speech
    ok = {j: v for j, v in last.items() if tail - (guess[-1] if j == -1 else inner[j][1]) >= need[-1]}
    if not ok:
        return None
    j = min(ok, key=lambda k: ok[k][0])
    seq = [j]
    for e in range(len(guess) - 1, 0, -1):
        seq.append(best[e][seq[-1]][1])
    seq.reverse()
    return [(guess[e], guess[e]) if j == -1 else tuple(inner[j]) for e, j in enumerate(seq)]


def estimate_words(text, span, gaps):
    """Word timings [{w, start, end}] from the text, the speech span (start, end) and the silent gaps found in the audio.
    Text is cut at punctuation; the cuts are anchored on the pauses (monotone, see _chunk_edges); time inside each
    chunk is shared by word length with every word at least MIN_WORD long. Output is monotone: start never goes back,
    end > start for every word."""
    chunks = [c.strip() for c in re.split(r"(?<=[.,;:!?])\s+", text) if c.strip()]
    if not chunks:
        return []
    lead, tail = span
    n_words = sum(len(c.split()) for c in chunks)
    if tail - lead < _FLOOR * n_words:  # speech shorter than a floor-length word each: stretch to the floor
        tail = lead + _FLOOR * n_words
    inner = [g for g in gaps if g[0] > lead + 0.05 and g[1] < tail - 0.05]
    edges = _chunk_edges(chunks, lead, tail, inner)
    if edges is None:  # no pause placement fits: plain proportional split (always monotone)
        weight = lambda s: sum(len(w) + 2 for w in s.split())  # noqa: E731
        total, acc, edges = sum(weight(c) for c in chunks), 0.0, []
        for c in chunks[:-1]:
            acc += weight(c)
            x = lead + (tail - lead) * acc / total
            edges.append((x, x))
    spans, start = [], lead
    for e in edges:
        spans.append((start, e[0]))
        start = e[1]
    spans.append((start, tail))
    words = []
    for c, (a, b) in zip(chunks, spans):
        ws = c.split()
        spare = max(0.0, (b - a) - _FLOOR * len(ws))
        wt = sum(len(w) + 2 for w in ws)
        t = a
        for w in ws:
            d = _FLOOR + spare * (len(w) + 2) / wt
            words.append({"w": w, "start": round(t, 3), "end": round(t + d * 0.92, 3)})
            t += d
    return words


def widen_short_words(words, min_word=MIN_WORD):
    """Real alignments (ElevenLabs) sometimes return 3-9 short words of 0.04-0.06 s: a karaoke caption cannot show them and the
    review gates flag them. Lift each such word's end to start + min_word. Order is kept (starts never move; the next word may start
    a hair before this one ends, which captions allow). Returns (words, number widened); `words` is edited in place."""
    n = 0
    for w in words:
        s, e = w.get("start"), w.get("end")
        if isinstance(s, (int, float)) and isinstance(e, (int, float)) and e - s < min_word - 1e-9:
            w["end"] = round(s + min_word, 3)
            n += 1
    return words, n


def word_timing_problems(sections, strict_min=True):
    """Human-readable problems in timings.json sections: a word that ends before it starts (or at the same moment), a start that
    goes back, and (strict_min) a word shorter than MIN_WORD. Estimated timings (VieNeu) use strict_min; real alignments from an
    engine (ElevenLabs) can hold a genuinely very short word, so they only need end > start and a monotone order."""
    out = []
    for sec in sections:
        prev = None
        for i, w in enumerate(sec.get("words", [])):
            s, e = w.get("start"), w.get("end")
            where = f"{sec.get('id')} word {i} {w.get('w')!r} ({s}..{e})"
            if not isinstance(s, (int, float)) or not isinstance(e, (int, float)):
                out.append(f"{where}: missing start/end")
                continue
            if e <= s:
                out.append(f"{where}: ends before it starts")
            elif strict_min and e - s < MIN_WORD - 1e-9:
                out.append(f"{where}: shorter than {MIN_WORD}s")
            if prev is not None and s < prev - 1e-9:
                out.append(f"{where}: starts before the previous word")
            prev = s
    return out


# ---------- music-only timing: no voice, so each section lasts long enough to read what is on screen ----------
READ_WPS = 5.0  # Vietnamese syllables read per second (silent reading of short screen text)
SCREEN_LIMITS = {"intro": (7.0, 7.0), "scene": (7.0, 11.0), "outro": (6.0, 9.0)}  # (min, max) seconds
SKIP_KEYS = {"kind", "icon", "vo", "pose", "prop", "from", "highlight", "you", "answer", "descending"}


def screen_words(node):
    """Words a viewer has to read in one section: every string except narration and layout keys."""
    if isinstance(node, str):
        return len(node.split())
    if isinstance(node, dict):
        return sum(screen_words(v) for k, v in node.items() if k not in SKIP_KEYS)
    if isinstance(node, list):
        return sum(screen_words(v) for v in node)
    return 0


def screen_seconds(script):
    """{section id: seconds} for a music-only video: 2.5 s for the entrance animations + reading time, clamped."""
    out = {"intro": SCREEN_LIMITS["intro"][0]}
    for i, sc in enumerate(script["scenes"]):
        lo, hi = SCREEN_LIMITS["scene"]
        out[f"scene-{i + 1}"] = round(min(hi, max(lo, 2.5 + screen_words(sc) / READ_WPS)), 2)
    lo, hi = SCREEN_LIMITS["outro"]
    out["outro"] = round(min(hi, max(lo, 2.5 + screen_words(script["outro"]) / READ_WPS)), 2)
    return out
