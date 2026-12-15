# 02 — Build: code recipes

Tất cả snippet dưới đây là **điểm khởi đầu**, không phải code hoàn chỉnh. Luôn chạy thử ở 1 frame trước khi render full.

## 1. Remotion skeleton

### `src/index.ts`
```ts
import { registerRoot } from "remotion";
import { RemotionRoot } from "./Root";

registerRoot(RemotionRoot);
```

### `src/Root.tsx`
```tsx
import React from "react";
import { Composition } from "remotion";
import { Video } from "./Video";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Main"
      component={Video}
      durationInFrames={15 * 30}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{
        headline: "7 giờ sáng. Mắt còn díu?",
        cta: "Bật nắp. Tỉnh liền.",
      }}
    />
  );
};
```

### `src/Video.tsx`
```tsx
import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { Hook } from "./scenes/Hook";
import { Detail } from "./scenes/Detail";
import { CTA } from "./scenes/CTA";

export const Video: React.FC<{ headline: string; cta: string }> = ({
  headline,
  cta,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#120C08" }}>
      <Sequence from={0} durationInFrames={90}>
        <Hook headline={headline} />
      </Sequence>
      <Sequence from={90} durationInFrames={210}>
        <Detail />
      </Sequence>
      <Sequence from={300} durationInFrames={150}>
        <CTA text={cta} />
      </Sequence>

      <Audio
        src={staticFile("audio/bed.mp3")}
        volume={(f) =>
          Math.min(0.35, f / 30) // fade in 1s
        }
      />
    </AbsoluteFill>
  );
};
```

> Quy ước: mỗi scene là một component riêng, nhận prop, dùng `useCurrentFrame()` bên trong. `Sequence` tự reset frame về 0 cho scene con.

---

## 2. Animation helpers

### `src/lib/anim.ts`
```ts
import { interpolate, spring } from "remotion";

export const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export const fadeUp = (frame: number, fps: number, delay = 0, distance = 48) => {
  const local = Math.max(0, frame - delay);
  const p = spring({
    frame: local,
    fps,
    config: { damping: 16, stiffness: 120, mass: 0.8 },
  });
  return {
    opacity: p,
    transform: `translateY(${(1 - p) * distance}px)`,
  };
};

export const pop = (frame: number, fps: number, delay = 0) => {
  const local = Math.max(0, frame - delay);
  const p = spring({
    frame: local,
    fps,
    config: { damping: 10, stiffness: 200, mass: 0.6 },
  });
  return { transform: `scale(${0.85 + p * 0.15})`, opacity: Math.min(1, p * 1.4) };
};

export const revealWidth = (frame: number, start: number, duration: number) =>
  interpolate(frame, [start, start + duration], [0, 1], clamp);
```

### Staggered text
```tsx
const words = headline.split(" ");
return (
  <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
    {words.map((word, i) => (
      <span
        key={i}
        style={{
          display: "inline-block",
          ...fadeUp(frame, fps, i * 3, 60),
          fontFamily: "Inter, sans-serif",
          fontWeight: 900,
          fontSize: 96,
          color: "#FFF7E8",
        }}
      >
        {word}
      </span>
    ))}
  </div>
);
```

---

## 3. Scene patterns

### 3.1 Ảnh → motion poster (Ken Burns + parallax)

```tsx
import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { clamp } from "../lib/anim";

export const KenBurns: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 300], [1.02, 1.14], clamp);
  const x = interpolate(frame, [0, 300], [0, -30], clamp);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img
        src={staticFile("images/product.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translateX(${x}px)`,
          filter: "brightness(0.92) contrast(1.05)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, transparent 35%, rgba(0,0,0,0.75) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
```

**Tách lớp thật:** nếu có ảnh nền và PNG sản phẩm riêng, cho nền chạy chậm hơn (scale 1.02→1.08), sản phẩm chạy nhanh hơn (scale 1.08→1.16) và dịch ngược nhẹ. Đó là parallax 2.5D.

### 3.2 Kinetic typography

```tsx
const lines = ["ĐẬM VỊ", "SÁNH MỊN", "LÊN DÂY CÓT"];
const lineIndex = Math.min(lines.length - 1, Math.floor(frame / 20));
const local = frame % 20;
const p = spring({ frame: local, fps, config: { damping: 12, stiffness: 220 } });

