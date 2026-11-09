// Đo ĐỘC LẬP vài entry thật trong báo cáo v3 (và 1 entry v2 đã biến mất).
import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib"; import { pathToFileURL } from "node:url";
import { loadPuppeteer, findChrome, parseColor, relativeLuminance100 } from "../../tools/kit-style-contrast.mjs";
const W = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/%20/g, " ")), "..", "..");
const BRIDGE = path.join(W, "sokinl-ai", "app", "tools", "framejam-bridge.mjs");
const T = JSON.parse(fs.readFileSync(path.join(W, "tmp", "audit-v2", "verify-targets.json"), "utf8"));
const ratioOf = (a, b) => { const la = relativeLuminance100(a) / 100, lb = relativeLuminance100(b) / 100; return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); };
function dec(buf){let p=8,w=0,h=0,ct=6,id=[];while(p+8<=buf.length){const len=buf.readUInt32BE(p),t=buf.toString("ascii",p+4,p+8),d=buf.subarray(p+8,p+8+len);if(t==="IHDR"){w=d.readUInt32BE(0);h=d.readUInt32BE(4);ct=d[9];}else if(t==="IDAT")id.push(d);else if(t==="IEND")break;p+=12+len;}
 const ch=ct===6?4:ct===2?3:1,raw=zlib.inflateSync(Buffer.concat(id)),st=w*ch,out=Buffer.alloc(st*h);
 for(let y=0,rp=0;y<h;y++){const f=raw[rp++],line=raw.subarray(rp,rp+st);rp+=st;const prev=y?out.subarray((y-1)*st,y*st):Buffer.alloc(st),cur=out.subarray(y*st,(y+1)*st);
  for(let i=0;i<st;i++){const a=i>=ch?cur[i-ch]:0,b=prev[i],c=i>=ch?prev[i-ch]:0;let v=line[i];if(f===1)v+=a;else if(f===2)v+=b;else if(f===3)v+=Math.floor((a+b)/2);else if(f===4){const q=a+b-c,pa=Math.abs(q-a),pb=Math.abs(q-b),pc=Math.abs(q-c);v+=pa<=pb&&pa<=pc?a:pb<=pc?b:c;}cur[i]=v&255;}}
 return {w,h,ch,data:out};}
function cl(img,minShare=0.02){const TT=img.w*img.h,m=new Map();for(let i=0,p=0;i<TT;i++,p+=img.ch){const r=img.data[p],g=img.data[p+1],b=img.data[p+2],k=((r>>3)<<16)|((g>>3)<<8)|(b>>3);const c=m.get(k)||{r:0,g:0,b:0,n:0};c.r+=r;c.g+=g;c.b+=b;c.n++;m.set(k,c);}
 return [...m.values()].map(c=>({r:Math.round(c.r/c.n),g:Math.round(c.g/c.n),b:Math.round(c.b/c.n),share:c.n/TT})).sort((a,b)=>b.share-a.share).filter(c=>c.share>=minShare);}
const browser=await (async()=>{const p=loadPuppeteer();return p.launch({executablePath:findChrome(),args:["--no-sandbox","--allow-file-access-from-files","--hide-scrollbars"]});})();
for(const t of T){
 const dest=path.join(W,"tmp","audit-v2","build",`${t.kit}__${t.style}`);
 if(!fs.existsSync(path.join(dest,"framejam-style.css"))){
  const kitDir=path.join(W,"kits",t.kit); fs.rmSync(dest,{recursive:true,force:true}); fs.mkdirSync(dest,{recursive:true});
  fs.cpSync(kitDir,dest,{recursive:true,filter:(s)=>{const r=path.relative(kitDir,s);return !r||!r.split(path.sep).some(x=>["node_modules",".git","renders","out","archive"].includes(x));}});
  const bridge=await import(pathToFileURL(BRIDGE).href); bridge.applyFramejamStyleToProject(dest,{styleId:t.style,kitId:t.kit});
 }
 const page=await browser.newPage(); await page.setViewport({width:1080,height:1920});
 await page.goto(pathToFileURL(path.join(dest,"index.html")).href,{waitUntil:"domcontentloaded"}); await new Promise(r=>setTimeout(r,800));
 if(t.at!=null) await page.evaluate((at)=>{const tl=window.__timelines&&(window.__timelines.main||Object.values(window.__timelines)[0]);if(tl&&typeof tl.seek==="function"){tl.pause();tl.seek(at);}},t.at);
 await new Promise(r=>setTimeout(r,60));
 const info=await page.evaluate(([sel,text])=>{const own=(el)=>{let o="";for(const n of el.childNodes){if(n.nodeType!==3)continue;const x=String(n.nodeValue||"").replace(/\s+/g," ").trim();if(!x)continue;o=o?o+" "+x:x;}return o.slice(0,80);};
  const els=[...document.querySelectorAll(sel)].map(el=>({el,own:own(el)})).filter(x=>x.own===text);
  if(!els.length) return null; const el=els[0].el; const r=el.getBoundingClientRect(); const cs=getComputedStyle(el);
  let op=1,n=el; while(n&&n.nodeType===1){const o=parseFloat(getComputedStyle(n).opacity);op*=Number.isFinite(o)?o:1;if(n===document.body)break;n=n.parentElement;}
  return {x:Math.max(0,Math.floor(r.left)),y:Math.max(0,Math.floor(r.top)),w:Math.max(1,Math.ceil(r.width)),h:Math.max(1,Math.ceil(r.height)),fg:cs.webkitTextFillColor&&cs.webkitTextFillColor!=="currentcolor"?cs.webkitTextFillColor:cs.color,op,kids:el.querySelectorAll("*").length};},[t.selector,t.text]);
 if(!info){console.log(`${t.kit}/${t.style} ${t.selector} "${t.text}": KHÔNG tìm thấy`);await page.close();continue;}
 const clip={x:info.x,y:info.y,width:Math.min(info.w,1080-info.x),height:Math.min(info.h,1920-info.y)};
 await page.evaluate(([sel,text])=>{const own=(el)=>{let o="";for(const n of el.childNodes){if(n.nodeType!==3)continue;const x=String(n.nodeValue||"").replace(/\s+/g," ").trim();if(!x)continue;o=o?o+" "+x:x;}return o.slice(0,80);};const el=[...document.querySelectorAll(sel)].find(e=>own(e)===text);if(el)el.classList.add("audit-hide");},[t.selector,t.text]);
 await page.addStyleTag({content:".audit-hide,.audit-hide *{color:transparent !important;-webkit-text-fill-color:transparent !important;text-shadow:none !important;-webkit-text-stroke:0 transparent !important;}"});
 const img=dec(Buffer.from(await page.screenshot({clip,type:"png"})));
 const fg=parseColor(info.fg); const list=cl(img);
 const w=list.reduce((a,c)=>{const r=ratioOf(fg,c);return !a||r<a.ratio?{ratio:r,c}:a;},null);
 console.log(`${t.label}: ${t.kit}/${t.style} ${t.selector} "${t.text.slice(0,24)}" @${t.at??"load"} | cổng ${t.gateRatio} (${t.src}) | TÔI ĐO worst ${w?w.ratio.toFixed(2):"-"} @rgb(${w?[w.c.r,w.c.g,w.c.b].join(","):"-"})@${w?(w.c.share*100).toFixed(1):"-"}% box ${info.w}x${info.h} fg ${info.fg} con=${info.kids}`);
 await page.close();
}
await browser.close(); process.exit(0);
