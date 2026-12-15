#!/usr/bin/env python3
"""dance-lyric-fx-9x16 — dancer full khung 9:16, chữ + hình minh hoạ bật đúng lời bài.

  dfx.py setup                               (chỉ máy KHÔNG có Reelcrew) cài môi trường một lần: Python libs, model tách người, Chrome
  dfx.py init    <proj> --src <url|file> [--from s] [--to s] [--fit cover|blur] [--crop auto|w:h:x:y] [--example bac-bling]
  dfx.py analyze <proj> [--lang vi] [--lyrics lời.txt]   lời bài có giờ từng chữ + phách nhạc → data/lyrics.txt, data/auto.js
  dfx.py matte   <proj>                      tách người → media/cut.webm (chạy nền)
  dfx.py heads   <proj> --from a --to b [--step 0.1]   bám đầu cho headprop → data/heads.js
  dfx.py shots   <proj> t1,t2,…              ảnh tĩnh kiểm tra → renders/shots + sheet.jpg
  dfx.py render  <proj> [--workers 4] [--from s --to s]   khung hình → renders/picture.mp4 (có --from/--to: chỉ chụp lại đoạn đó)
  dfx.py mix     <proj> [--db -16]           nhạc gốc + sfx của các cue → audio/final-mix.wav
  dfx.py final   <proj> <tên> [--outro agentvid|reelcrew|none|<file>]   -14 LUFS + outro + ảnh bìa + kiểm tra

Có lệnh `reelcrew` trên máy → dùng Reelcrew. Không có (hoặc đặt DFX_LITE=1) → chế độ lite: faster-whisper, RobustVideoMatting ONNX,
OpenCV, ffmpeg, puppeteer-core (cài bằng `dfx.py setup`, nằm ở ~/.cache/dance-lyric-fx hoặc $DFX_HOME).
"""
import argparse, glob, json, math, os, re, shutil, subprocess, sys, urllib.request
SK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HOME = os.environ.get('DFX_HOME') or os.path.join(os.path.expanduser('~'), '.cache', 'dance-lyric-fx')
VPY = os.path.join(HOME, 'venv', 'Scripts' if os.name == 'nt' else 'bin', 'python.exe' if os.name == 'nt' else 'python')
RVM = os.path.join(HOME, 'models', 'rvm_mobilenetv3_fp32.onnx')
RVM_URL = 'https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx'
PY_PKGS = ['faster-whisper', 'opencv-python-headless<5', 'onnxruntime', 'numpy']
SFX_EXT = ('.wav', '.ogg', '.mp3', '.flac', '.m4a')

def RC():
    return bool(shutil.which('reelcrew')) and not os.environ.get('DFX_LITE')

def sh(cmd, **kw):
    print('$', cmd if isinstance(cmd, str) else ' '.join(map(str, cmd)), flush=True)
    kw.setdefault('stdin', subprocess.DEVNULL)  # ffmpeg chạy nền mà đọc stdin sẽ bị treo
    return subprocess.run(cmd, shell=isinstance(cmd, str), check=True, **kw)

def dur(f):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).decode().strip())

def lite(*args):
    if not os.path.exists(VPY): sys.exit('Chưa cài chế độ lite: chạy `python3 dfx.py setup` một lần.')
    sh([VPY, os.path.join(SK, 'scripts', 'lite.py'), *map(str, args)])

def read_auto(P):
    try: return json.loads(re.sub(r'^window\.AUTO=|;\s*$', '', open(f'{P}/data/auto.js').read().strip()))
    except Exception: return {}

def write_auto(P, **kw):
    d = read_auto(P); d.update(kw); open(f'{P}/data/auto.js', 'w').write('window.AUTO=' + json.dumps(d) + ';\n')

def load_cues(P):
    js = ("const fs=require('fs');global.window={};for(const f of ['data/auto.js','data/cues.js'])"
          "{try{eval(fs.readFileSync(f,'utf8'))}catch(e){if(f.includes('cues'))throw e}}"
          "console.log(JSON.stringify({cfg:window.CFG||{},cues:window.CUES||[],auto:window.AUTO||{}}))")
    return json.loads(subprocess.check_output(['node', '-e', js], cwd=P).decode())

