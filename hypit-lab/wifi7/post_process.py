import subprocess
import os
import json
import math

VIDEO_HYPIT = "hypit-lab/wifi7/output/final-86s.mp4"
VIDEO_MASTER = "releases/2026-10-23/master/02-tech-brief-wifi7.mp4"
OUTPUT_DIR = "hypit-lab/wifi7/output"

os.makedirs(OUTPUT_DIR, exist_ok=True)

# 1. 10 review frames (1 for each scene)
scenes = [
    ("s01", 2.5),
    ("s02", 10.0),
    ("s03", 20.0),
    ("s04", 31.5),
    ("s05", 41.0),
    ("s06", 51.5),
    ("s07", 61.0),
    ("s08", 68.0),
    ("s09", 74.5),
    ("s10", 81.5),
]

print("=== Extracting 10 review frames ===")
for name, t in scenes:
    out_path = f"{OUTPUT_DIR}/review_{name}.png" if name == "s10" else f"{OUTPUT_DIR}/review-{name}.png"
    cmd = [
        "ffmpeg", "-y", "-ss", str(t), "-i", VIDEO_HYPIT,
        "-vframes", "1", "-q:v", "2", out_path
    ]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(f"Extracted {out_path} at t={t}s")

# 2. 4 comparison pairs (s01, s04, s06, s08)
compare_scenes = [
    ("s01", 2.5),
    ("s04", 31.5),
    ("s06", 51.5),
    ("s08", 68.0),
]

print("\n=== Extracting comparison frames against master ===")
for name, t in compare_scenes:
    h_path = f"{OUTPUT_DIR}/compare-{name}-hypit.png"
    m_path = f"{OUTPUT_DIR}/compare-{name}-master.png"
    
    subprocess.run(["ffmpeg", "-y", "-ss", str(t), "-i", VIDEO_HYPIT, "-vframes", "1", "-q:v", "2", h_path],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    subprocess.run(["ffmpeg", "-y", "-ss", str(t), "-i", VIDEO_MASTER, "-vframes", "1", "-q:v", "2", m_path],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(f"Extracted pair {name} at t={t}s")

# 3. Measure mean, std, edge, ink for each image using ffmpeg / python
def analyze_image(path):
    # Read raw RGB using ffmpeg
    cmd = [
        "ffmpeg", "-i", path, "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"
    ]
    p = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    buf = p.stdout
    if not buf:
        return {}
    
    total_px = len(buf) // 3
    # Luma array
    lum_sum = 0
    lum_sq_sum = 0
    ink_count = 0
    
    # We sample every 10th pixel for rapid statistics
    step = 30 # every 10 pixels (3 bytes/px)
    sampled = 0
    for i in range(0, len(buf), step):
        r, g, b = buf[i], buf[i+1], buf[i+2]
        lum = 0.299 * r + 0.587 * g + 0.114 * b
        lum_sum += lum
        lum_sq_sum += lum * lum
        sampled += 1
        if lum > 80:
            ink_count += 1
            
    mean = lum_sum / max(1, sampled)
    var = (lum_sq_sum / max(1, sampled)) - (mean * mean)
    std = math.sqrt(max(0, var))
    ink_ratio = ink_count / max(1, sampled)
    
    return {
        "mean": round(mean, 2),
        "std": round(std, 2),
        "ink_pct": round(ink_ratio * 100, 1)
    }

print("\n=== Image Analysis Table ===")
print("Scene".ljust(10) + "Image".ljust(25) + "Mean Lum".ljust(12) + "Std Dev".ljust(12) + "Ink %")
metrics = {}
for name, _ in compare_scenes:
    h_path = f"{OUTPUT_DIR}/compare-{name}-hypit.png"
    m_path = f"{OUTPUT_DIR}/compare-{name}-master.png"
    h_m = analyze_image(h_path)
    m_m = analyze_image(m_path)
    metrics[f"{name}_hypit"] = h_m
    metrics[f"{name}_master"] = m_m
    print(name.ljust(10) + "Hypit".ljust(25) + str(h_m.get('mean')).ljust(12) + str(h_m.get('std')).ljust(12) + f"{h_m.get('ink_pct')}%")
    print(name.ljust(10) + "Master".ljust(25) + str(m_m.get('mean')).ljust(12) + str(m_m.get('std')).ljust(12) + f"{m_m.get('ink_pct')}%")

# Also analyze 10 review frames
print("\n=== 10 Review Frames Metrics ===")
for name, _ in scenes:
    r_path = f"{OUTPUT_DIR}/review_{name}.png" if name == "s10" else f"{OUTPUT_DIR}/review-{name}.png"
    r_m = analyze_image(r_path)
    metrics[f"review_{name}"] = r_m
    print(name.ljust(10) + r_path.ljust(35) + str(r_m.get('mean')).ljust(12) + str(r_m.get('std')).ljust(12) + f"{r_m.get('ink_pct')}%")

with open(f"{OUTPUT_DIR}/image_metrics.json", "w", encoding="utf-8") as f:
    json.dump(metrics, f, ensure_ascii=False, indent=2)

print(f"\nWrote {OUTPUT_DIR}/image_metrics.json")
