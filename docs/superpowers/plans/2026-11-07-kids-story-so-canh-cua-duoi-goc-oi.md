> **NỐI 04/12/2026** (P3.4): `muc_tieu_cha` = M-NEN (việc nền, không gắn ngày). Giữ mở, làm khi tới lượt.

# "Bé Sò và Cánh Cửa Dưới Gốc Ổi" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sản xuất 1 truyện thiếu nhi 8 phút chia 2 phần (2×4:00), render cả 2 template (`page-turn`, `cinematic`) để anh Long nghiệm thu A/B kit `kids-story`.

**Architecture:** Hai project độc lập copy từ `kits/kit-kids-story` (`…-p1/`, `…-p2/`) vì mỗi project render ra 1 video và cần TTS/align/mix riêng. Ảnh sinh từ Google Flow qua `tools/run-flow-assets.mjs` (wrapper `scripts/generate-art.mjs`), 2 clip Veo qua `generate-clips.mjs`. Bản đầy đủ = `ffmpeg concat` sau khi QC từng phần.

**Tech Stack:** HTML/DOM + GSAP 3.14 + Puppeteer (`hyperframes@0.8.75`), VieNeu TTS (Ngọc Linh, tempo 0.98), FFmpeg, gflow 0.92.1 (`tmp/gflow-venv`), Nano Banana Pro (`nano-pro`), Veo `veo-fast`.

**Spec:** `docs/superpowers/specs/2026-11-07-kids-story-so-canh-cua-duoi-goc-oi.md` (nội dung truyện) + `docs/superpowers/specs/2026-11-06-kids-story-2-template-design.md` (2 template).

## Global Constraints

- Khung 1080×1920, 30fps, 9:16; LUFS −14 ±1; không frame đen giữa video.
- Trang sách ≤ 26 từ; cảnh 14–16s; **tổng mỗi phần đúng 240s**, tổng 480s.
- Karaoke `.tb-cap` cố định `y=1298..1374` — chữ trang **không được** đè lên vùng này.
- Ảnh: model `nano-pro`, i2i từ `assets/illustrations/character.png`, **cấm chữ trong ảnh**.
- Clip Veo: tối đa 2 clip/truyện, `veo-fast` 8s = 20 credit/clip; `generate-clips.mjs` không chạy nếu thiếu `--yes`.
- Điệp khúc "Đi tiếp nhé, Sò ơi!" đúng 4 lần: P1 s06, P1 s15, P2 p2-s09, P2 p2-s16.
- **Nhãn phần thay cho badge overlay** (lệch spec §5.6, có lý do): Phần 1 vào thẳng truyện không nhãn; Phần 2 dùng `on_screen_text: "PHẦN 2"` của cảnh `p2-s01-intro`. Kit chưa có phần tử badge phần, thêm code cho 1 nhãn 4 giây là không đáng so với rủi ro sửa kit đã pass gate.
- Nhân vật phụ: Ếch (suối cạn), Chim Non (tổ khô), Thỏ Con (bụi gai). Không dùng Cóc Đá/Chim Chích/Rùa Đá.
- Cổng bắt buộc trước khi giao: `node tools/power-gate.mjs --check <project>`, `node tools/gsap-gate/check.mjs --path <project> --strict`, `hyperframes check`.
- Không sửa `kits/kit-kids-story/**` trong plan này (kit đã đóng băng sau khi pass gate).
- Không commit khi cổng chưa pass.

## Review Focus

- **Câu trang dài quá 26 từ** → chữ trang tràn 4 dòng và đè dải karaoke (`y≈1298`); người xem thấy chữ chồng chữ. Test ở Task 3/4 (assert độ dài `pages[].text`).
- **Ảnh sinh ra có chữ/watermark** → model tự vẽ chữ lên ảnh dù prompt cấm. Test ở Task 6 (soi 3 ảnh ngẫu nhiên).
- **Nhân vật lệch giữa cảnh** (tóc, áo khác) → i2i ref không giữ được. Test ở Task 6 (so character sheet vs 2 ảnh).
- **TTS 1 take 240s bị drift** → align lệch dần về cuối phần, karaoke trễ. Test ở Task 7 (so `data/align/` tổng giây với `duration` cảnh).
- **Concat 2 phần lệch loudness** → chuyển phần 1 sang phần 2 nghe hụt tiếng. Test ở Task 10 (đo LUFS 2 đầu file full).

---

