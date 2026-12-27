# ve-pho.py <ra.png> <tệp...>: lưới phổ (40 Hz - 16 kHz, thang log) kèm dạng sóng và vạch mốc canh, để soi tiếng bằng mắt. Chạy bằng .venv-vfx (numpy + PIL).
import json, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
W, H, S, SR = 300, 190, 40, 48000
def o(p, moc):
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", str(p), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32); dai = max(0.6, len(x) / SR); x = np.pad(x, (1024, int(dai * SR) - len(x) + 3072))
    c = np.linspace(0, len(x) - 4096, W).astype(int); Z = np.abs(np.fft.rfft(x[c[:, None] + np.arange(2048)] * np.hanning(2048), 8192)); f = np.geomspace(16000, 40, H); i = np.minimum((f / SR * 8192).astype(int), 4096); D = 20 * np.log10(Z[:, i].T + 1e-9); D = np.clip((D - D.max() + 65) / 65, 0, 1)
    a = np.stack([np.clip(D * 2.2 - 0.6, 0, 1), np.clip(D * 1.6 - 0.75, 0, 1) ** 0.8, np.clip(np.sin(D * 3.0) * 0.7, 0, 1)], -1); im = Image.new("RGB", (W, H + S), (16, 16, 20)); im.paste(Image.fromarray((a * 255).astype(np.uint8)), (0, 0)); d = ImageDraw.Draw(im)
    for k in range(W): v = np.abs(x[c[k]: c[k] + max(1, (c[1] - c[0]) * 2)]).max() / (np.abs(x).max() + 1e-9); d.line((k, H + S / 2 - v * S / 2, k, H + S / 2 + v * S / 2), fill=(120, 200, 255))
    if moc is not None: m = moc / 1000 / dai * W; d.line((m, 0, m, H + S), fill=(255, 80, 80))
    d.text((5, 3), f"{Path(p).stem}  {dai:.2f}s", fill=(255, 255, 255)); return im
def main():
    k = Path(__file__).parent / "kho-tieng.json"; K = json.loads(k.read_text()) if k.exists() else {}; T = [o(p, K.get(Path(p).stem, {}).get("moc_ms")) for p in sys.argv[2:]]; c = 7; L = Image.new("RGB", (c * (W + 4), -(-len(T) // c) * (H + S + 4)))
    for j, t in enumerate(T): L.paste(t, (j % c * (W + 4), j // c * (H + S + 4)))
    L.save(sys.argv[1])
main()