<div
  style={{
    fontSize: 150,
    fontWeight: 900,
    color: "#FFC229",
    transform: `scale(${0.9 + p * 0.1})`,
    opacity: p,
  }}
>
  {lines[lineIndex]}
</div>
```

Dùng `<Sequence>` cho từng line nếu cần timing chính xác hơn.

### 3.3 Product UI / dashboard

- Dựng UI bằng HTML/CSS trong Remotion, không chụp ảnh màn hình nếu có thể.
- Dùng `transform: scale()` trên wrapper để fit 1080×1920.
- Chart: dùng `@remotion/paths` hoặc SVG path + `strokeDasharray`/`strokeDashoffset` theo frame.
- Số liệu: `interpolate` + `toLocaleString("vi-VN")`.

```tsx
const value = Math.round(interpolate(frame, [0, 60], [0, 125000], clamp));
<div>{value.toLocaleString("vi-VN")} đ</div>
```

### 3.4 Data chart

```tsx
const bars = [42, 68, 91, 57, 76];
{bars.map((v, i) => {
  const h = interpolate(frame, [i * 5, i * 5 + 30], [0, v], clamp);
  return <div key={i} style={{ height: `${h}%`, width: 90, background: "#FFC229" }} />;
})}
```

---

## 4. Media

### Ảnh
```tsx
import { Img, staticFile } from "remotion";

<Img src={staticFile("images/hero.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
```

- Ảnh < 2000px: dùng trực tiếp.
- Ảnh > 4000px: resize trước bằng `sips`/`ffmpeg` để render nhanh.
- Luôn đặt trong `public/`, gọi bằng `staticFile()`.

### Video footage
```tsx
import { OffthreadVideo, staticFile } from "remotion";

<OffthreadVideo
  src={staticFile("footage/clip.mp4")}
  trimBefore={2 * 30}
  durationInFrames={4 * 30}
  style={{ width: "100%", height: "100%", objectFit: "cover" }}
/>
```
- `OffthreadVideo` ổn định cho render; `<Video>` của `@remotion/media` dùng WebCodecs, phù hợp preview/experimental.
- `trimBefore` tính bằng frame; `durationInFrames` chọn số frame nguồn (từ v4.0.530).
- `trimAfter` đã deprecated; dùng `durationInFrames` thay thế.
- Cắt bằng Remotion props khi còn cần chỉnh; chỉ cắt bằng FFmpeg khi đã chốt.

### Audio
```tsx
import { Audio } from "@remotion/media";
import { staticFile } from "remotion";

<Audio src={staticFile("audio/bed.mp3")} volume={0.35} loop />
<Audio src={staticFile("audio/whoosh.wav")} volume={0.8} />
```

Fade:
```tsx
<Audio
  src={staticFile("audio/bed.mp3")}
  volume={(f) =>
    interpolate(f, [0, 30, 420, 450], [0, 0.35, 0.35, 0], clamp)
  }
/>
```

### Font
```tsx
import { loadFont } from "@remotion/google-fonts/Inter";
const { fontFamily } = loadFont();
```
Hoặc self-host:
```tsx
import { staticFile } from "remotion";
const fontFamily = "Brand Sans";
// @font-face trong CSS, src: url(staticFile("fonts/BrandSans-Bold.woff2"))
```
Luôn kiểm tra dấu tiếng Việt: ư, ơ, ă, â, đ, ạ, ệ, ộ, ờ, ữ.

---

## 5. Captions

### 5.1 Data shape
```ts
type Caption = {
  text: string;
  startMs: number;
  endMs: number;
  timestampMs: number | null;
  confidence: number | null;
};
```

### 5.2 TikTok-style pages
```tsx
import { createTikTokStyleCaptions } from "@remotion/captions";
import { useMemo } from "react";

const { pages } = useMemo(
  () =>
    createTikTokStyleCaptions({
      captions,
      combineTokensWithinMilliseconds: 1200,
    }),
  [captions]
);

{pages.map((page, i) => {
  const from = Math.round((page.startMs / 1000) * fps);
  const duration = Math.max(1, Math.round((page.durationMs / 1000) * fps));
  return (
    <Sequence key={i} from={from} durationInFrames={duration}>
      <div style={{ position: "absolute", bottom: 220, width: "100%", textAlign: "center" }}>
        {page.tokens.map((t, j) => (
          <span key={j} style={{ fontSize: 56, fontWeight: 800, color: "#fff", textShadow: "0 3px 12px #000" }}>
            {t.text}{" "}
          </span>
        ))}
      </div>
    </Sequence>
  );
})}
```

### 5.3 SRT đơn giản
```ts
export const parseSrt = (srt: string) =>
  srt
    .replace(/\r/g, "")
    .split("\n\n")
    .filter(Boolean)
    .map((block) => {
      const [time, ...rest] = block.split("\n");
      const [start, end] = time.split(" --> ");
      const toMs = (t: string) => {
        const [h, m, s] = t.split(":");
        const [sec, ms] = s.split(",");
        return (+h * 3600 + +m * 60 + +sec) * 1000 + +ms;
      };
      return { startMs: toMs(start), endMs: toMs(end), text: rest.join(" ").trim() };
    });
```

**Quy tắc caption:** 2–5 từ/cụm, tối đa 2 dòng, không che mặt/sản phẩm, đặt trong safe area (cách đáy 180–260px với 1080×1920).

---

## 6. 3D

### 6.1 ThreeCanvas + R3F + Drei

```tsx
import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ContactShadows, Environment } from "@react-three/drei";

export const Product3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  return (
    <ThreeCanvas width={width} height={height} camera={{ position: [0, 0.6, 5], fov: 35 }}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 6, 3]} intensity={2.2} />
      <Environment preset="studio" />

      <mesh rotation={[0.2, frame * 0.015, 0]} position={[0, 0.2, 0]}>
        <torusKnotGeometry args={[1, 0.35, 220, 32]} />
        <meshStandardMaterial color="#FFC229" metalness={0.9} roughness={0.18} />
      </mesh>

      <ContactShadows position={[0, -1.1, 0]} opacity={0.45} blur={2.6} />
    </ThreeCanvas>
  );
};
```

**Quy tắc sống còn:**
- Không `useFrame()`.
- Không animation tự chạy (shader time, CSS 3D).
- Mọi thứ tính từ `frame`.
- Model GLB: `useGLTF(staticFile("models/product.glb"))`, bọc `<Suspense>` và dùng `delayRender()` nếu cần chờ load.

### 6.2 Postprocessing

Chỉ dùng khi thật cần. Trong Remotion, `@react-three/postprocessing` có thể dùng render loop nội bộ; **test 3 frame khác nhau**. Nếu nhấp nháy hoặc frame không đổi, bỏ và làm bloom giả:

```tsx
// Bloom giả: lớp copy mờ + blend screen
<mesh scale={1.02}>
  <torusKnotGeometry args={[1, 0.35, 220, 32]} />
  <meshBasicMaterial color="#FFC229" transparent opacity={0.18} blending={THREE.AdditiveBlending} />