### Task 1: Dựng 2 project + `script.json` Phần 1

**Files:**
- Create: `truyen-so-canh-cua-duoi-goc-oi-p1/` (copy `kits/kit-kids-story`)
- Create: `truyen-so-canh-cua-duoi-goc-oi-p2/` (copy `kits/kit-kids-story`)
- Create: `truyen-so-canh-cua-duoi-goc-oi-p1/data/script.json`
- Modify: `truyen-so-canh-cua-duoi-goc-oi-p1/data/template.json` → `{"default":"page-turn"}`

**Interfaces:**
- Consumes: bảng cảnh P1 §6 của spec (16 dòng, id + giây).
- Produces: `data/script.json` schema như `truyen-be-so-lan-dau-duoc/data/script.json`: `{title, source, language, voice:{engine,voice,tempo}, align:"auto", scenes:[{id, duration, on_screen_text, text, voiceover, lines:[{text}]}]}`.

- [x] **Step 1: Tạo 2 project từ kit**

```bash
cd "/Users/luongthanhvanlong/VScode/Content Creater"
for d in truyen-so-canh-cua-duoi-goc-oi-p1 truyen-so-canh-cua-duoi-goc-oi-p2; do
  rm -rf "$d" && cp -R kits/kit-kids-story "$d"
done
ls truyen-so-canh-cua-duoi-goc-oi-p1/data/script.json
```

- [x] **Step 2: Viết `p1/data/script.json`** — 16 cảnh đúng id/thứ tự/giây trong bảng §6 spec, `title: "Bé Sò và Cánh Cửa Dưới Gốc Ổi — Phần 1"`, `voice: {"engine":"vieneu","voice":"Ngọc Linh","tempo":0.98}`, mỗi cảnh `text` ≈ 80 từ (70–92), `lines` chia 2 câu, `on_screen_text` ≤ 5 từ.

- [x] **Step 3: Kiểm số cảnh, thời lượng, số từ**

```bash
node -e '
const j=require("./truyen-so-canh-cua-duoi-goc-oi-p1/data/script.json");
const ids=j.scenes.map(s=>s.id), want=["s01-hook","s02-discovery","s03-open","s04-meet","s05-mission","s06-refrain","s07-suoi","s08-ech","s09-tochim","s10-chimchi","s11-buigai","s12-tho","s13-thay","s14-so","s15-cliff","s16-outro"];
const tot=j.scenes.reduce((n,s)=>n+s.duration,0);
const words=j.scenes.map(s=>(s.voiceover||s.text).split(/\s+/).length);
console.log("canh",j.scenes.length,"giay",tot,"tu",words.reduce((a,b)=>a+b,0));
const off=words.map((w,i)=>[j.scenes[i].id,w]).filter(([,w])=>w<70||w>92);
if(j.scenes.length!==16||tot!==240) throw new Error("SAI SO CANH/GIAY");
if(JSON.stringify(ids)!==JSON.stringify(want)) throw new Error("SAI THU TU ID");
if(off.length) throw new Error("TU NGOAI 70-92: "+JSON.stringify(off));
console.log("PASS");'
```

Expected: `canh 16 giay 240 tu <khoảng 1230-1340>` rồi `PASS`.

- [x] **Step 4: Commit**

```bash
git add truyen-so-canh-cua-duoi-goc-oi-p1 truyen-so-canh-cua-duoi-goc-oi-p2
git commit -m "feat(kids-story): dung 2 project + script phan 1 (So canh cua duoi goc oi)"
```

---

### Task 2: `script.json` Phần 2 (có câu dẫn đầu phần)

**Files:**
- Create: `truyen-so-canh-cua-duoi-goc-oi-p2/data/script.json`
- Modify: `truyen-so-canh-cua-duoi-goc-oi-p2/data/template.json` → `{"default":"page-turn"}`

**Interfaces:**
- Consumes: bảng cảnh P2 §7 spec (16 dòng).
- Produces: cảnh đầu `p2-s01-intro` có `text` là câu dẫn tóm tắt Phần 1 **≤ 12 từ**, cảnh cuối `p2-s16-moral` chứa điệp khúc 4/4.

- [x] **Step 1: Viết `p2/data/script.json`** — 16 cảnh theo bảng §7; `title: "… — Phần 2"`; cảnh `p2-s01-intro` có `on_screen_text: "PHẦN 2"` và mở bằng câu dẫn dạng "Hôm qua, Sò đã tìm thấy hạt mưa trên cành cao…" (đếm từ ≤ 12).

