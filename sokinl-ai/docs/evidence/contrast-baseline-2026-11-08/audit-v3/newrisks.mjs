// 3 lỗ MỚI của bản vá v3: inset box cắt vùng chữ, box-shadow dày bị bỏ qua, khoá selector|text|matchIndex.
import path from "node:path"; import zlib from "node:zlib"; import { pathToFileURL } from "node:url";
import { probeSurfaces, measureTextEvidence, loadPuppeteer, findChrome, parseColor, relativeLuminance100, closeSurfaceBrowser } from "../../tools/kit-style-contrast.mjs";
const DIR = path.dirname(new URL(import.meta.url).pathname.replace(/%20/g, " "));
const ratioOf=(a,b)=>{const la=relativeLuminance100(a)/100,lb=relativeLuminance100(b)/100;return (Math.max(la,lb)+0.05)/(Math.min(la,lb)+0.05);};
function dec(buf){let p=8,w=0,h=0,ct=6,id=[];while(p+8<=buf.length){const len=buf.readUInt32BE(p),t=buf.toString("ascii",p+4,p+8),d=buf.subarray(p+8,p+8+len);if(t==="IHDR"){w=d.readUInt32BE(0);h=d.readUInt32BE(4);ct=d[9];}else if(t==="IDAT")id.push(d);else if(t==="IEND")break;p+=12+len;}
 const ch=ct===6?4:ct===2?3:1,raw=zlib.inflateSync(Buffer.concat(id)),st=w*ch,out=Buffer.alloc(st*h);
 for(let y=0,rp=0;y<h;y++){const f=raw[rp++],line=raw.subarray(rp,rp+st);rp+=st;const prev=y?out.subarray((y-1)*st,y*st):Buffer.alloc(st),cur=out.subarray(y*st,(y+1)*st);
  for(let i=0;i<st;i++){const a=i>=ch?cur[i-ch]:0,b=prev[i],c=i>=ch?prev[i-ch]:0;let v=line[i];if(f===1)v+=a;else if(f===2)v+=b;else if(f===3)v+=Math.floor((a+b)/2);else if(f===4){const q=a+b-c,pa=Math.abs(q-a),pb=Math.abs(q-b),pc=Math.abs(q-c);v+=pa<=pb&&pa<=pc?a:pb<=pc?b:c;}cur[i]=v&255;}}
 return {w,h,ch,data:out};}
function cl(img,minShare=0.02){const T=img.w*img.h,m=new Map();for(let i=0,p=0;i<T;i++,p+=img.ch){const r=img.data[p],g=img.data[p+1],b=img.data[p+2],k=((r>>3)<<16)|((g>>3)<<8)|(b>>3);const c=m.get(k)||{r:0,g:0,b:0,n:0};c.r+=r;c.g+=g;c.b+=b;c.n++;m.set(k,c);}
 return [...m.values()].map(c=>({r:Math.round(c.r/c.n),g:Math.round(c.g/c.n),b:Math.round(c.b/c.n),share:c.n/T})).sort((a,b)=>b.share-a.share).filter(c=>c.share>=minShare);}