</mesh>
```

Hoặc render 3D riêng ra PNG sequence, composite trong Remotion/FFmpeg.

### 6.3 Rapier — precompute, đừng mount

```ts
// scripts/physics.mjs
import RAPIER from "@dimforge/rapier3d-compat";
await RAPIER.init();

const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 4, 0));
world.createCollider(RAPIER.ColliderDesc.ball(0.5), body);

const out = [];
for (let f = 0; f < 300; f++) {
  world.step();
  const t = body.translation();
  out.push({ f, y: t.y, x: t.x, z: t.z });
}
console.log(JSON.stringify(out));
```

Trong Remotion:
```tsx
const y = positions[Math.min(frame, positions.length - 1)].y;
<mesh position={[0, y, 0]}>...</mesh>
```
Lưu ý: `world.step()` mặc định 1/60s; nếu video 30fps, step 2 lần/frame hoặc đổi `world.timestep`.

---

## 7. Lottie / Rive

### Lottie
```tsx
import { Lottie, getLottieMetadata } from "@remotion/lottie";
import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";

const [data, setData] = useState(null);
const [handle] = useState(() => delayRender());

useEffect(() => {
  fetch(staticFile("animations/confetti.json"))
    .then((r) => r.json())
    .then((json) => {
      setData(json);
      continueRender(handle);
    });
}, [handle]);

return data ? <Lottie animationData={data} /> : null;
```

### Rive
```tsx
import { RemotionRiveCanvas } from "@remotion/rive";
import { staticFile } from "remotion";