# ---------------- setup (máy không có Reelcrew) ----------------
def chrome_found():
    if os.environ.get('CHROME'): return True
    base = os.path.join(os.path.expanduser('~'), '.cache', 'puppeteer')
    if glob.glob(os.path.join(base, 'chrome', '*', 'chrome-*', '*')): return True
    return any(os.path.exists(p) for p in ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome',
               '/usr/bin/chromium', r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe'])

def cmd_setup(a):
    hint = {'darwin': 'brew install ffmpeg node yt-dlp uv', 'win32': 'winget install Gyan.FFmpeg OpenJS.NodeJS.LTS yt-dlp.yt-dlp astral-sh.uv'}.get(sys.platform, 'sudo apt install ffmpeg nodejs npm && pipx install yt-dlp uv')
    miss = [t for t in ['ffmpeg', 'ffprobe', 'node', 'npm'] if not shutil.which(t)]
    if miss: sys.exit(f'Thiếu {", ".join(miss)}. Cài: {hint}')
    if not shutil.which('yt-dlp'): print(f'(chưa có yt-dlp: chỉ cần khi tải clip từ link — {hint})')
    os.makedirs(HOME, exist_ok=True)
    # 1. Python riêng (3.11): uv tự tải Python nếu máy chưa có
    if not os.path.exists(VPY):
        if shutil.which('uv'): sh(['uv', 'venv', '--python', '3.11', os.path.join(HOME, 'venv')])
        else:
            py = next((p for p in ['python3.11', 'python3.12', 'python3.10'] if shutil.which(p)), None)
            if not py: sys.exit(f'Cần uv (khuyên dùng) hoặc Python 3.10–3.12. Cài uv: {hint}')
            sh([py, '-m', 'venv', os.path.join(HOME, 'venv')])
    if shutil.which('uv'): sh(['uv', 'pip', 'install', '--python', VPY, *PY_PKGS])
    else: sh([VPY, '-m', 'pip', 'install', '-q', '--upgrade', 'pip', *PY_PKGS])
    # 2. model tách người (15 MB)
    if not os.path.exists(RVM):
        os.makedirs(os.path.dirname(RVM), exist_ok=True); print('tải model RobustVideoMatting…')
        urllib.request.urlretrieve(RVM_URL, RVM + '.part'); os.replace(RVM + '.part', RVM)
    # 3. puppeteer-core + Chrome
    nd = os.path.join(HOME, 'node')
    if not os.path.exists(os.path.join(nd, 'node_modules', 'puppeteer-core')):
        sh(f'npm install --prefix "{nd}" --no-fund --no-audit puppeteer-core@23')
    if not chrome_found():
        sh(f'npx -y @puppeteer/browsers install chrome@stable --path "{os.path.join(os.path.expanduser("~"), ".cache", "puppeteer")}"')
    # 4. tải trước model chép lời (small ≈ 470 MB) để lần đầu analyze không chờ
    sh([VPY, '-c', "from faster_whisper import WhisperModel; WhisperModel('small', device='cpu', compute_type='int8'); print('whisper small ok')"])
    print(f'✓ Chế độ lite sẵn sàng ({HOME}). Các lệnh dfx.py giờ chạy không cần Reelcrew.')

# ---------------- dự án ----------------
def cmd_init(a):
    P = os.path.abspath(a.proj)
    for d in ['src', 'media', 'data', 'audio', 'renders', 'art']: os.makedirs(f'{P}/{d}', exist_ok=True)
    src = a.src
    if src.startswith('http'):
        if not shutil.which('yt-dlp'): sys.exit('Cần yt-dlp để tải link (hoặc tự tải video rồi đưa đường dẫn file).')
        sh(['yt-dlp', '-f', 'bv*[height<=1920]+ba/b', '--merge-output-format', 'mp4', '-o', f'{P}/src/src.%(ext)s', src])
        src = sorted(glob.glob(f'{P}/src/src.*'), key=os.path.getsize)[-1]
    else:
        dst = os.path.join(P, 'src', os.path.basename(src))
        if os.path.abspath(src) != dst: shutil.copy(src, dst)
        src = dst
    trim = (['-ss', str(a.from_)] if a.from_ else []) + (['-to', str(a.to)] if a.to else [])
    pre = ''
    if a.crop == 'auto':  # viền đen trên/dưới (clip đăng lại hay bị letterbox)
        import collections
        out = subprocess.run(['ffmpeg', '-nostdin', *trim, '-i', src, '-vf', 'cropdetect=24:2:0', '-f', 'null', '-'], capture_output=True, text=True).stderr
        c = collections.Counter(re.findall(r'crop=(\d+:\d+:\d+:\d+)', out)).most_common(1)
        if c:
            w, h, x, y = map(int, c[0][0].split(':')); W0, H0 = map(int, subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', src]).decode().split(',')[:2])
            if (w, h) != (W0, H0): pre = f'crop={w}:{h}:{x}:{y},'; print('cắt viền đen:', pre)
    elif a.crop: pre = f'crop={a.crop},'
    if a.fit == 'blur':  # nguồn ngang: nền mờ + video giữa
        vf = (pre + 'split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=30:3,eq=brightness=-0.08[bg];'
              '[b]scale=1080:-2[fg];[bg][fg]overlay=0:(H-h)/2,fps=30,format=yuv420p')
    else:
        vf = pre + 'scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,format=yuv420p'
    # -g 15: keyframe dày để Chrome tua từng khung nhanh
    sh(['ffmpeg', '-nostdin', '-v', 'error', '-y', *trim, '-i', src, '-filter_complex' if a.fit == 'blur' else '-vf', vf, '-an',
        '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-g', '15', '-movflags', '+faststart', f'{P}/media/base.mp4'])
    if os.path.exists(f'{P}/media/cut.webm'): os.remove(f'{P}/media/cut.webm'); print('(đã xoá cut.webm cũ: base mới thì tách lại)')
    sh(['ffmpeg', '-nostdin', '-v', 'error', '-y', *trim, '-i', src, '-vn', '-ac', '2', '-ar', '48000', f'{P}/audio/song.wav'])
    sh(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', f'{P}/audio/song.wav', '-c:a', 'aac', '-b:a', '192k', f'{P}/media/song.m4a'])
    shutil.copy(f'{SK}/template/index.html', f'{P}/index.html')
    for d in ['engine', 'fonts']:
        shutil.copytree(f'{SK}/template/{d}', f'{P}/{d}', dirs_exist_ok=True)
    D = dur(f'{P}/media/base.mp4')
    write_auto(P, duration=round(D, 3), hasCut=False)
    if not os.path.exists(f'{P}/data/heads.js'): open(f'{P}/data/heads.js', 'w').write('window.HEADS=[];\n')
    if not os.path.exists(f'{P}/data/cues.js'):
        if a.example: shutil.copy(f'{SK}/examples/{a.example}/cues.js', f'{P}/data/cues.js')
        else: open(f'{P}/data/cues.js', 'w').write(
            f"window.CFG = {{title: 'Dancer chèn chữ', duration: {D:.2f}, freezeAt: null, pump: 0.012, scenes: []}};\nwindow.CUES = [\n];\n")
    print(f'→ {P}  ({D:.2f} s)  · chế độ {"Reelcrew" if RC() else "lite"} · tiếp: dfx.py analyze + dfx.py matte (chạy nền)')

def cmd_analyze(a):
    P = os.path.abspath(a.proj); os.makedirs(f'{P}/data/transcript', exist_ok=True)
    if RC():
        sh(['reelcrew', 'transcribe', f'{P}/audio/song.wav', '--out-dir', f'{P}/data/transcript', '--lang', a.lang, '--force'])
        sh(['reelcrew', 'music', 'analyze', f'{P}/audio/song.wav', '--out', f'{P}/data/music.json'])
    else:
        lyr = a.lyrics or (f'{P}/data/loi-bai.txt' if os.path.exists(f'{P}/data/loi-bai.txt') else None)
        if not lyr: print('⚠ chưa có lời bài (data/loi-bai.txt): whisper dễ chép sai/bịa chữ trên nhạc, nhất là tiếng Việt. Tra lời bài trên mạng hoặc hỏi người dùng, lưu vào data/loi-bai.txt rồi chạy lại.')
        lite('transcribe', f'{P}/audio/song.wav', f'{P}/data/transcript/song.words.json', '--lang', a.lang, '--model', a.model, *(['--lyrics', lyr] if lyr else []))
        lite('beats', f'{P}/audio/song.wav', f'{P}/data/music.json')
    m = json.load(open(f'{P}/data/music.json'))
    write_auto(P, duration=round(dur(f'{P}/media/base.mp4'), 3), beats=m.get('beats', []), bars=m.get('bars', []), bpm=m.get('bpm'))
    W = json.load(open(glob.glob(f'{P}/data/transcript/*.words.json')[0]))['words']
    lines, cur, last = [], [], None
    for w in W:
        s, e = w['start_ms'] / 1000, w['end_ms'] / 1000
        if cur and (s - last > 0.35 or len(cur) >= 8): lines.append(cur); cur = []
        cur.append((s, w['text'])); last = e
    if cur: lines.append(cur)
    drops = m.get('drop_candidates') or ([m['drop']] if m.get('drop') else []) + [{'t': t} for t in m.get('bass_rises', [])]
    with open(f'{P}/data/lyrics.txt', 'w', encoding='utf-8') as f:
        f.write(f"# bpm {m.get('bpm')}  ·  bass tăng mạnh / drop: {', '.join(str(d['t']) for d in drops if d) or '—'}\n")
        f.write(f"# phách: {', '.join(f'{b:.2f}' for b in m.get('beats', [])[:48])}\n")
        for L in lines: f.write(f'{L[0][0]:6.2f}  ' + '  '.join(f'{t}@{s:.2f}' for s, t in L) + '\n')
    print(open(f'{P}/data/lyrics.txt', encoding='utf-8').read())
    print('Lưu ý: lời hát chép tự động hay sai chữ (vd "bling bling" → "bờ linh linh") — sửa theo lời thật, giữ giờ.')

def cmd_matte(a):
    P = os.path.abspath(a.proj)
    if RC(): sh(['reelcrew', 'matte', f'{P}/media/base.mp4', '--out', f'{P}/media/cut.webm', '--quality', a.quality, '--force'])
    else:
        if not os.path.exists(RVM): sys.exit('Thiếu model tách người: chạy `dfx.py setup`.')
        lite('matte', f'{P}/media/base.mp4', f'{P}/media/cut.webm', '--model', RVM, '--ratio', a.ratio)
    write_auto(P, hasCut=True)

def cmd_heads(a):
    P = os.path.abspath(a.proj)
    ts, t = [], a.from_
    while t <= a.to + 1e-6: ts.append(round(t, 2)); t += a.step
    if RC(): sh(['reelcrew', 'matte', 'heads', f'{P}/media/base.mp4', '--at', ','.join(map(str, ts)), '--out', f'{P}/data/heads.json'])
    else:
        cut = f'{P}/media/cut.webm'
        lite('heads', f'{P}/media/base.mp4', f'{P}/data/heads.json', '--from', a.from_, '--to', a.to, '--step', a.step, *(['--cut', cut] if os.path.exists(cut) else []))
    h = json.load(open(f'{P}/data/heads.json'))
    rows = [[t] + list(v) for t, v in zip(h['times'], h['heads']) if v]
    extra = f"window.HEAD_H={h['headH']};\n" if h.get('headH') else ''
    open(f'{P}/data/heads.js', 'w').write('window.HEADS=' + json.dumps(rows) + ';\n' + extra)
    print(f'{len(rows)} điểm đầu → data/heads.js  (x, y, đỉnh đầu)')

def capture(P, out, *args):
    sh(['node', f'{SK}/scripts/capture.mjs', f'{P}/index.html', out, *map(str, args)])

def cmd_shots(a):
    P = os.path.abspath(a.proj); out = f'{P}/renders/shots'
    shutil.rmtree(out, ignore_errors=True)
    capture(P, out, '--times', a.times)
    files = sorted(glob.glob(f'{out}/t_*.jpg')); n = len(files)
    lst = f'{out}/list.txt'; open(lst, 'w').write(''.join(f"file '{os.path.basename(f)}'\n" for f in files))
    sh(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-vf', f'scale=270:480,tile={min(n, 6)}x{math.ceil(n / 6)}', '-frames:v', '1', f'{out}/sheet.jpg'])
    print(f'→ {out}/sheet.jpg')

def cmd_render(a):
    P = os.path.abspath(a.proj); fr = f'{P}/renders/frames'; os.makedirs(fr, exist_ok=True)
    cfg = load_cues(P)['cfg']; D = cfg.get('duration') or dur(f'{P}/media/base.mp4')
    N = int(round(D * 30)); f0 = int((a.from_ or 0) * 30); f1 = min(N, int(math.ceil((a.to or D) * 30)))
    if a.from_ is None and a.to is None:
        for f in glob.glob(f'{fr}/f_*.jpg'): os.remove(f)
    step = math.ceil((f1 - f0) / a.workers)
    procs = [subprocess.Popen(['node', f'{SK}/scripts/capture.mjs', f'{P}/index.html', fr, str(s), str(min(f1, s + step))])
             for s in range(f0, f1, step)]
    if any(p.wait() for p in procs): sys.exit('capture lỗi')
    miss = [i for i in range(N) if not os.path.exists(f'{fr}/f_{i:05d}.jpg')]
    if miss: sys.exit(f'thiếu {len(miss)} khung, vd {miss[:5]} — chạy render không có --from/--to')
    sh(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-framerate', '30', '-i', f'{fr}/f_%05d.jpg', '-frames:v', str(N), '-c:v', 'libx264', '-crf', '17',
        '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f'{P}/renders/picture.mp4'])
    print(f'→ {P}/renders/picture.mp4  ({N} khung)')

# ---------------- âm thanh ----------------
def sfx_file(P, name):
    if os.path.isabs(name) or os.path.exists(os.path.join(P, name)):
        f = name if os.path.isabs(name) else os.path.join(P, name); return f if os.path.exists(f) else None
    for d in [f'{P}/audio/sfx', f'{SK}/shared/sfx']:
        for e in SFX_EXT:
            if os.path.exists(f'{d}/{name}{e}'): return f'{d}/{name}{e}'
    return None

def peak_db(f):
    out = subprocess.run(['ffmpeg', '-nostdin', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = re.search(r'max_volume: (-?[\d.]+) dB', out); return float(m.group(1)) if m else 0.0

def cmd_mix(a):
    P = os.path.abspath(a.proj); d = load_cues(P)
    D = d['cfg'].get('duration') or dur(f'{P}/media/base.mp4')
    cues = [{'sound': c['sfx'], 't': round(c['t'], 3), 'db': c.get('sfxDb', a.db)} for c in d['cues'] if c.get('sfx')]
    for c in cues:  # âm có sẵn trong gói (shared/sfx) hoặc file → đường dẫn tuyệt đối
        f = sfx_file(P, c['sound']);  c['sound'] = f or c['sound']
    out = f'{P}/audio/final-mix.wav'
    if RC():
        names = sorted({c['sound'] for c in cues if not os.path.isabs(c['sound']) and ':' not in c['sound']})
        if names: sh(['reelcrew', 'sfx', 'need', *names, '--dir', f'{P}/audio/sfx', '--free'])
        mix = {'duration': round(D, 3), 'sfx_dir': f'{P}/audio/sfx', 'music': {'volume': 1, 'duck': False,
               'beds': [{'file': f'{P}/audio/song.wav', 'fade_in': 0, 'fade_out': 0.3}]}, 'cues': cues}
        json.dump(mix, open(f'{P}/audio/mix.json', 'w'), ensure_ascii=False, indent=1)
        sh(['reelcrew', 'mix', 'audio/mix.json', '--out', 'audio/final-mix.wav', '--force'], cwd=P)
    else:
        miss = [c['sound'] for c in cues if not os.path.isabs(c['sound'])]
        if miss: print('⚠ bỏ qua âm không có trong shared/sfx:', ', '.join(sorted(set(miss))), '(xem shared/sfx/README.md)')
        cues = [c for c in cues if os.path.isabs(c['sound'])]
        ins, flt, peaks = ['-i', f'{P}/audio/song.wav'], [], {}
        for i, c in enumerate(cues, 1):
            ins += ['-i', c['sound']]; pk = peaks.setdefault(c['sound'], peak_db(c['sound'])); ms = int(c['t'] * 1000)
            flt.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,volume={c["db"] - pk:.2f}dB,adelay={ms}|{ms}[s{i}]')
        flt.append('[0:a]aresample=48000,aformat=channel_layouts=stereo' + f',afade=t=out:st={max(0, D - 0.3):.2f}:d=0.3[m]')
        flt.append('[m]' + ''.join(f'[s{i}]' for i in range(1, len(cues) + 1)) + f'amix=inputs={len(cues) + 1}:duration=first:normalize=0,alimiter=limit=0.95[o]')
        sh(['ffmpeg', '-nostdin', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(flt), '-map', '[o]', '-t', f'{D:.3f}', '-ar', '48000', out])
    print(f'→ audio/final-mix.wav · {len(cues)} sfx')

def loudnorm_mux(pic, wav, out, lufs=-14):
    s = f'loudnorm=I={lufs}:TP=-1:LRA=11'
    err = subprocess.run(['ffmpeg', '-nostdin', '-i', wav, '-af', s + ':print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = json.loads(err[err.rindex('{'):err.rindex('}') + 1])
    s2 = (s + f":measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
          f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    sh(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', pic, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', s2, '-ar', '48000',
        '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out])

def lufs_of(f):
    err = subprocess.run(['ffmpeg', '-nostdin', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', err); return float(m[-1]) if m else None

def cmd_final(a):
    P = os.path.abspath(a.proj); R = f'{P}/renders'; N = a.name
    if RC(): sh(['reelcrew', 'deliver', f'{R}/picture.mp4', '--audio', f'{P}/audio/final-mix.wav', '--out', f'{R}/main.mp4', '--lufs', '-14', '--force'])
    else: loudnorm_mux(f'{R}/picture.mp4', f'{P}/audio/final-mix.wav', f'{R}/main.mp4')
    outro = {'agentvid': f'{SK}/shared/outro-reelcrew-agentvid-9x16.mp4', 'reelcrew': f'{SK}/shared/outro-reelcrew-9x16.mp4'}.get(a.outro, a.outro)
    tmp = f'{R}/.{N}.tmp.mp4'
    if a.outro == 'none': shutil.copy(f'{R}/main.mp4', tmp)
    else:
        sh(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', f'{R}/main.mp4', '-i', outro, '-filter_complex',
            '[0:v]fps=30,format=yuv420p,setsar=1[v0];[1:v]scale=1080:1920,fps=30,format=yuv420p,setsar=1[v1];'
            '[0:a]aresample=48000,aformat=channel_layouts=stereo[a0];[1:a]aresample=48000,aformat=channel_layouts=stereo[a1];'
            '[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]', '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '19', '-preset', 'fast',
            '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', tmp])
    os.replace(tmp, f'{R}/{N}.mp4')
    sh(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', str(a.cover), '-i', f'{R}/picture.mp4', '-frames:v', '1', '-q:v', '2', f'{R}/anh-bia.jpg'])
    D = dur(f'{R}/{N}.mp4')
    sh(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', f'{R}/{N}.mp4', '-vf', f'fps=12/{D},scale=270:480,tile=6x2', '-frames:v', '1', f'{R}/sheet.jpg'])
    if RC(): subprocess.run(['reelcrew', 'check', f'{R}/{N}.mp4', '--size', '1080x1920', '--fps', '30', '--lufs', '-14'])
    else: print(f'kiểm tra: {D:.1f} s · {lufs_of(f"{R}/{N}.mp4")} LUFS (đích -14) · {os.path.getsize(f"{R}/{N}.mp4") / 1e6:.1f} MB · xem {R}/sheet.jpg')
    print(f'→ {R}/{N}.mp4  ({D:.1f} s)')

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
sp = ap.add_subparsers(dest='cmd', required=True)
sp.add_parser('setup')
p = sp.add_parser('init'); p.add_argument('proj'); p.add_argument('--src', required=True); p.add_argument('--from', dest='from_', type=float)
p.add_argument('--to', type=float); p.add_argument('--fit', default='cover', choices=['cover', 'blur']); p.add_argument('--example'); p.add_argument('--crop', help="auto | w:h:x:y — cắt viền đen trước khi đưa về 9:16")
p = sp.add_parser('analyze'); p.add_argument('proj'); p.add_argument('--lang', default='vi'); p.add_argument('--model', default='small', help='lite: tiny|base|small|medium'); p.add_argument('--lyrics', help='lite: file lời bài thật (mặc định data/loi-bai.txt)')
p = sp.add_parser('matte'); p.add_argument('proj'); p.add_argument('--quality', default='balanced'); p.add_argument('--ratio', type=float, default=0.3, help='lite: 0.25–0.5, cao hơn = viền tóc kỹ hơn, chậm hơn')
p = sp.add_parser('heads'); p.add_argument('proj'); p.add_argument('--from', dest='from_', type=float, required=True); p.add_argument('--to', type=float, required=True); p.add_argument('--step', type=float, default=0.1)
p = sp.add_parser('shots'); p.add_argument('proj'); p.add_argument('times')
p = sp.add_parser('render'); p.add_argument('proj'); p.add_argument('--workers', type=int, default=4); p.add_argument('--from', dest='from_', type=float); p.add_argument('--to', type=float)
p = sp.add_parser('mix'); p.add_argument('proj'); p.add_argument('--db', type=float, default=-16)
p = sp.add_parser('final'); p.add_argument('proj'); p.add_argument('name'); p.add_argument('--outro', default='agentvid'); p.add_argument('--cover', type=float, default=1.0)
a = ap.parse_args()
globals()['cmd_' + a.cmd](a)
