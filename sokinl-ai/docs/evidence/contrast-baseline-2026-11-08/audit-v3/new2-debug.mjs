import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib"; import { pathToFileURL } from "node:url";
import { loadPuppeteer, findChrome, parseColor, relativeLuminance100 } from "../../tools/kit-style-contrast.mjs";
const W = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/%20/g, " ")), "..", "..");
const ratioOf=(a,b)=>{const la=relativeLuminance100(a)/100,lb=relativeLuminance100(b)/100;return (Math.max(la,lb)+0.05)/(Math.min(la,lb)+0.05);};
function dec(buf){let p=8,w=0,h=0,ct=6,id=[];while(p+8<=buf.length){const len=buf.readUInt32BE(p),t=buf.toString("ascii",p+4,p+8),d=buf.subarray(p+8,p+8+len);if(t==="IHDR"){w=d.readUInt32BE(0);h=d.readUInt32BE(4);ct=d[9];}else if(t==="IDAT")id.push(d);else if(t==="IEND")break;p+=12+len;}
 const ch=ct===6?4:ct===2?3:1,raw=zlib.inflateSync(Buffer.concat(id)),st=w*ch,out=Buffer.alloc(st*h);
 for(let y=0,rp=0;y<h;y++){const f=raw[rp++],line=raw.subarray(rp,rp+st);rp+=st;const prev=y?out.subarray((y-1)*st,y*st):Buffer.alloc(st),cur=out.subarray(y*st,(y+1)*st);
  for(let i=0;i<st;i++){const a=i>=ch?cur[i-ch]:0,b=prev[i],c=i>=ch?prev[i-ch]:0;let v=line[i];if(f===1)v+=a;else if(f===2)v+=b;else if(f===3)v+=Math.floor((a+b)/2);else if(f===4){const q=a+b-c,pa=Math.abs(q-a),pb=Math.abs(q-b),pc=Math.abs(q-c);v+=pa<=pb&&pa<=pc?a:pb<=pc?b:c;}cur[i]=v&255;}}
 return {w,h,ch,data:out};}
const browser=await (async()=>{const p=loadPuppeteer();return p.launch({executablePath:findChrome(),args:["--no-sandbox","--allow-file-access-from-files","--hide-scrollbars"]});})();
const dest=path.join(W,"tmp","audit-v2","build","kit-travel-spot__mono-changelog");
const page=await browser.newPage(); await page.setViewport({width:1080,height:1920});
await page.goto(pathToFileURL(path.join(dest,"index.html")).href,{waitUntil:"domcontentloaded"}); await new Promise(r=>setTimeout(r,800));
const list=await page.evaluate(([sel,text])=>{const own=(el)=>{let o="";for(const n of el.childNodes){if(n.nodeType!==3)continue;const x=String(n.nodeValue||"").replace(/\s+/g," ").trim();if(!x)continue;o=o?o+" "+x:x;}return o.slice(0,80);};
 return [...document.querySelectorAll(sel)].map(el=>({own:own(el),r:(()=>{const q=el.getBoundingClientRect();return {x:Math.round(q.left),y:Math.round(q.top),w:Math.round(q.width),h:Math.round(q.height)};})()})).filter(x=>x.own===text);},["div.scene-title","4 ĐIỂM DỪNG VỪA SỨC"]);
console.log("instances:",JSON.stringify(list));
for(const inst of list){
 await page.addStyleTag({content:".audit-hide,.audit-hide *{color:transparent !important;-webkit-text-fill-color:transparent !important;text-shadow:none !important;-webkit-text-stroke:0 transparent !important;}"});
 await page.evaluate(([sel,text,r])=>{const own=(el)=>{let o="";for(const n of el.childNodes){if(n.nodeType!==3)continue;const x=String(n.nodeValue||"").replace(/\s+/g," ").trim();if(!x)continue;o=o?o+" "+x:x;}return o.slice(0,80);};
  const el=[...document.querySelectorAll(sel)].find(e=>{const q=e.getBoundingClientRect();return own(e)===text&&Math.round(q.left)===r.x&&Math.round(q.top)===r.y;});if(el)el.classList.add("audit-hide");},["div.scene-title","4 ĐIỂM DỪNG VỪA SỨC",inst.r]);
 const clip={x:Math.max(0,inst.r.x),y:Math.max(0,inst.r.y),width:Math.min(inst.r.w,1080-inst.r.x),height:Math.min(inst.r.h,1920-inst.r.y)};
 const img=dec(Buffer.from(await page.screenshot({clip,type:"png"})));
 const T=img.w*img.h, m=new Map(); for(let i=0,p=0;i<T;i++,p+=img.ch){const k=((img.data[p]>>3)<<16)|((img.data[p+1]>>3)<<8)|(img.data[p+2]>>3);const c=m.get(k)||{r:0,g:0,b:0,n:0};c.r+=img.data[p];c.g+=img.data[p+1];c.b+=img.data[p+2];c.n++;m.set(k,c);}
 const cl=[...m.values()].map(c=>({r:Math.round(c.r/c.n),g:Math.round(c.g/c.n),b:Math.round(c.b/c.n),share:c.n/T})).sort((a,b)=>b.share-a.share).slice(0,5);
 const fg=parseColor("rgb(192, 57, 43)");
 console.log(`box ${inst.r.x},${inst.r.y} ${inst.r.w}x${inst.r.h} clusters`,JSON.stringify(cl.map(c=>`rgb(${c.r},${c.g},${c.b})@${(c.share*100).toFixed(1)}% ratio ${ratioOf(fg,c).toFixed(2)}`)));
 await page.evaluate(()=>document.querySelectorAll(".audit-hide").forEach(e=>e.classList.remove("audit-hide")));
}
await browser.close(); process.exit(0);