const browser=await (async()=>{const p=loadPuppeteer();return p.launch({executablePath:findChrome(),args:["--no-sandbox","--allow-file-access-from-files","--hide-scrollbars"]});})();
for(const c of ["j1-edgeband","j2-insetshadow","j3-matchindex"]){
 const dir=path.join(DIR,c);
 const probe=await probeSurfaces(dir,{collectBlocks:false,collectText:true,settleMs:400});
 const errs=[]; const sum=await measureTextEvidence(probe,dir,errs,"nr");
 console.log(`\n### ${c}: samples=${sum.samples} measured=${sum.measured} violations=${sum.violations.length} unmeasured=${sum.unmeasured.length}${errs.length?" errors:"+errs.join(";").slice(0,120):""}`);
 for(const e of sum.entries||[]) console.log(`  CỔNG: "${e.text}" ${e.selector} ratio=${e.ratio} thr=${e.threshold} src=${e.bgSource} bg=${e.bgPixel||JSON.stringify(e.bg)} clusters=${JSON.stringify((e.pixelClusters||[]).slice(0,4))}`);
 for(const u of sum.unmeasured||[]) console.log(`  CỔNG: "${u.text}" ${u.selector} UNMEASURED: ${u.reason}`);
 // sự thật: tìm phần tử theo selector+text, ẩn chữ CẢ CÂY CON, đọc pixel
 const page=await browser.newPage(); await page.setViewport({width:1080,height:1920});
 await page.goto(pathToFileURL(path.join(dir,"index.html")).href,{waitUntil:"load"}); await new Promise(r=>setTimeout(r,400));
 const items=await page.evaluate(()=>{const s=(el)=>{const t=el.tagName.toLowerCase();if(el.id)return `${t}#${el.id}`;const cl=String(el.getAttribute("class")||"").trim().split(/\s+/).filter(Boolean).slice(0,3);return cl.length?`${t}.${cl.join(".")}`:t;};
  const own=(el)=>{let o="";for(const n of el.childNodes){if(n.nodeType!==3)continue;const t=String(n.nodeValue||"").replace(/\s+/g," ").trim();if(!t)continue;o=o?`${o} ${t}`:t;}return o.slice(0,60);};
  return [...document.querySelectorAll("body *")].filter(el=>own(el)).map(el=>({sel:s(el),text:own(el),x:el.getBoundingClientRect().left,y:el.getBoundingClientRect().top,w:el.getBoundingClientRect().width,h:el.getBoundingClientRect().height,color:getComputedStyle(el).webkitTextFillColor||getComputedStyle(el).color,tag:el.tagName}));});
 await page.addStyleTag({content:".truth-hide,.truth-hide *{color:transparent !important;-webkit-text-fill-color:transparent !important;text-shadow:none !important;-webkit-text-stroke:0 transparent !important;}"});
 for(const it of items){
  const matches=await page.evaluate(([sel,text])=>{const s=(el)=>{const t=el.tagName.toLowerCase();if(el.id)return `${t}#${el.id}`;const cl=String(el.getAttribute("class")||"").trim().split(/\s+/).filter(Boolean).slice(0,3);return cl.length?`${t}.${cl.join(".")}`:t;};
   const own=(el)=>{let o="";for(const n of el.childNodes){if(n.nodeType!==3)continue;const t=String(n.nodeValue||"").replace(/\s+/g," ").trim();if(!t)continue;o=o?`${o} ${t}`:t;}return o.slice(0,60);};
   const els=[...document.querySelectorAll("body *")].filter(el=>s(el)===sel&&own(el)===text);els.forEach(el=>el.classList.add("truth-hide"));return els.map(el=>{const r=el.getBoundingClientRect();return {x:Math.max(0,Math.floor(r.left)),y:Math.max(0,Math.floor(r.top)),w:Math.max(1,Math.ceil(r.width)),h:Math.max(1,Math.ceil(r.height))};});},[it.sel,it.text]);
  const fg=parseColor(it.color);
  for(const m of matches){
   const clip={x:m.x,y:m.y,width:Math.min(m.w,1080-m.x),height:Math.min(m.h,1920-m.y)};
   const img=dec(Buffer.from(await page.screenshot({clip,type:"png"})));
   const list=cl(img); const w=list.reduce((a,cc)=>{const r=ratioOf(fg,cc);return !a||r<a.ratio?{ratio:r,c:cc}:a;},null);
   console.log(`  THẬT: "${it.text}" ${it.sel} box=${m.w}x${m.h} fg ${it.color} → worst ${w?w.ratio.toFixed(2)+" @rgb("+w.c.r+","+w.c.g+","+w.c.b+")@"+(w.c.share*100).toFixed(1)+"%":"-"}`);
  }
  await page.evaluate(()=>document.querySelectorAll(".truth-hide").forEach(e=>e.classList.remove("truth-hide")));
 }
 await page.close();
}
await browser.close(); await closeSurfaceBrowser(); process.exit(0);
