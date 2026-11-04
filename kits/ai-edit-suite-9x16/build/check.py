import subprocess, sys, time, socket, json
from playwright.sync_api import sync_playwright
CHROME="/Users/luongthanhvanlong/Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell"
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s=socket.socket(); s.bind(("127.0.0.1",0)); port=s.getsockname()[1]; s.close()
srv=subprocess.Popen([sys.executable,"-m","http.server",str(port),"--bind","127.0.0.1"],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=CHROME)
        p=b.new_page(viewport={"width":1080,"height":1920})
        p.goto(f"http://127.0.0.1:{port}/build/scene.html", wait_until="networkidle")
        p.wait_for_timeout(500)
        for t in [1.9,4.6,6.6,9.2,12.6,17.2,23.0,29.6,34.6]:
            r=p.evaluate("""(t)=>{ window.__seek(t);
              const out=[]; const W=1080,H=1920;
              document.querySelectorAll('#stage *').forEach(el=>{
                const st=getComputedStyle(el);
                if(st.visibility==='hidden'||st.display==='none'||parseFloat(st.opacity)<0.05) return;
                if(el.closest('.grain')) return;
                const r=el.getBoundingClientRect();
                if(r.width<2||r.height<2) return;
                if(r.left<-4||r.right>W+4||r.top<-4||r.bottom>H+4){
                  out.push({k:'OUT', tag:el.tagName, cls:el.className.toString().slice(0,28), txt:(el.textContent||'').trim().slice(0,26),
                            l:Math.round(r.left), t:Math.round(r.top), rr:Math.round(r.right), b:Math.round(r.bottom)});
                }
                if(el.scrollHeight-el.clientHeight>4 && st.overflow!=='visible' && el.children.length<30){
                  out.push({k:'CLIP', tag:el.tagName, cls:el.className.toString().slice(0,28), txt:(el.textContent||'').trim().slice(0,26),
                            sh:el.scrollHeight, ch:el.clientHeight});
                }
              });
              return out.slice(0,14);
            }""", t)
            print(f"--- t={t}: {len(r)} issue(s)")
            for x in r: print("   ", x)
        b.close()
finally:
    srv.terminate()