<RemotionRiveCanvas src={staticFile("animations/hero.riv")} />
```
Kiểm tra props/version trong docs Remotion; Rive runtime có thể cần `fit`/`alignment`.

### Web (không render)
```tsx
// Rive React
import { useRive } from "@rive-app/react-canvas";
const { RiveComponent } = useRive({ src: "/hero.riv", stateMachines: "State Machine 1", autoplay: true });
<RiveComponent />
```

---

## 8. Satori + SVGO

### Satori title card
```tsx
// scripts/card.tsx
import React from "react";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import fs from "node:fs";

const font = fs.readFileSync("assets/fonts/Inter-Bold.ttf");

const svg = await satori(
  <div
    style={{
      width: 1080,
      height: 1920,
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      padding: 96,
      background: "linear-gradient(160deg, #120C08, #2A1C14)",
      color: "#FFF7E8",
      fontFamily: "Inter",
    }}
  >
    <div style={{ fontSize: 40, color: "#FFC229", letterSpacing: 6 }}>ÔNG THỌ</div>
    <div style={{ fontSize: 132, fontWeight: 900, lineHeight: 1.02, marginTop: 24 }}>
      ĐẬM VỊ
      <br />
      SÁNH MỊN
    </div>
    <div style={{ fontSize: 44, marginTop: 32, opacity: 0.8 }}>Vị ngọt đánh thức ngày mới</div>
  </div>,
  {
    width: 1080,
    height: 1920,
    fonts: [{ name: "Inter", data: font, weight: 700, style: "normal" }],
  }
);

fs.writeFileSync("public/card.svg", svg);
fs.writeFileSync("public/card.png", new Resvg(svg).render().asPng());
```

Dùng `card.png` làm layer trong Remotion, hoặc đưa `card.svg` qua SVGO trước.

### SVGO
```bash
npx svgo public/logo.svg -o public/logo.min.svg --multipass
```
Kiểm tra lại bằng mắt; nếu SVG có animation/CSS/ID, tạo `svgo.config.mjs` và tắt các plugin phá cấu trúc:
```js
export default {
  plugins: [
    {
      name: "preset-default",
      params: { overrides: { removeIds: false, cleanupIds: false } },
    },
  ],
};
```

---

## 9. GSAP trong Remotion

### Cách đúng: `@remotion/gsap`
```tsx
import { useGsapTimeline } from "@remotion/gsap";
import { AbsoluteFill } from "remotion";

export const Scene: React.FC = () => {
  const scope = useGsapTimeline<HTMLDivElement>(({ timeline, selector }) => {
    timeline
      .from(selector("[data-title]"), {
        y: 60,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
      })
      .from(
        selector("[data-card]"),
        { y: 40, opacity: 0, stagger: 0.08, duration: 0.6 },
        "-=0.4"
      );
  });

  return (
    <AbsoluteFill ref={scope} style={{ background: "#120C08" }}>
      <h1 data-title style={{ color: "#fff", fontSize: 96 }}>Đậm vị</h1>
      <div data-card>...</div>
      <div data-card>...</div>
    </AbsoluteFill>
  );
};
```
Package tự tạo timeline paused và seek theo frame. Không dùng `ScrollTrigger`, `repeat: -1`, `gsap.ticker`.

### Web standalone
```ts
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);
const split = SplitText.create(".headline", { type: "chars,words" });
gsap.from(split.chars, {
  yPercent: 120,
  opacity: 0,
  stagger: 0.02,
  duration: 0.8,
  ease: "power4.out",
});
```

---

## 10. Motion / Anime.js (web scene)

### Motion
```tsx
import { motion, AnimatePresence } from "motion/react";

<AnimatePresence>
  {open && (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ type: "spring", stiffness: 120, damping: 18 }}
    />
  )}
</AnimatePresence>
```

### Anime.js v4
```ts
import { animate, createTimeline, stagger } from "animejs";

const tl = createTimeline({ defaults: { duration: 600, ease: "outExpo" } });
tl.add(".title", { y: [60, 0], opacity: [0, 1] })
  .add(".card", { y: [30, 0], opacity: [0, 1], delay: stagger(80) }, "-=300");
