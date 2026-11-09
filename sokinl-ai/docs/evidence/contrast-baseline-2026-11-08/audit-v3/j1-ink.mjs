import path from "node:path"; import zlib from "node:zlib"; import { pathToFileURL } from "node:url";
import { loadPuppeteer, findChrome } from "../../tools/kit-style-contrast.mjs";
const W=path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/%20/g," ")),"..","..");
function dec(buf){let p=8,w=0,h=0,ct=6,id=[];while(p+8<=buf.length){const len=buf.readUInt32BE(p),t=buf.toString("ascii",p+4,p+8),d=buf.subarray(p+8,p+8+len);if(t==="IHDR"){w=d.readUInt32BE(0);h=d.readUInt32BE(4);ct=d[9];}else if(t==="IDAT")id.push(d);else if(t==="IEND")break;p+=12+len;}
 const ch=ct===6?4:ct===2?3:1,raw=zlib.inflateSync(Buffer.concat(id)),st=w*ch,out=Buffer.alloc(st*h);
 for(let y=0,rp=0;y<h;y++){const f=raw[rp++],line=raw.subarray(rp,rp+st);rp+=st;const prev=y?out.subarray((y-1)*st,y*st):Buffer.alloc(st),cur=out.subarray(y*st,(y+1)*st);
  for(let i=0;i<st;i++){const a=i>=ch?cur[i-ch]:0,b=prev[i],c=i>=ch?prev[i-ch]:0;let v=line[i];if(f===1)v+=a;else if(f===2)v+=b;else if(f===3)v+=Math.floor((a+b)/2);else if(f===4){const q=a+b-c,pa=Math.abs(q-a),pb=Math.abs(q-b),pc=Math.abs(q-c);v+=pa<=pb&&pa<=pc?a:pb<=pc?b:c;}cur[i]=v&255;}}
 return {w,h,ch,data:out};}
const p=loadPuppeteer(); const browser=await p.launch({executablePath:findChrome(),args:["--no-sandbox","--allow-file-access-from-files","--hide-scrollbars"]});
const page=await browser.newPage(); await page.setViewport({width:1080,height:1920});
await page.goto(pathToFileURL(path.join(W,"tmp","audit-v2","j1-edgeband","index.html")).href,{waitUntil:"load"}); await new Promise(r=>setTimeout(r,300));
const info=await page.evaluate(()=>{const el=document.querySelector("div.t");const r=el.getBoundingClientRect();return {x:Math.floor(r.left),y:Math.floor(r.top),w:Math.ceil(r.width),h:Math.ceil(r.height),fg:getComputedStyle(el).webkitTextFillColor};});
const A=dec(Buffer.from(await page.screenshot({clip:{x:info.x,y:info.y,width:info.w,height:info.h},type:"png"})));
await page.addStyleTag({content:"div.t{color:transparent !important;-webkit-text-fill-color:transparent !important;text-shadow:none !important;}"});
const B=dec(Buffer.from(await page.screenshot({clip:{x:info.x,y:info.y,width:info.w,height:info.h},type:"png"})));
let minR=1e9,maxR=-1,minY=1e9,maxY=-1,n=0;
for(let y=0;y<A.h;y++)for(let x=0;x<A.w;x++){const i=y*A.w+x,pa=i*A.ch,pb=i*B.ch;const d=Math.max(Math.abs(A.data[pa]-B.data[pb]),Math.abs(A.data[pa+1]-B.data[pb+1]),Math.abs(A.data[pa+2]-B.data[pb+2]));if(d<=12)continue;n++;if(y<minY)minY=y;if(y>maxY)maxY=y;if(x<minR)minR=x;if(x>maxR)maxR=x;}
console.log("box",info.w+"x"+info.h,"ink bbox rows",minY+".."+maxY,"cols",minR+".."+maxR,"changed",n,"| inset v3 = 2px (box 18px cao) → cắt hàng 0..1 và 16..17");
await browser.close(); process.exit(0);
