# -*- coding: utf-8 -*-
"""PHASE 1.2a - Do am thanh goc + tim khoang lang > 250 ms (nguong -35 dB sau khi chuan ve -14 LUFS).
Ghi work/.tmp/silence.json. Chi doc/do, chua cat.
"""
import numpy as np

from common import TMP, jdump, log
from dsp import SR, lufs, read_wav, rms_env_db, true_peak_db

TARGET_LUFS = -14.0
THRESH_DB = -35.0      # tren tin hieu da chuan -14 LUFS
MIN_SIL = 0.250


def intervals(mask, t, hop):
    """Tra ve list (s, e) cua cac doan mask=True lien tiep."""
    out = []
    i = 0
    n = len(mask)
    while i < n:
        if mask[i]:
            j = i
            while j + 1 < n and mask[j + 1]:
                j += 1
            out.append((float(t[i] - hop / 2), float(t[j] + hop / 2)))
            i = j + 1
        else:
            i += 1
    return out


def main():
    x, sr = read_wav(TMP / "audio48k.wav")
    assert sr == SR
    x = x[:, 0].astype(np.float64)
    dur = len(x) / sr
    L = lufs(x)
    gain = TARGET_LUFS - L
    tp = true_peak_db(x)
    t, env, hop = rms_env_db(x, win_ms=20, hop_ms=5)
    env_n = env + gain
    # nen tap am: phan vi 5 cua duong bao
    floor = float(np.percentile(env_n, 5))
    sp = float(np.percentile(env_n, 90))
    log("dur %.3fs  LUFS %.2f  true-peak %.2f dB  gain->-14: %+.2f dB" % (dur, L, tp, gain))
    log("env sau chuan: p5 %.1f  p25 %.1f  p50 %.1f  p90 %.1f dB" % (
        floor, np.percentile(env_n, 25), np.percentile(env_n, 50), sp))
    sil = [(s, e) for s, e in intervals(env_n < THRESH_DB, t, hop)]
    long = [(max(0.0, s), min(dur, e)) for s, e in sil if e - s >= MIN_SIL]
    tot = sum(e - s for s, e in long)
    log("khoang lang >= %.0f ms: %d doan, tong %.2fs (%.0f%%)" % (MIN_SIL * 1000, len(long), tot, 100 * tot / dur))
    for s, e in long:
        log("  %7.3f - %7.3f  (%.0f ms)" % (s, e, (e - s) * 1000))
    # thong ke cac muc nguong khac de biet do nhay
    for th in (-30, -35, -40, -45):
        ll = [(s, e) for s, e in intervals(env_n < th, t, hop) if e - s >= MIN_SIL]
        log("  nguong %d dB: %d doan, tong %.2fs" % (th, len(ll), sum(e - s for s, e in ll)))
    jdump({"duration": dur, "lufs": L, "true_peak_db": tp, "gain_to_target_db": gain,
           "thresh_db": THRESH_DB, "min_sil": MIN_SIL, "noise_floor_db": floor,
           "silences": [[round(s, 4), round(e, 4)] for s, e in long],
           "all_below": [[round(s, 4), round(e, 4)] for s, e in sil if e - s >= 0.04]},
          TMP / "silence.json")
    np.save(TMP / "env_n.npy", np.stack([t, env_n]).astype(np.float32))


if __name__ == "__main__":
    main()