```

**Trong Remotion:** không dùng trực tiếp hai thư viện này nếu chúng tự chạy theo thời gian thực. Cách an toàn:
1. Dựng web page riêng, dùng GSAP/Motion/Anime.
2. Record bằng Playwright (skill `ui-demo`) hoặc chụp từng frame.
3. Đưa footage vào Remotion/FFmpeg.

---

## 11. Motion Canvas scene

```tsx
import { makeScene2D, Txt, Rect, createRef } from "@motion-canvas/2d";
import { all, waitFor } from "@motion-canvas/core";

export default makeScene2D(function* (view) {
  const title = createRef<Txt>();
  const underline = createRef<Rect>();

  view.add(
    <>
      <Txt ref={title} text="20 repo" fontSize={160} fontWeight={900} fill="#fff" y={-60} />
      <Rect ref={underline} width={0} height={12} fill="#ff5a3c" y={60} />
    </>
  );

  yield* all(title().opacity(0, 0).to(1, 0.5), underline().width(520, 0.8));
  yield* waitFor(1.2);
});
```
Render bằng Motion Canvas editor hoặc FFmpeg exporter; đồng bộ voiceover bằng `waitFor()` theo timestamp.

---

## 12. Mediabunny + Howler

### Mediabunny đọc metadata
```ts
import { Input, ALL_FORMATS, BlobSource } from "mediabunny";

const input = new Input({ formats: ALL_FORMATS, source: new BlobSource(file) });
const duration = await input.computeDuration();
const video = await input.getPrimaryVideoTrack();
const { displayWidth, displayHeight } = await video.getDisplayDimensions();
```

### Mediabunny ghi MP4 (browser)
```ts
import { Output, BufferTarget, Mp4OutputFormat, CanvasSource } from "mediabunny";

const output = new Output({ format: new Mp4OutputFormat(), target: new BufferTarget() });
const source = new CanvasSource(canvas, { codec: "avc", bitrate: 6_000_000 });
output.addVideoTrack(source, { frameRate: 30 });
await output.start();
await source.add(0, 1); // timestamp giây, duration giây
await output.finalize();
const buffer = output.target.buffer;
```
Kiểm tra docs cho API mới nhất; Mediabunny tiến hoá nhanh.

### Howler
```ts
import { Howl, Howler } from "howler";

const music = new Howl({ src: ["/audio/bed.mp3"], volume: 0.35, loop: true, fade: true });
music.play();
Howler.volume(0.8);
```
Chỉ dùng cho web runtime/preview. Không dùng trong render Remotion.

---

## 13. Render commands

### Preview
```bash
npx remotion studio
npx remotion studio --no-open
```

### Still (kiểm tra frame)
```bash
npx remotion still src/index.ts Main out/frame-01.png --frame=15
```

### MP4
```bash
npx remotion render src/index.ts Main out/master-9x16.mp4 \
  --codec=h264 \
  --crf=18 \
  --pixel-format=yuv420p \
  --concurrency=4
```

### ProRes (master chất lượng cao)
```bash
npx remotion render src/index.ts Main out/master.mov \
  --codec=prores --prores-profile=4444
```

### Transparent WebM
```bash
npx remotion render src/index.ts Main out/overlay.webm \
  --codec=vp9 --pixel-format=yuva420p --crf=18
```

### Audio riêng
```bash
npx remotion render src/index.ts Main out/video.mp4 --muted
```
Rồi mix audio bằng FFmpeg nếu cần kiểm soát loudness.

### Render nhanh bản nháp
```bash
npx remotion render src/index.ts Main out/draft.mp4 \
  --scale=0.5 --crf=28 --concurrency=4
```
Dùng để review nhịp, không dùng để giao.

---

## 14. Checklist trước khi render full

- [ ] Preview 3 frame: đầu, giữa, cuối.
- [ ] Không có chữ tràn/cắt.
- [ ] Ảnh không bị mờ do scale quá lớn.
- [ ] Audio có tiếng, không clipping.
- [ ] Caption đúng chính tả, đúng timing.
- [ ] `durationInFrames` khớp brief.
- [ ] `fps` khớp composition.
- [ ] Asset nằm trong `public/`, không dùng đường dẫn tuyệt đối.
- [ ] Không có `console.log` gây chậm.
- [ ] Render draft 0.5x xem nhịp trước.