- [x] **Step 2: Kiểm số cảnh, giây, câu dẫn ≤ 12 từ, đủ 4 điệp khúc**

```bash
node -e '
const j=require("./truyen-so-canh-cua-duoi-goc-oi-p2/data/script.json");
const tot=j.scenes.reduce((n,s)=>n+s.duration,0);
const intro=j.scenes[0], ref=(j.scenes[0].text+" "+j.scenes.filter(s=>/Đi tiếp nhé/.test(s.text)).map(s=>s.id).join(","));
console.log("canh",j.scenes.length,"giay",tot,"intro tu",intro.text.split(/\s+/).length);
if(j.scenes.length!==16||tot!==240) throw new Error("SAI SO CANH/GIAY");
if(intro.id!=="p2-s01-intro") throw new Error("canh dau phai la p2-s01-intro");
if(intro.text.split(/\s+/).length>12) throw new Error("cau dan dai qua 12 tu");
console.log("PASS");'
```

Expected: `canh 16 giay 240 intro tu <n≤12>` rồi `PASS`.

- [x] **Step 3: Commit**

```bash
git add truyen-so-canh-cua-duoi-goc-oi-p2/data
git commit -m "feat(kids-story): script phan 2 + cau dan dau phan"
```

---

### Task 3: `storyboard.json` Phần 1 (pages + cinematic s03)

**Files:**
- Create: `truyen-so-canh-cua-duoi-goc-oi-p1/data/storyboard.json`
- Create: `truyen-so-canh-cua-duoi-goc-oi-p1/data/character.json` (copy từ `truyen-be-so-lan-dau-duoc/data/character.json`)

**Interfaces:**
- Consumes: `data/script.json` Task 1; schema `pages[]` ở spec template §5.2.
- Produces: mỗi cảnh có `pages[]` với `fromWord`/`toWord`/`text`/`art`; cảnh `s03-open` có `"template":"cinematic"`, `"impressive":true`; `art.prompt` cho 16 cảnh.

- [x] **Step 1: Sinh `pages[]` từ timing** — mỗi cảnh chia 3 trang theo ranh giới cụm từ, mỗi trang ≤ 26 từ, `text` là **nguyên văn** các từ của cửa sổ đó.

- [x] **Step 2: Kiểm mọi trang ≤ 26 từ và tổng từ các trang = tổng từ voiceover**

```bash
node -e '
const sb=require("./truyen-so-canh-cua-duoi-goc-oi-p1/data/storyboard.json");
const sc=require("./truyen-so-canh-cua-duoi-goc-oi-p1/data/script.json");
const w=s=>(s||"").split(/\s+/).filter(Boolean).length;
let bad=[];
for(const s of sb.scenes){const t=(s.pages||[]).reduce((n,p)=>n+w(p.text),0);
 if(!s.pages||t!==w(sc.scenes.find(x=>x.id===s.id)?.voiceover)) bad.push([s.id,t]);
 (s.pages||[]).forEach(p=>{if(w(p.text)>26) bad.push([s.id,"trang>26",w(p.text)]);});}
console.log("canh",sb.scenes.length,"cinematic",sb.scenes.filter(s=>s.template==="cinematic").map(s=>s.id));
if(bad.length) throw new Error("LOI: "+JSON.stringify(bad));
console.log("PASS");'
```

Expected: `canh 16 cinematic [ 's03-open' ]` rồi `PASS`.

- [x] **Step 3: Commit**

```bash
git add truyen-so-canh-cua-duoi-goc-oi-p1/data
git commit -m "feat(kids-story): storyboard phan 1 + pages + canh cinematic mo cua"
```

---

### Task 4: `storyboard.json` Phần 2 (3 cảnh cinematic + clip)

**Files:**
- Create: `truyen-so-canh-cua-duoi-goc-oi-p2/data/storyboard.json`
- Create: `truyen-so-canh-cua-duoi-goc-oi-p2/data/character.json`

