# -*- coding: utf-8 -*-
"""Duong dan + ham dung chung cho pipeline 'autonomous-minimal-talking-head-editor' (chay tren PC hoac Mac)."""
import json
import os
import pathlib
import subprocess
import sys

# --- Hang so duong dan cong cu chung (doi tai day neu doi may) ---
# 30/11: chay duoc ca PC lan Mac. MTH_VFX ghi de; mac dinh PC = E:\AI\Claude\.vfx-pc, Mac = ~/mth-env (nguon env: ~/mth-env/env.sh)
VFX = pathlib.Path(os.environ.get("MTH_VFX") or (r"E:\AI\Claude\.vfx-pc" if os.name == "nt" else os.path.expanduser("~/mth-env")))  # venv + HF cache + models
FACE_MODEL = VFX / "models" / "face_landmarker.task"                           # MediaPipe
PACK = pathlib.Path(__file__).resolve().parents[1]                             # thu muc skill-pack
CHECKS = PACK / "checks"                                                       # nghe-nhip.py, check-mth-*.py


def resolve_job():
    """Thu muc viec = bien moi truong MTH_JOB (bat buoc). Khong doan theo vi tri script."""
    v = os.environ.get("MTH_JOB", "").strip()
    if not v:
        sys.exit("LOI: dat MTH_JOB=<thu muc viec> (vd E:\\AI\\Claude\\jobs\\2026-11-15-minimal-talking-head\\luot2)")
    p = pathlib.Path(v).resolve()
    if not p.is_dir():
        sys.exit("LOI: MTH_JOB khong phai thu muc: %s" % p)
    return p


JOB = resolve_job()
INPUT = JOB / "raw"
WORK = JOB / "work"
TMP = WORK / ".tmp"
ASSETS = WORK / ".tmp"
QA = JOB / "qc"
OUT = WORK
for _d in (WORK, TMP, ASSETS, QA, OUT):
    _d.mkdir(parents=True, exist_ok=True)

os.environ.setdefault("HF_HOME", str(VFX / "hf"))
os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")
if os.name != "nt":
    os.environ.setdefault("HF_HUB_OFFLINE", "1")   # Mac: mo hinh da chep san vao ~/mth-env/hf, khong tai ngam

W, H, FPS = 1080, 1920, 30
SR = 48000


def ffmpeg_exe() -> str:
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def ff(*args, check=True, capture=True):
    """Chay ffmpeg, tra ve CompletedProcess (stderr la van ban)."""
    cmd = [ffmpeg_exe(), "-hide_banner", "-nostdin", "-y", *[str(a) for a in args]]
    p = subprocess.run(cmd, stdout=subprocess.PIPE if capture else None,
                       stderr=subprocess.PIPE if capture else None)
    if check and p.returncode != 0:
        err = (p.stderr or b"").decode("utf-8", "replace")[-1500:]
        raise RuntimeError("ffmpeg loi (%d): %s\n%s" % (p.returncode, " ".join(cmd[:12]), err))
    return p


def probe(path):
    """Thong so file bang PyAV (thay ffprobe)."""
    import av
    info = {"path": str(path), "size": os.path.getsize(path)}
    with av.open(str(path)) as c:
        info["duration"] = float(c.duration) / 1e6 if c.duration else None
        info["bit_rate"] = c.bit_rate
        for s in c.streams:
            if s.type == "video":
                cc = s.codec_context
                info["video"] = {
                    "codec": cc.name, "profile": cc.profile, "width": cc.width, "height": cc.height,
                    "pix_fmt": cc.pix_fmt, "fps": float(s.average_rate) if s.average_rate else None,
                    "frames": s.frames, "duration": float(s.duration * s.time_base) if s.duration else None,
                }
            elif s.type == "audio":
                cc = s.codec_context
                info["audio"] = {
                    "codec": cc.name, "sample_rate": cc.sample_rate, "channels": cc.channels,
                    "bit_rate": cc.bit_rate, "duration": float(s.duration * s.time_base) if s.duration else None,
                }
    return info


_AV_OFF = None


def av_off():
    """AV_OFF = start_time(luong tieng) - start_time(luong hinh) cua raw_clip.mp4, tinh bang giay (do bang PyAV, KHONG chep cung).
    Vi: audio48k.wav duoc tach tu luong tieng khong chen lang dau (mau 0 = start_time cua luong tieng trong container), nen
        giay container (moc khung hinh trong face_raw / p1c / p1e) = giay wav + AV_OFF. 24/11: raw_clip.mp4 = 2,531667 s."""
    global _AV_OFF
    if _AV_OFF is None:
        import av
        with av.open(str(INPUT / "raw_clip.mp4")) as c:
            v, a = c.streams.video[0], c.streams.audio[0]
            tv = float(v.start_time * v.time_base) if v.start_time is not None else 0.0
            ta = float(a.start_time * a.time_base) if a.start_time is not None else 0.0
        _AV_OFF = round(ta - tv, 6)
    return _AV_OFF


def jload(p):
    with open(p, "r", encoding="utf-8") as f:
        return json.load(f)


def jdump(obj, p, indent=1):
    with open(p, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=indent)


def log(*a):
    print(*a, flush=True)


if hasattr(sys.stdout, "reconfigure"):
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass
