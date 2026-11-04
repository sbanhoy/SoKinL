#!/usr/bin/env python3
"""Hỏi model vision (Antigravity proxy) về 1..n ảnh. Dùng: vision-ask.py "prompt" img1 [img2 ...]"""
import base64, json, os, sys, urllib.request, mimetypes

env = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".agents/state/gemini-provider.env")
key = ""
base = "http://127.0.0.1:9788/v1"
for line in open(env):
    if line.startswith("ADMIN_API_KEY="): key = line.split("=",1)[1].strip()
    if line.startswith("PROXY_BASE_URL="): base = line.split("=",1)[1].strip().rstrip("/")

prompt = sys.argv[1]; paths = sys.argv[2:]
content = [{"type":"text","text":prompt}]
for p in paths:
    mime = mimetypes.guess_type(p)[0] or "image/jpeg"
    b64 = base64.b64encode(open(p,"rb").read()).decode()
    content.append({"type":"image_url","image_url":{"url":f"data:{mime};base64,{b64}"}})
body = {"model": os.environ.get("VISION_MODEL","gemini-3.8-flash-high"),
        "messages":[{"role":"user","content":content}], "max_tokens": int(os.environ.get("VISION_MAX","1400"))}
req = urllib.request.Request(base+"/v1/chat/completions", data=json.dumps(body).encode(),
    headers={"Content-Type":"application/json","Authorization":"Bearer "+key})
try:
    r = json.loads(urllib.request.urlopen(req, timeout=180).read())
    print(r["choices"][0]["message"]["content"])
except urllib.error.HTTPError as e:
    print("HTTP", e.code, e.read()[:400].decode(errors="ignore")); sys.exit(1)
