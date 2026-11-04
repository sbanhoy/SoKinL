# Hợp đồng GSAP cho engine của studio

Áp dụng từ 2026-11-01. Nguồn: 8 skill chính thức [`greensock/gsap-skills`](https://github.com/greensock/gsap-skills) (MIT),
đã cài ở `~/.claude/skills/gsap-{core,timeline,plugins,performance,utils,scrolltrigger,react,frameworks}/`.
Khi skill gốc và file này mâu thuẫn → **file này thắng**, vì studio render *từng frame*, không phát realtime.

## 0. Vì sao khác skill gốc

Studio không "chạy" animation: nó dựng **một trang HTML**, rồi Chromium chụp từng frame ở thời điểm `t`
(`window.renderAt(t)` / HyperFrames). Hệ quả:

- Mọi thứ phải **seek được** — tua tới giây 12 phải ra đúng khung hình 12, không phụ thuộc máy nhanh/chậm.
- Không có "realtime" nên `rAF`, `Date.now()`, CSS animation, `Math.random()` đều là **nguồn lỗi render**, không phải chi tiết nhỏ.
- Ngược lại, phần lớn lời khuyên ScrollTrigger/React trong skill gốc **không áp dụng** ở đây (engine là vanilla, một trang, không scroll).

## 1. Ba luật gốc (không thương lượng)

| Mã | Luật | Lý do |
|---|---|---|
| **S1** | Một timeline `paused`, đặt tên, đăng ký `window.__timelines.main`; renderer chỉ `tl.time(t)` | seek tuyệt đối, tất định |
| **S2** | Mọi mốc thời gian lấy từ `TIMING`/`SCENES` (hoặc word-timing); cấm `Date.now()`, `performance.now()`, `new Date()` | frame thứ N phải giống nhau ở mọi lần render |
| **S3** | Không ngẫu nhiên ngoài `kit.rng(seed)`; cấm `Math.random()` | tái lập được, diff được giữa 2 bản render |

## 2. Skill gốc → áp dụng gì trong studio

| Skill | Dùng phần nào | Bỏ phần nào |
|---|---|---|
| `gsap-core` | `fromTo` cho entrance, `ease` chuẩn (`power3.out`, `back.out(1.7)`), `stagger` object, `autoAlpha` thay `opacity` | `matchMedia`/reduced-motion (video không có người dùng) |
| `gsap-timeline` | `defaults`, **position parameter** (`"hook+=0.2"`), `addLabel` theo tên cảnh, nesting timeline theo cảnh | `play()/reverse()` runtime, `tweenFromTo` |
| `gsap-plugins` | `DrawSVG` (tuyến/đồ thị), `MotionPath` (camera bản đồ), `SplitText` (caption chữ), `CustomEase` (nhịp thương hiệu), `Flip` (đổi layout giữa cảnh), `ScrambleText` | `ScrollSmoother`, `ScrollTo`, `Observer`, `Draggable`, `Inertia` |
| `gsap-utils` | `clamp`, `mapRange`, `normalize`, `interpolate`, `snap`, `distribute`, `wrap`, `toArray` thay helper tự viết | — |
| `gsap-performance` | chỉ animate `transform` + `opacity`; `will-change` chỉ trên phần tử thật sự animate; batch read→write | `quickTo` cho chuột (không có chuột) |
| `gsap-scrolltrigger` | chỉ đọc để biết vì sao **không** dùng | toàn bộ |
| `gsap-react`, `gsap-frameworks` | — | toàn bộ (engine là vanilla, không framework) |

> GSAP giờ **miễn phí 100%** kể cả SplitText/MorphSVG (sau thương vụ Webflow). Được cài thẳng từ npm `gsap`,
> không cần `.npmrc`, không cần token Club. Đừng dùng bản vendor cũ trong `*/vendor/gsap.min.js` nếu thiếu plugin.

## 3. Anti-pattern → mã rule (khớp `tools/gsap-gate`)

| Mã | Mức | Bắt gì | Sửa thế nào |
|---|---|---|---|
| `G-SEEK-01` | error | `Date.now()`, `performance.now()`, `new Date()` trong file engine | dùng mốc từ `TIMING` |
| `G-SEEK-02` | error | `Math.random()` không seed | `kit.rng(seed)` hoặc `gsap.utils.random(..., seedFn)` |
| `G-SEEK-03` | error | `gsap.timeline()` không `paused: true` | thêm `paused: true` |
| `G-SEEK-04` | error | project có `gsap.timeline(` mà **cả thư mục** không file nào đăng ký `__timelines`/`renderAt` | đăng ký `window.__timelines.main` hoặc `window.renderAt(t)` |
| `G-SEEK-05` | error | `setInterval(` | driver frame do renderer lo |
| `G-SEEK-06` | warn | `requestAnimationFrame(` ngoài `renderAt` | chỉ dùng để chờ paint sau `tl.time(t)` |
| `G-SEEK-07` | error | `gsap.ticker` / `gsap.globalTimeline` bị sửa | bỏ |
| `G-TL-01` | warn | `delay:` trong tween của timeline | dùng position parameter |
| `G-TL-02` | warn | `fromTo` ở mốc > 0 mà thiếu `immediateRender: false` | thêm vào toVars |
| `G-COMP-01` | warn | `@keyframes` / `animation:` trong CSS engine | chuyển sang tween |
| `G-COMP-02` | warn | ghi `style.width/height/top/left` trong vòng animate | `x/y/scaleX/scaleY` |
| `G-COMP-03` | info | `will-change` trên > 6 selector | chỉ để trên phần tử animate |
| `G-PLUG-01` | error | dùng `SplitText`/`MotionPathPlugin`/`DrawSVGPlugin`/`MorphSVGPlugin`/`Flip`/`CustomEase` mà không `registerPlugin` | thêm `gsap.registerPlugin(...)` |
| `G-UTIL-01` | info | tự viết `clamp01`/`mapRange`/`easeOutExpo` | `gsap.utils.*` |
| `G-PERF-01` | info | `force3D: true` toàn cục | chỉ khi đo thấy cần |

Miễn trừ có kiểm soát: đặt comment `// gsap-gate: allow <MÃ> <lý do>` ngay dòng trước (hoặc cùng dòng) — gate bỏ qua dòng đó.
Miễn trừ không có lý do → vẫn tính vi phạm.

## 4. Mẫu chuẩn (copy từ đây)

```js
gsap.registerPlugin(MotionPathPlugin, DrawSVGPlugin, SplitText);

const tl = gsap.timeline({
  paused: true,                                   // S1
  defaults: { ease: "power3.out", duration: 0.5 },// gsap-timeline: defaults
});
window.__timelines = Object.assign(window.__timelines || {}, { main: tl });

const at = (sid, word, nth = 1) => W(sid, word, nth);   // S2: mốc từ word-timing

tl.addLabel("hook", 0);
tl.addLabel("map",  T.map[0]);

// entrance: fromTo + immediateRender:false, chỉ transform + autoAlpha
tl.fromTo("#s1 .title", { autoAlpha: 0, y: 40 },
                        { autoAlpha: 1, y: 0, immediateRender: false }, "hook+=0.2");

// vẽ tuyến: DrawSVG thay strokeDashoffset tự tính
tl.fromTo("#spoke-1", { drawSVG: "0%" }, { drawSVG: "100%", duration: 2.4 }, "map+=0.5");

// caption: SplitText 1 lần lúc build, không phải lúc seek
const split = SplitText.create("#cap", { type: "words" });
tl.from(split.words, { autoAlpha: 0, y: 12, stagger: 0.04 }, at("body", "nhanh"));

// numbers: dùng object đếm + onUpdate, không setInterval
const counter = { v: 0 };
tl.to(counter, { v: 45, duration: 1.2, onUpdate: () => { el.textContent = Math.round(counter.v) + "k"; } }, "hook+=1.1");

// renderer gọi:
window.renderAt = async (t) => {
  tl.time(t, false);                               // seek tuyệt đối
  await new Promise((r) => requestAnimationFrame(r)); // chờ paint (được phép — trong renderAt)
};
```

## 5. Checklist trước khi render (thay cho self-review)

- [ ] `window.__timelines.main` tồn tại và `paused`; `tl.time(0)`, `tl.time(mid)`, `tl.time(end)` không lỗi console.
- [ ] Không còn `Date.now|performance.now|new Date|Math.random|setInterval` trong file engine.
- [ ] Mọi `fromTo` đặt ở mốc > 0 có `immediateRender: false`.
- [ ] Chỉ animate `transform`/`opacity`; nếu buộc phải đổi `width` (rule, progress bar) → ghi `// gsap-gate: allow G-COMP-02`.
- [ ] `node tools/gsap-gate/check.mjs <thư-mục-engine>` → 0 error.
- [ ] Frame ở 3 mốc (đầu/giữa/cuối) khớp ý đồ — soi bằng vision, không tự đoán.

## 6. Chạy gate

```bash
node tools/gsap-gate/check.mjs --path sokinl-ai/kits --path <project>
node tools/gsap-gate/check.mjs --path <project> --json --strict   # CI: exit 1 nếu có error
node tools/gsap-gate/self-test.mjs                                 # tự kiểm chính gate
```

Phạm vi: gate **chỉ soi file thật sự gọi API GSAP** (`gsap.timeline(`, `gsap.to(`, …) — script build Node,
bundle minify, file scene phụ chỉ dùng `window.CP` đều bị bỏ qua để khỏi báo sai. Engine **không dùng GSAP**
(như `tools/house-review` tự tính `renderAt`) nằm ngoài phạm vi gate: nó vẫn phải tự giữ luật S1–S3.

Trạng thái 2026-11-01 (quét toàn workspace): 146 file engine, **11 error** (đều ở `studio-groups/` demo 3D
và `seecut` — R&D, không phải video đang giao), **334 warn** (327 là `fromTo` thiếu `immediateRender:false`
ở engine cũ trước luật này). Kit/engine mới: mục tiêu 0 error, 0 warn.
