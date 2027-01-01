#!/usr/bin/env python3
"""Chế độ KHÔNG cần Reelcrew: các bước nặng chạy bằng thư viện mở (chạy trong venv do `dfx.py setup` tạo).

  lite.py transcribe <audio.wav> <out.words.json> [--lang vi] [--model small] [--lyrics lời.txt] [--offset 0.25]   faster-whisper, giờ từng chữ
  lite.py beats      <audio.wav> <out.json>                                    phách nhạc (numpy, không cần librosa)
  lite.py matte      <video.mp4> <out.webm> --model rvm.onnx [--ratio 0.3]     RobustVideoMatting ONNX → VP9 có alpha
  lite.py heads      <video.mp4> <out.json> --from a --to b [--step 0.1] [--cut cut.webm]   OpenCV dò mặt (+ đỉnh đầu từ alpha) → [x, y, đỉnh đầu]
"""
import argparse, json, subprocess, sys
import numpy as np

def read_audio(path, sr=22050):
    raw = subprocess.check_output(['ffmpeg', '-nostdin', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'])
    return np.frombuffer(raw, np.float32), sr

# ---------- lời bài ----------
def transcribe(a):
    from faster_whisper import WhisperModel
    lang = (a.lang or '').split(',')[0] or None
    m = WhisperModel(a.model, device='cpu', compute_type='int8')
    # Lời bài thật làm initial_prompt: whisper chép đúng chữ, không bịa ("Hãy subscribe cho kênh…") trên nhạc tiếng Việt
    prompt = open(a.lyrics, encoding='utf-8').read().strip()[-900:] if a.lyrics else None
    segs, info = m.transcribe(a.audio, language=lang, word_timestamps=True, vad_filter=False, beam_size=5,
                              condition_on_previous_text=False, initial_prompt=prompt)
    words, off = [], int(a.offset * 1000)  # whisper đặt đầu chữ sớm ~0,2–0,45 s trên nhạc → bù +0,25 s (đo trên 2 bài)
    for s in segs:
        for w in (s.words or []):
            t = w.word.strip()
            if t: words.append({'text': t, 'start_ms': max(0, int(w.start * 1000) + off), 'end_ms': int(w.end * 1000) + off})
    if not words: raise SystemExit('máy nghe (tinyasr) không ra lời trên nhạc hát: cần file lời có giờ (.lrc), không dựng tiếp')
    json.dump({'provider': 'tinyasr', 'language': info.language, 'words': words}, open(a.out, 'w'), ensure_ascii=False, indent=1)
    open(a.out.replace('.words.json', '.txt'), 'w').write(' '.join(w['text'] for w in words) + '\n')
    print(f'{len(words)} chữ · ngôn ngữ {info.language} → {a.out}')

# ---------- phách nhạc ----------
def beats(a):
    y, sr = read_audio(a.audio); hop, n = 512, 2048
    win = np.hanning(n).astype(np.float32)
    frames = np.lib.stride_tricks.sliding_window_view(np.pad(y, (n // 2, n // 2)), n)[::hop] * win
    mag = np.abs(np.fft.rfft(frames, axis=1))
    logm = np.log1p(100 * mag)
    flux = np.maximum(0, np.diff(logm, axis=0, prepend=logm[:1])).sum(1)
    flux = flux - np.convolve(flux, np.ones(16) / 16, 'same'); flux = np.maximum(flux, 0)
    fps = sr / hop
    # tempo: tự tương quan trong khoảng 70–180 bpm, ưu tiên quanh 120
    ac = np.correlate(flux, flux, 'full')[len(flux) - 1:]
    lags = np.arange(int(fps * 60 / 180), int(fps * 60 / 70) + 1)
    bpms = 60 * fps / lags
    score = ac[lags] * np.exp(-0.5 * (np.log2(bpms / 120) / 0.9) ** 2)
    lag = lags[int(np.argmax(score))]
    # tinh chỉnh chu kỳ bằng nội suy parabol
    if 1 <= lag < len(ac) - 1:
        l, c, r = ac[lag - 1], ac[lag], ac[lag + 1]; d = 0.5 * (l - r) / (l - 2 * c + r + 1e-9); period = lag + d
    else: period = float(lag)
    # pha: cộng onset trên lưới, lấy độ lệch tốt nhất
    best, ph = -1, 0
    for off in np.arange(0, period, 0.5):
        idx = np.round(off + np.arange(0, len(flux) - off, period)).astype(int); idx = idx[idx < len(flux)]
        s = flux[idx].sum()
        if s > best: best, ph = s, off
    bt = [round(float((ph + k * period) / fps), 3) for k in range(int((len(flux) - ph) / period) + 1)]
    bt = [b for b in bt if b < len(y) / sr]
    # nhịp mạnh: chọn pha 4 phách có tổng năng lượng bass lớn nhất
    lowE = (mag[:, :int(150 / (sr / n))] ** 2).sum(1)
    def e_at(t): i = int(t * fps); return lowE[max(0, i - 2):i + 3].sum()
    k0 = max(range(4), key=lambda k: sum(e_at(b) for b in bt[k::4])) if len(bt) >= 4 else 0
    # chỗ bass tăng mạnh (so 1 s sau với 1 s trước) — 3 ứng viên cách nhau ≥ 2 s; agent đối chiếu với lời để chọn drop
    w = int(fps); c = np.cumsum(np.r_[0, lowE]); cand = []
    for i in range(max(w, int(2 * fps)), len(lowE) - w):
        b = (c[i] - c[i - w]) / w; f = (c[i + w] - c[i]) / w; cand.append((float(10 * np.log10((f + 1e-9) / (b + 1e-9))), i / fps))
    cand.sort(reverse=True); cands = []
    for d, t in cand:
        if d < 1.5 or len(cands) == 3: break
        if all(abs(t - o['t']) > 2 for o in cands): cands.append({'t': round(t, 2), 'rise_db': round(d, 1)})
    drop = cands[0] if cands else None
    bpm = round(float(60 * fps / period), 2)
    json.dump({'bpm': bpm, 'beats': bt, 'bars': bt[k0::4], 'drop': drop, 'drop_candidates': cands, 'duration': round(len(y) / sr, 3)}, open(a.out, 'w'), indent=1)
    print(f'bpm {bpm} · {len(bt)} phách · bass tăng mạnh ở ' + ', '.join(f"{c['t']} s (+{c['rise_db']} dB)" for c in cands))

# ---------- tách người ----------
def matte(a):
    import cv2, onnxruntime as ort
    s = ort.InferenceSession(a.model, providers=['CPUExecutionProvider'])
    cap = cv2.VideoCapture(a.video); W = int(cap.get(3)); H = int(cap.get(4)); N = int(cap.get(7)); fps = cap.get(5) or 30
    enc = subprocess.Popen(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{W}x{H}', '-r', f'{fps}', '-i', '-',
                            '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '28', '-auto-alt-ref', '0', '-g', '15',
                            '-deadline', 'good', '-cpu-used', '4', '-row-mt', '1', '-metadata:s:v:0', 'alpha_mode=1', a.out], stdin=subprocess.PIPE)
    rec = [np.zeros([1, 1, 1, 1], np.float32)] * 4; dr = np.array([a.ratio], np.float32)
    def run(rgb):
        nonlocal rec
        x = rgb.astype(np.float32).transpose(2, 0, 1)[None] / 255
        out = s.run(None, {'src': x, 'r1i': rec[0], 'r2i': rec[1], 'r3i': rec[2], 'r4i': rec[3], 'downsample_ratio': dr})
        rec = out[2:]; return out[1][0, 0]
    i = 0
    while True:
        ok, f = cap.read()
        if not ok: break
        rgb = cv2.cvtColor(f, cv2.COLOR_BGR2RGB)
        if i == 0:
            for _ in range(8): run(rgb)  # làm ấm trạng thái hồi quy để khung đầu không bị mờ
        pha = run(rgb)
        rgba = np.dstack([rgb, (np.clip(pha, 0, 1) * 255).astype(np.uint8)])
        enc.stdin.write(rgba.tobytes()); i += 1
        if i % 60 == 0: print(f'  {i}/{N}', flush=True)
    enc.stdin.close(); enc.wait()
    if enc.returncode: sys.exit('ffmpeg lỗi khi ghi webm')
    print(f'{i} khung → {a.out}')

# ---------- bám đầu ----------
def alpha_at(cut, t, W=1080, H=1920):
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-ss', f'{t:.3f}', '-c:v', 'libvpx-vp9', '-i', cut, '-frames:v', '1',
                          '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], capture_output=True).stdout
    if len(raw) < W * H * 4: return None
    return np.frombuffer(raw, np.uint8).reshape(H, W, 4)[:, :, 3]

def heads(a):
    import cv2
    cas = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
    cap = cv2.VideoCapture(a.video); fps = cap.get(5) or 30
    ts, t = [], a.from_
    while t <= a.to + 1e-6: ts.append(round(t, 2)); t += a.step
    det = []
    for t in ts:
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(round(t * fps))); ok, f = cap.read()
        fs = cas.detectMultiScale(cv2.equalizeHist(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)), 1.1, 5, minSize=(60, 60)) if ok else []
        det.append([float(v) for v in max(fs, key=lambda r: r[2] * r[3])] if len(fs) else None)
    good = [d for d in det if d]
    if not good: sys.exit('không thấy mặt trong khoảng này: bỏ headprop hoặc đổi khoảng giờ')
    mh = float(np.median([d[3] for d in good])); my = float(np.median([d[1] for d in good]))
    # loại điểm nhầm (tay, logo áo): lệch dọc quá 0,8 mặt hoặc cỡ khác hẳn
    det = [d if d and abs(d[1] - my) < 0.8 * mh and 0.6 * mh < d[3] < 1.6 * mh else None for d in det]
    for i in range(len(det)):  # lệch ngang quá 1,2 mặt so với trung vị hàng xóm
        nb = [d[0] + d[2] / 2 for d in det[max(0, i - 3):i + 4] if d]
        if det[i] and len(nb) >= 3 and abs(det[i][0] + det[i][2] / 2 - float(np.median(nb))) > 1.2 * mh: det[i] = None
    ok_i = [i for i, d in enumerate(det) if d]
    if not ok_i: sys.exit('dò mặt không ổn định: bỏ headprop')
    rows = []
    for i, d in enumerate(det):
        if d is None:
            lo = max([j for j in ok_i if j < i], default=None); hi = min([j for j in ok_i if j > i], default=None)
            if lo is None: d = det[hi]
            elif hi is None: d = det[lo]
            else: f = (i - lo) / (hi - lo); d = [det[lo][k] + (det[hi][k] - det[lo][k]) * f for k in range(4)]
        x, y, w, h = d; cx = x + w / 2; top = y - 0.62 * h
        if a.cut:  # đỉnh đầu thật từ lớp người tách: hàng alpha đầu tiên trong cột quanh mặt
            al = alpha_at(a.cut, ts[i])
            if al is not None:
                x0, x1 = int(max(0, cx - 0.45 * w)), int(min(al.shape[1], cx + 0.45 * w))
                y0 = int(max(0, y - 1.2 * h)); col = (al[y0:int(y + h / 2), x0:x1] > 128).sum(1)
                hit = np.nonzero(col > 0.15 * (x1 - x0))[0]
                if len(hit): top = y0 + float(hit[0])
        rows.append([cx, y + 0.1 * h, top])
    arr = np.array(rows); k = np.array([1, 2, 3, 2, 1], float); k /= k.sum()
    for c in range(3): arr[:, c] = np.convolve(np.pad(arr[:, c], 2, mode='edge'), k, 'valid')
    json.dump({'times': ts, 'heads': [[round(v, 1) for v in r] for r in arr], 'found': len(ok_i), 'headH': round(mh * 1.45)}, open(a.out, 'w'), indent=1)
    print(f'thấy mặt {len(ok_i)}/{len(ts)} điểm{" · đỉnh đầu lấy từ cut.webm" if a.cut else ""} · gợi ý headH ≈ {round(mh * 1.45)}')

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
sp = ap.add_subparsers(dest='cmd', required=True)
p = sp.add_parser('transcribe'); p.add_argument('audio'); p.add_argument('out'); p.add_argument('--lang'); p.add_argument('--model', default='small'); p.add_argument('--lyrics'); p.add_argument('--offset', type=float, default=0.25)
p = sp.add_parser('beats'); p.add_argument('audio'); p.add_argument('out')
p = sp.add_parser('matte'); p.add_argument('video'); p.add_argument('out'); p.add_argument('--model', required=True); p.add_argument('--ratio', type=float, default=0.3)
p = sp.add_parser('heads'); p.add_argument('video'); p.add_argument('out'); p.add_argument('--from', dest='from_', type=float, required=True); p.add_argument('--to', type=float, required=True); p.add_argument('--step', type=float, default=0.1); p.add_argument('--cut')
a = ap.parse_args(); globals()[a.cmd](a)
