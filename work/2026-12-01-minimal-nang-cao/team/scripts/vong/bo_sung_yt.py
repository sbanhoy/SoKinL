#!/usr/bin/env python3
"""Bổ sung kho từ YouTube Shorts @drarthurbrooks (anh Long duyệt "bổ sung kho" 07/12).

Mỗi short: tải bản <=640p không tiếng vào tmp → loc_truoc chấm → diem>=2 và không trùng độ dài
với reel IG đúng phong cách → tải bản đẹp + info.json vào reels/yt_<id>.mp4, thêm dòng ffprobe.
Xoá bản tạm. Ghi vong2/loc/bo-sung-yt.tsv. Chạy lại được (bỏ id đã có trong tsv).
"""
import json, os, random, subprocess, sys, time
S = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, S)
import loc_truoc as lt
GOC = os.path.dirname(os.path.dirname(os.path.dirname(S)))
REELS = os.path.join(GOC, "reels"); TMP = os.path.join(GOC, "vong2", "loc", "tmp-yt")
OUT = os.path.join(GOC, "vong2", "loc", "bo-sung-yt.tsv"); FFP = os.path.join(GOC, "team", "n12-ffprobe.tsv")
DS = sys.argv[1]  # tsv id\t...
YT = ["uvx", "yt-dlp", "--no-warnings", "-q"]

def ig_dai():
    out = []
    for l in open(os.path.join(GOC, "vong2", "loc", "loc-truoc.tsv")).read().split("\n")[1:]:
        p = l.split("\t")
        if len(p) == 5 and int(p[4]) >= 2: out.append(float(p[1]))
    return out

def main():
    os.makedirs(TMP, exist_ok=True)
    xong = set()
    if os.path.exists(OUT):
        xong = {l.split("\t")[0] for l in open(OUT)}
    else:
        open(OUT, "w").write("id\tgiay\txanh\ttrang\tdiem\tket\n")
    igd = ig_dai()
    ids = [l.split("\t")[0].split("\\t")[0] for l in open(DS) if l.strip()]
    for vid in ids:
        if vid in xong: continue
        tam = os.path.join(TMP, vid + ".mp4")
        r = subprocess.run(YT + ["-f", "bv*[height<=640][ext=mp4]/bv*[height<=640]", "-o", tam,
                                 "https://www.youtube.com/shorts/" + vid], capture_output=True, text=True)
        if r.returncode or not os.path.exists(tam):
            open(OUT, "a").write("%s\t0\t0\t0\t0\tloi-tai:%s\n" % (vid, (r.stderr or "")[-80:].replace("\n", " ").replace("\t", " ")))
            time.sleep(5); continue
        d, ks = lt.khung(tam, 24)
        x = t = 0
        for k in ks:
            a, b = lt.loai_khung(k); x += a; t += b
        ket = "bo"
        if x + t >= 2:
            if any(abs(d - g) < 0.6 for g in igd):
                ket = "trung-ig"
            else:
                dich = os.path.join(REELS, "yt_" + vid)
                r2 = subprocess.run(YT + ["-f", "bv*[height<=1920][ext=mp4]+ba[ext=m4a]/b[ext=mp4]/b",
                                          "--merge-output-format", "mp4", "--write-info-json",
                                          "-o", dich + ".%(ext)s", "https://www.youtube.com/shorts/" + vid],
                                    capture_output=True, text=True)
                if r2.returncode == 0 and os.path.exists(dich + ".mp4"):
                    p = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                        "stream=width,height,r_frame_rate,codec_name:format=duration,size",
                                        "-of", "json", dich + ".mp4"], capture_output=True, text=True)
                    j = json.loads(p.stdout or "{}"); st = (j.get("streams") or [{}])[0]; fm = j.get("format", {})
                    a_, b_ = (st.get("r_frame_rate", "0/1").split("/") + ["1"])[:2]
                    fps = float(a_) / float(b_ or 1) if float(b_ or 1) else 0
                    open(FFP, "a").write("yt_%s\t%.2f\t%s\t%s\t%.2f\t%s\t1\t%s\n" % (
                        vid, float(fm.get("duration", d)), st.get("width"), st.get("height"), fps,
                        st.get("codec_name"), fm.get("size")))
                    ket = "vao-kho"
                else:
                    ket = "loi-tai-dep"
        open(OUT, "a").write("%s\t%.1f\t%d\t%d\t%d\t%s\n" % (vid, d, x, t, x + t, ket))
        os.remove(tam)
        print(time.strftime("%H:%M:%S"), vid, x + t, ket, flush=True)
        time.sleep(random.uniform(2, 5))
    print("XONG", flush=True)

if __name__ == "__main__":
    main()