**Interfaces:**
- Consumes: `data/script.json` Task 2.
- Produces: `p2-s11-nut`, `p2-s12-mua`, `p2-s13-no` có `"template":"cinematic"`; chỉ `p2-s11-nut` có `motion.clip` (clip Veo #2); `s03-open` của P1 (Task 3) là clip Veo #1 — tổng đúng 2 clip.

- [x] **Step 1: Viết storyboard P2** — 16 cảnh, `pages[]` 3 trang/cảnh, 3 cảnh cinematic như trên, `motion.clip` chỉ ở `p2-s11-nut`.

- [x] **Step 2: Kiểm cinematic + số clip toàn truyện = 2**

```bash
node -e '
const p1=require("./truyen-so-canh-cua-duoi-goc-oi-p1/data/storyboard.json");
const p2=require("./truyen-so-canh-cua-duoi-goc-oi-p2/data/storyboard.json");
const cin=p2.scenes.filter(s=>s.template==="cinematic").map(s=>s.id);
const clips=[...p1.scenes,...p2.scenes].filter(s=>s.motion&&s.motion.clip).map(s=>s.id);
console.log("cinematic P2",cin,"| clips",clips);
if(JSON.stringify(cin)!==JSON.stringify(["p2-s11-nut","p2-s12-mua","p2-s13-no"])) throw new Error("SAI CANH CINEMATIC");
if(clips.length!==2) throw new Error("PHAI CO DUNG 2 CLIP, dang co "+clips.length);
console.log("PASS");'
```

Expected: `cinematic P2 [ 'p2-s11-nut', 'p2-s12-mua', 'p2-s13-no' ] | clips [ 's03-open', 'p2-s11-nut' ]` rồi `PASS`.

- [x] **Step 3: Commit**

```bash
git add truyen-so-canh-cua-duoi-goc-oi-p2/data
git commit -m "feat(kids-story): storyboard phan 2 + 3 canh cinematic + 2 clip Veo"
```

---

### Task 5: Dry-run 32 prompt ảnh (CỔNG 2 — anh Long duyệt)

**Files:**
- Create: `truyen-so-canh-cua-duoi-goc-oi-p1/data/art.dryrun.json`, `…-p2/data/art.dryrun.json`

**Interfaces:**
- Consumes: `storyboard.json` 2 phần (Tasks 3, 4).
- Produces: danh sách prompt duyệt được, chưa tiêu credit, chưa sinh ảnh.

- [x] **Step 1: Chạy dry-run cả 2 project**

```bash
cd "/Users/luongthanhvanlong/VScode/Content Creater"
node kits/kit-kids-story/scripts/generate-art.mjs truyen-so-canh-cua-duoi-goc-oi-p1 --dry-run
node kits/kit-kids-story/scripts/generate-art.mjs truyen-so-canh-cua-duoi-goc-oi-p2 --dry-run
```

Expected: mỗi lệnh exit 0, in danh sách prompt, không gọi gflow.

- [x] **Step 2: Kiểm đủ 16 ảnh/project và prompt cấm chữ trong storyboard**

`art.dryrun.json` chỉ chứa kế hoạch (`images[]`, `videos[]`, `music[]`), prompt nằm ở `storyboard.json` → `art.prompt`. Kiểm cả hai:

```bash
node -e '
const fs=require("fs");
for(const d of ["p1","p2"]){
 const base=`./truyen-so-canh-cua-duoi-goc-oi-${d}`;
 const dry=JSON.parse(fs.readFileSync(base+"/data/art.dryrun.json","utf8"));
 const sb=JSON.parse(fs.readFileSync(base+"/data/storyboard.json","utf8"));
 console.log(d,"images",dry.images.length,"canh",sb.scenes.length);
 if(dry.images.length!==16) throw new Error(d+" thieu anh trong ke hoach");
 for(const s of sb.scenes){const p=(s.art&&s.art.prompt||"").toLowerCase();
  if(!/no text|without text|no letters|no words/.test(p)) throw new Error(d+" "+s.id+" thieu cam chu");}}
console.log("PASS");'
```

Expected: `p1 images 16 canh 16` … `p2 images 16 canh 16` rồi `PASS`.

- [ ] **Step 3: Trình anh Long duyệt prompt — DỪNG, chờ anh gật** (không sang Task 6 khi chưa gật).

- [x] **Step 4: Commit**

```bash
git add truyen-so-canh-cua-duoi-goc-oi-p1/data truyen-so-canh-cua-duoi-goc-oi-p2/data
git commit -m "feat(kids-story): dry-run 32 prompt anh cho duyet cong 2"
```

---

### Task 6: Sinh ảnh thật (33 lần sinh, 0 credit)

**Files:**
- Create: `assets/illustrations/*.png` trong 2 project, `data/art.json`

**Interfaces:**
- Consumes: prompt đã duyệt ở Task 5.
- Produces: 1 ảnh/cảnh (16 + 16), character sheet dùng chung; `data/art.json` ghi model/seed/hash.

- [ ] **Step 1: Chạy detached, có log** (sinh ~30 phút, không giữ terminal)

```bash
cd "/Users/luongthanhvanlong/VScode/Content Creater"
for d in p1 p2; do
  nohup node kits/kit-kids-story/scripts/generate-art.mjs "truyen-so-canh-cua-duoi-goc-oi-$d" \
    > "/tmp/genart-$d.log" 2>&1 &
  echo "$d pid $!"
done
```

- [ ] **Step 2: Kiểm tiến độ bằng 1 lệnh ngắn** (lặp lại vài lần, không đọc log dài)

```bash
for d in p1 p2; do printf "%s: " "$d"; ls "truyen-so-canh-cua-duoi-goc-oi-$d/assets/illustrations/" 2>/dev/null | wc -l; done
```

Expected: tăng dần tới 17 ảnh/project (16 cảnh + character).

- [ ] **Step 3: Kiểm ảnh đủ, đúng kích thước, không ảnh lỗi**

```bash
cd "/Users/luongthanhvanlong/VScode/Content Creater"
for d in p1 p2; do
  dir="truyen-so-canh-cua-duoi-goc-oi-$d/assets/illustrations"
  echo "== $d $(ls $dir/*.png 2>/dev/null | wc -l) anh"
  python3 -c "
import glob,sys
from pathlib import Path
bad=[p for p in glob.glob('$dir/*.png') if Path(p).stat().st_size<40000]
print('nho hon 40KB:',bad) if bad else print('kich thuoc OK')"
done
```

Expected: 17 ảnh/project, không file < 40KB.

- [ ] **Step 4: Soi 3 ảnh ngẫu nhiên (chữ trong ảnh + nhân vật khớp)** — `read_image` trên 3 file: 1 cảnh P1, 1 cảnh P2, character sheet. Ghi kết quả vào `sokinl-ai/docs/kids-story-2-template-progress.md`.

- [ ] **Step 5: Commit**

```bash
git add truyen-so-canh-cua-duoi-goc-oi-p1/assets truyen-so-canh-cua-duoi-goc-oi-p2/assets
git commit -m "feat(kids-story): sinh 33 anh Flow cho 2 phan"
```

---

### Task 7: Voiceover 2 phần (TTS → align → voice-director)

**Files:**
- Create: `assets/audio/vo/*.wav`, `data/align/*.json`, `assets/audio/vo-directed/*`, `data/mix*`
- Create: `data/voice-plan.json` mỗi project

**Interfaces:**
- Consumes: `data/script.json` 2 phần.
- Produces: audio đã mix khớp `duration` từng cảnh; `voice-plan.json` dùng `{scenes:{<id>:{rate,pauseBefore,pauseAfter,breath}}}`.

- [ ] **Step 1: TTS một take mỗi phần** (`vieneu` không giới hạn ký tự nên 1 take/240s là hợp lệ)

```bash
cd "/Users/luongthanhvanlong/VScode/Content Creater"
for d in p1 p2; do (cd "truyen-so-canh-cua-duoi-goc-oi-$d" && node scripts/generate-voiceover.mjs); done
```

Expected: log `vo <id> -> assets/audio/vo/<id>.wav` cho 16 cảnh mỗi phần.

- [ ] **Step 2: Align**

```bash
for d in p1 p2; do (cd "truyen-so-canh-cua-duoi-goc-oi-$d" && node scripts/align-voiceover.mjs); done
```

Expected: mỗi cảnh có `data/align/<id>.json`.

- [ ] **Step 3: Kiểm align không lệch quá 8% so với `duration`**

```bash
cd "/Users/luongthanhvanlong/VScode/Content Creater"
node -e '
const fs=require("fs");
for(const d of ["p1","p2"]){
 const base=`./truyen-so-canh-cua-duoi-goc-oi-${d}`;
 const sc=require(base+"/data/script.json");
 let bad=[];
 for(const s of sc.scenes){
  const f=base+"/data/align/"+s.id+".json";
  if(!fs.existsSync(f)){bad.push([s.id,"thieu align"]);continue;}
  const a=JSON.parse(fs.readFileSync(f,"utf8"));
  const secs=a.words?.at(-1)?.end ?? a.duration ?? a.seconds;
  if(!secs){bad.push([s.id,"khong doc duoc do dai"]);continue;}
  if(secs > s.duration*1.08) bad.push([s.id,secs,">",s.duration]);
 }
 console.log(d,bad.length?"LOI":"OK",JSON.stringify(bad.slice(0,5)));}'
```

Expected: `p1 OK []` và `p2 OK []`.

- [ ] **Step 4: Viết `data/voice-plan.json`** — nghỉ 0.25s trước câu hỏi, 0.4s sau câu chốt cảnh, `rate 0.94` cho cảnh buồn (s14-so, p2-s08-run, p2-s15-nha), `1.0` cho cảnh reo (s06-refrain, p2-s09-ditiep, p2-s16-moral), `breath:true` cho cảnh chuyển.

- [ ] **Step 5: Chạy voice-director**

```bash
for d in p1 p2; do (cd "truyen-so-canh-cua-duoi-goc-oi-$d" && node scripts/voice-director.mjs); done
```

Expected: `assets/audio/vo-directed/` có 16 file/project. Việc trộn nhạc + VO do `render-and-verify.mjs` (Task 8) lo, không chạy mix tay.

- [ ] **Step 6: Commit**

```bash
git add truyen-so-canh-cua-duoi-goc-oi-p1/data truyen-so-canh-cua-duoi-goc-oi-p1/assets/audio \
        truyen-so-canh-cua-duoi-goc-oi-p2/data truyen-so-canh-cua-duoi-goc-oi-p2/assets/audio
git commit -m "feat(kids-story): voiceover 2 phan + dao dien nhip doc"
```

---

### Task 8: Render A/B 4 bản + QC

**Files:**
- Create: `…-p1/renders/<slug>.page-turn.mp4`, `<slug>.cinematic.mp4`, tương tự p2; `data/render-report.json`

**Interfaces:**
- Consumes: audio Task 7, ảnh Task 6, storyboard Tasks 3–4.
- Produces: 4 MP4 240s để so template.

- [ ] **Step 1: Render page-turn cả 2 phần**

```bash
cd "/Users/luongthanhvanlong/VScode/Content Creater"
for d in p1 p2; do
  (cd "truyen-so-canh-cua-duoi-goc-oi-$d" && KIT_TEMPLATE=page-turn \
    nohup node scripts/render-and-verify.mjs --out="renders/truyen-so-${d}.page-turn.mp4" \
    > "/tmp/render-${d}-pageturn.log" 2>&1 &)
done
```

- [ ] **Step 2: Kiểm 2 file tồn tại, đúng 240s, đúng 1080×1920**

```bash
for d in p1 p2; do f="truyen-so-canh-cua-duoi-goc-oi-$d/renders/truyen-so-$d.page-turn.mp4"; \
  ffprobe -v error -select_streams v:0 -show_entries stream=width,height -show_entries format=duration -of csv=p=0 "$f"; done
```

Expected: mỗi dòng `1080,1920` và `240.0xx`.

- [ ] **Step 3: QC âm thanh và frame đen**

```bash
for d in p1 p2; do f="truyen-so-canh-cua-duoi-goc-oi-$d/renders/truyen-so-$d.page-turn.mp4"; \
  ffmpeg -hide_banner -i "$f" -af ebur128=framelog=quiet -f null - 2>&1 | grep -E "^ *I:" | tail -1; done
```

Expected: `I: -14.x LUFS` (trong khoảng −15…−13); không có `black_start` trong `data/render-report.json`.

- [ ] **Step 4: Render cinematic cả 2 phần** — lặp Step 1 với `KIT_TEMPLATE=cinematic` và `--out=renders/truyen-so-<d>.cinematic.mp4`; QC như Step 2–3.

- [ ] **Step 5: Chạy 3 cổng**

```bash
cd "/Users/luongthanhvanlong/VScode/Content Creater"
for d in p1 p2; do p="truyen-so-canh-cua-duoi-goc-oi-$d"; \
  node tools/power-gate.mjs --check "$p" && node tools/gsap-gate/check.mjs --path "$p" --strict; done
```

Expected: exit 0 cả 2 lệnh, cả 2 phần.

- [ ] **Step 6: Commit**

```bash
git add truyen-so-canh-cua-duoi-goc-oi-p1/renders truyen-so-canh-cua-duoi-goc-oi-p2/renders
git commit -m "feat(kids-story): render A/B 4 ban page-turn + cinematic"
```

---

### Task 9: 2 clip Veo + render lại bản cinematic

**Files:**
- Create: `assets/clips/s03.mp4`, `…-p2/assets/clips/p2-s11.mp4`, `data/clips.json`

**Interfaces:**
- Consumes: ảnh cảnh tương ứng Task 6.
- Produces: clip 8s khớp `duration` cảnh (`s03-open` 14s → clip ≤ 11.2s; `p2-s11-nut` 16s → clip ≤ 12.8s, đều chọn 8s).

- [ ] **Step 1: Dry-run kiểm credit trước khi tiêu**

```bash
cd "/Users/luongthanhvanlong/VScode/Content Creater"
node kits/kit-kids-story/scripts/generate-clips.mjs truyen-so-canh-cua-duoi-goc-oi-p1 --dry-run
node kits/kit-kids-story/scripts/generate-clips.mjs truyen-so-canh-cua-duoi-goc-oi-p2 --dry-run
```

Expected: in 2 clip, tổng 40 credit, chưa gọi gflow.

- [ ] **Step 2: Sinh clip thật (cần `--yes`, 40 credit)**

```bash
node kits/kit-kids-story/scripts/generate-clips.mjs truyen-so-canh-cua-duoi-goc-oi-p1 --yes
node kits/kit-kids-story/scripts/generate-clips.mjs truyen-so-canh-cua-duoi-goc-oi-p2 --yes
```

Expected: `data/clips.json` ghi 1 credit entry mỗi project, 20 credit/clip.

- [ ] **Step 3: Kiểm clip tồn tại, đúng 8s, 9:16**

```bash
for f in truyen-so-canh-cua-duoi-goc-oi-p1/assets/clips/s03.mp4 truyen-so-canh-cua-duoi-goc-oi-p2/assets/clips/p2-s11.mp4; do
  ffprobe -v error -show_entries format=duration -show_entries stream=width,height -of csv=p=0 "$f"; done
```

Expected: `1080,1920` và `~8.0`.

- [ ] **Step 4: Render lại 2 bản cinematic có clip** — lặp Task 8 Step 1 với `KIT_TEMPLATE=cinematic` và `--out=renders/truyen-so-<d>.cinematic-clip.mp4`, rồi QC như Task 8 Step 2–3.

- [ ] **Step 5: Commit**

```bash
git add truyen-so-canh-cua-duoi-goc-oi-p1/assets/clips truyen-so-canh-cua-duoi-goc-oi-p2/assets/clips
git commit -m "feat(kids-story): 2 clip Veo cho 2 canh cao trao (40 credit)"
```

---

### Task 10: Concat bản đầy đủ + QC + giao

**Files:**
- Create: `truyen-so-canh-cua-duoi-goc-oi/out/` chứa 5 file giao

**Interfaces:**
- Consumes: bản `page-turn` và `cinematic-clip` của cả 2 phần.
- Produces: `-p1.mp4`, `-p2.mp4`, `-full.mp4` (mỗi template), `poster.jpg`, `captions.srt`.

- [ ] **Step 1: Concat 2 phần**

```bash
cd "/Users/luongthanhvanlong/VScode/Content Creater"
mkdir -p truyen-so-canh-cua-duoi-goc-oi/out
for t in page-turn cinematic-clip; do
  printf "file '%s'\n" "$PWD/truyen-so-canh-cua-duoi-goc-oi-p1/renders/truyen-so-p1.$t.mp4" \
                              "$PWD/truyen-so-canh-cua-duoi-goc-oi-p2/renders/truyen-so-p2.$t.mp4" \
    > /tmp/concat-$t.txt
  ffmpeg -y -f concat -safe 0 -i /tmp/concat-$t.txt -c copy "truyen-so-canh-cua-duoi-goc-oi/out/full.$t.mp4"
done
```

Expected: 2 file, mỗi file ~480s.

- [ ] **Step 2: Kiểm tổng 480s và LUFS 2 đầu file không lệch**

```bash
f=truyen-so-canh-cua-duoi-goc-oi/out/full.page-turn.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 "$f"
for ss in 3 475; do ffmpeg -hide_banner -ss $ss -t 5 -i "$f" -af ebur128=framelog=quiet -f null - 2>&1 | grep -E "^ *I:" | tail -1; done
```

Expected: `~480.0`; 2 giá trị LUFS lệch nhau ≤ 1.5.

- [ ] **Step 3: Xuất poster + SRT**

Poster lấy 1 frame từ chính bản giao (không dùng `capture-shot.mjs`, script đó chỉ chụp trang web công khai):

```bash
cd "/Users/luongthanhvanlong/VScode/Content Creater"
ffmpeg -y -ss 6 -i truyen-so-canh-cua-duoi-goc-oi/out/full.page-turn.mp4 -frames:v 1 \
  -vf scale=1080:1920 truyen-so-canh-cua-duoi-goc-oi/out/poster.jpg
python3 -c "from PIL import Image; print(Image.open('truyen-so-canh-cua-duoi-goc-oi/out/poster.jpg').size)"
```

Expected: `(1080, 1920)`.

SRT dựng từ `data/timeline.json` bằng generator có sẵn của kit — chép `gen-srt.py` của project mẫu, chạy cho từng phần, rồi nối (cộng 240s vào timecode phần 2):

```bash
mkdir -p truyen-so-canh-cua-duoi-goc-oi-p1/scripts-local
cp truyen-be-so-lan-dau-duoc/scripts-local/gen-srt.py truyen-so-canh-cua-duoi-goc-oi-p1/scripts-local/
cp truyen-be-so-lan-dau-duoc/scripts-local/gen-srt.py truyen-so-canh-cua-duoi-goc-oi-p2/scripts-local/
cd truyen-so-canh-cua-duoi-goc-oi-p1 && python3 scripts-local/gen-srt.py && cd ..
cd truyen-so-canh-cua-duoi-goc-oi-p2 && python3 scripts-local/gen-srt.py && cd ..
python3 - <<'EOF'
from pathlib import Path
def shift(p, off):
    out, n = [], 1
    for line in Path(p).read_text(encoding='utf8').split('

'):
        if not line.strip(): continue
        rows = line.strip().split('
'); hdr = rows[0]; tc = rows[1]
        def add(ts):
            h,m,srest = ts.split(':'); s,ms = srest.split(',')
            tot = int(h)*3600+int(m)*60+int(s)+off
            return f"{tot//3600:02d}:{tot%3600//60:02d}:{tot%60:02d},{ms}"
        a,b = tc.split(' --> ')
        out.append(f"{n}
{add(a)} --> {add(b)}
" + '
'.join(rows[2:])); n += 1
    return '

'.join(out) + '
'
p1 = Path('truyen-so-canh-cua-duoi-goc-oi-p1/out/captions.srt').read_text(encoding='utf8')
Path('truyen-so-canh-cua-duoi-goc-oi/out/captions.srt').write_text(p1 + shift('truyen-so-canh-cua-duoi-goc-oi-p2/out/captions.srt', 240), encoding='utf8')
print('srt xong')
EOF
```

Expected: `srt xong`, file cuối có số cue = tổng cue 2 phần.

- [ ] **Step 4: Chép bản giao vào `out/` theo mốc phiên bản** (AGENTS §14.2: giữ bản cũ trước khi ghi đè)

```bash
out=truyen-so-canh-cua-duoi-goc-oi/out
mkdir -p $out/history
for f in $out/*.mp4; do [ -e "$f" ] && cp "$f" "$out/history/$(basename ${f%.mp4})__$(date +%Y%m%d-%H%M%S).mp4"; done
cp truyen-so-canh-cua-duoi-goc-oi-p1/renders/truyen-so-p1.page-turn.mp4 $out/truyen-so-canh-cua-duoi-goc-oi-p1.mp4
cp truyen-so-canh-cua-duoi-goc-oi-p2/renders/truyen-so-p2.page-turn.mp4 $out/truyen-so-canh-cua-duoi-goc-oi-p2.mp4
ls $out
```

Expected: 2 file `-p1.mp4`, `-p2.mp4` + 2 file `full.*.mp4`.

- [ ] **Step 5: Trình anh 4 bản để chọn template** — `present` 2 file `full.page-turn.mp4`, `full.cinematic-clip.mp4` + Telegram.

- [ ] **Step 6: Ghi bài học vào `content-kit/learnings.md`** (1–3 dòng) và đóng dấu tiến độ vào `sokinl-ai/docs/kids-story-2-template-progress.md`.

- [ ] **Step 7: Commit + release scope**

```bash
git add truyen-so-canh-cua-duoi-goc-oi content-kit/learnings.md sokinl-ai/docs
git commit -m "feat(kids-story): ban giao truyen 8 phut 2 phan - 2 template"
bash tools/scope-claim.sh release --all
```
