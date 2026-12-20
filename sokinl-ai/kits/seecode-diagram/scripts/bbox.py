# Tìm khung chứa nội dung sơ đồ trong khung cuối của build/spec.mp4: điểm lệch khỏi màu nền > TOL (xám), bỏ viền 12 px.
# In "W H X Y" (đã chừa lề M px). Chỉ dùng thư viện chuẩn.
import subprocess, sys
src = sys.argv[1]; M = int(sys.argv[2]) if len(sys.argv) > 2 else 60; TOL = 10
probe = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height", "-of", "csv=p=0", src], capture_output=True, text=True, check=True).stdout.strip().split(",")
W, H = int(probe[0]), int(probe[1])
raw = subprocess.run(["ffmpeg", "-v", "error", "-sseof", "-0.3", "-i", src, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True, check=True).stdout
bg = sorted(raw[(H // 2) * W + 20: (H // 2) * W + 60])[20]
B = 12; xs, ys = [], []
for y in range(B, H - B, 2):
    row = raw[y * W: (y + 1) * W]
    hit = [x for x in range(B, W - B, 2) if abs(row[x] - bg) > TOL]
    if hit: ys.append(y); xs.append(hit[0]); xs.append(hit[-1])
if not ys: print(W, H, 0, 0); sys.exit()
x0, x1, y0, y1 = max(min(xs) - M, 0), min(max(xs) + M, W), max(min(ys) - M, 0), min(max(ys) + M, H)
print((x1 - x0) // 2 * 2, (y1 - y0) // 2 * 2, x0, y0)
