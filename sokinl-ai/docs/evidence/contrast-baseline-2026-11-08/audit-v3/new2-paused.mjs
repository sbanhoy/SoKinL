import path from "node:path"; import zlib from "node:zlib"; import { pathToFileURL } from "node:url";
import { loadPuppeteer, findChrome, parseColor, relativeLuminance100 } from "../../tools/kit-style-contrast.mjs";
const W=path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/%20/g," ")),"..","..");
const ratioOf=(a,b)=>{const la=relativeLuminance100(a)/100,lb=relativeLuminance100(b)/100;return (Math.max(la,lb)+0.05)/(Math.min(la,lb)+0.05);};
function dec(buf){let p=8,w=0,h=0,ct=6,id=[];while(p+8<=buf.length){const len=buf.readUInt32BE(p),t=buf.toString("ascii",p+4,p+8),d=buf.subarray(p+8,p+8+len);if(t==="IHDR"){w=d.readUInt32BE(0);h=d.readUInt32BE(4);ct=d[9];}else if(t==="IDAT")id.push(d);else if(t==="IEND")break;p+=12+len;}
 const ch=ct===6?4:ct===2?3:1,raw=zlib.inflateSync(Buffer.concat(id)),st=w*ch,out=Buffer.alloc(st*h);
 for(let y=0,rp=0;y<h;y++){const f=raw[rp++],line=raw.subarray(rp,rp+st);rp+=st;const prev=y?out.subarray((y-1)*st,y*st):Buffer.alloc(st),cur=out.subarray(y*st,(y+1)*st);
  for(let i=0;i<st;i++){const a=i>=ch?cur[i-ch]:0,b=prev[i],c=i>=ch?prev[i-ch]:0;let v=line[i];if(f===1)v+=a;else if(f===2)v+=b;else if(f===3)v+=Math.floor((a+b)/2);else if(f===4){const q=a+b-c,pa=Math.abs(q-a),pb=Math.abs(q-b),pc=Math.abs(q-c);v+=pa<=pb&&pa<=pc?a:pb<=pc?b:c;}cur[i]=v&255;}}
 return {w,h,ch,data:out};}
const p=loadPuppeteer(); const browser=await p.launch({executablePath:findChrome(),args:["--no-sandbox","--allow-file-access-from-files","--hide-scrollbars"]});
const page=await browser.newPage(); await page.setViewport({width:1080,height:1920});
await page.goto(pathToFileURL(path.join(W,"tmp","audit-v2","build","kit-travel-spot__mono-changelog","index.html")).href,{waitUntil:"domcontentloaded"});
await page.addStyleTag({content:"*{animation-play-state:paused !important;transition:none !important;}"});
await new Promise(r=>setTimeout(r,800));
const info=await page.evaluate(([sel,text])=>{const own=(el)=>{let o="";for(const n of el.childNodes){if(n.nodeType!==3)continue;const x=String(n.nodeValue||"").replace(/\s+/g," ").trim();if(!x)continue;o=o?o+" "+x:x;}return o.slice(0,80);};
 const el=[...document.querySelectorAll(sel)].find(e=>own(e)===text); if(!el) return null; const r=el.getBoundingClientRect(); const cs=getComputedStyle(el);
 return {x:Math.max(0,Math.floor(r.left)),y:Math.max(0,Math.floor(r.top)),w:Math.max(1,Math.ceil(r.width)),h:Math.max(1,Math.ceil(r.height)),fg:cs.webkitTextFillColor||cs.color};},["div.scene-title","4 ĐIỂM DỪNG VỪA SỨC"]);
const clip={x:info.x,y:info.y,width:Math.min(info.w,1080-info.x),height:Math.min(info.h,1920-info.y)};
await page.addStyleTag({content:".h,.h *{color:transparent !important;-webkit-text-fill-color:transparent !important;text-shadow:none !important;-webkit-text-stroke:0 transparent !important;}"});
await page.evaluate(([sel,text])=>{const own=(el)=>{let o="";for(const n of el.childNodes){if(n.nodeType!==3)continue;const x=String(n.nodeValue||"").replace(/\s+/g," ").trim();if(!x)continue;o=o?o+" "+x:x;}return o.slice(0,80);};const el=[...document.querySelectorAll(sel)].find(e=>own(e)===text);if(el)el.classList.add("h");},["div.scene-title","4 ĐIỂM DỪNG VỪA SỨC"]);
const img=dec(Buffer.from(await page.screenshot({clip,type:"png"})));
const T=img.w*img.h,m2=new Map();for(let i=0,p2=0;i<T;i++,p2+=img.ch){const k=((img.data[p2]>>3)<<16)|((img.data[p2+1]>>3)<<8)|(img.data[p2+2]>>3);const c=m2.get(k)||{r:0,g:0,b:0,n:0};c.r+=img.data[p2];c.g+=img.data[p2+1];c.b+=img.data[p2+2];c.n++;m2.set(k,c);}
const cl=[...m2.values()].map(c=>({r:Math.round(c.r/c.n),g:Math.round(c.g/c.n),b:Math.round(c.b/c.n),share:c.n/T})).sort((a,b)=>b.share-a.share).filter(c=>c.share>=0.02).slice(0,6);
const fg=parseColor(info.fg); console.log("paused-anim:",JSON.stringify(cl.map(c=>`rgb(${c.r},${c.g},${c.b})@${(c.share*100).toFixed(1)}% r=${ratioOf(fg,c).toFixed(2)}`)),"fg",info.fg,"box",info.w+"x"+info.h);
await browser.close(); process.exit(0);
