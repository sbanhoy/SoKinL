# 01 — Stack: 20 repo video, vai trò và cách dùng

Ảnh chụp phiên bản: **2026-10-21**. Luôn kiểm tra lại version khi cài; các API dưới đây là API neo, không phải toàn bộ tài liệu.

## Bảng tra nhanh

| # | Repo | Tầng | Một câu | Mặc định? |
|---|---|---|---|---|
| 01 | remotion-dev/skills | Skills | Dạy agent viết Remotion đúng chuẩn | Có |
| 02 | motiondivision/ai-kit | Skills | Skill + MCP dạy Motion bằng docs live | Khi dùng Motion |
| 03 | greensock/gsap-skills | Skills | Dạy agent viết GSAP đúng | Khi dùng GSAP |
| 04 | svg/svgo | Design | Tối ưu SVG | Khi có SVG |
| 05 | vercel/satori | Design | HTML/JSX → SVG/PNG | Khi cần title card |
| 06 | greensock/GSAP | Animate | Timeline animation mạnh | Web scene |
| 07 | juliangarnier/anime | Animate | Animation nhẹ, SVG, JS | Web scene |
| 08 | motiondivision/motion | Animate | Animation React/JS hiện đại | Web scene |
| 09 | rive-app/rive-react | Animate | Vector animation có state machine | Khi có `.riv` |
| 10 | airbnb/lottie-web | Animate | Phát animation After Effects | Khi có `.json` |
| 11 | remotion-dev/remotion | Build 2D | Video bằng React, xuất MP4 | **Có** |
| 12 | motion-canvas/motion-canvas | Build 2D | Explainer vector bằng generator | Khi cần diagram |
| 13 | mrdoob/three.js | Build 3D | 3D trên web | Khi cần 3D |
| 14 | pmndrs/react-three-fiber | Build 3D | three.js bằng React | Khi cần 3D + React |
| 15 | pmndrs/drei | Build 3D | Helper R3F | Khi dùng R3F |
| 16 | dimforge/rapier | Build 3D | Vật lý | Khi cần va chạm |
| 17 | pmndrs/postprocessing | Build 3D | Bloom, DOF, vignette | Khi cần look |
| 18 | goldfire/howler.js | Sound/Render | Audio cho web | Chỉ web |
| 19 | Vanilagy/mediabunny | Sound/Render | Đọc/ghi/convert media trong browser | Khi cần |
| 20 | FFmpeg/FFmpeg | Sound/Render | Chuyển mã, ghép, mix, caption | **Có** |

---

## 01. Remotion Skills — `remotion-dev/skills`

**Vai trò:** bộ Agent Skills chính thức của Remotion, gồm 12 skill con: `remotion-best-practices` (router), `remotion-create`, `remotion-markup`, `remotion-studio`, `remotion-render`, `remotion-captions`, `remotion-maps`, `remotion-multimedia`, `remotion-interactivity`, `remotion-saas`, `remotion-docs`, `remotion-upgrade`.

**Cài:**
```bash
npx skills add remotion-dev/skills
# hoặc trong project Remotion:
npx remotion skills add
```

**Dùng khi:** bất kỳ project Remotion nào. Đây là thứ nên đọc đầu tiên trước khi viết composition.

**Điểm cốt lõi:**
- Preview trước, render sau. Người dùng muốn xem Studio, không phải chờ MP4.
- Mọi animation phải deterministic theo `useCurrentFrame()`.
- Dùng `spring()` cho chuyển động tự nhiên, `interpolate()` cho mapping tuyến tính.
- Tách scene bằng `<Sequence>`; mỗi scene một file.
- Không sửa code người dùng đang sửa dở.

**Tránh:** copy nguyên template mà không đọc `remotion-best-practices`; bỏ qua `remotion-render` khi render.

---

## 02. Motion AI Kit — `motiondivision/ai-kit`

**Vai trò:** skill `/motion` + MCP server chính thức của Motion. Cung cấp docs live, example metadata, CSS spring generation, Performance Doctor, transition editor.

**Cài:**
```bash
npx motion-ai
# Motion+ (tuỳ chọn):
npx motion-ai --plus
```
Cài cho Claude Code/Cursor/Codex/OpenCode/Gemini/Copilot; sau đó bật MCP server trong agent nếu cần.

**Dùng khi:** project dùng Motion (React hoặc JS) và bạn muốn API đúng phiên bản, không dựa vào kiến thức cũ.

**Điểm cốt lõi:**
- Docs search miễn phí; không cần token.
- CSS spring: sinh `linear()` curve, dùng được mà không cần runtime.
- Performance Doctor: chấm điểm render cost, gợi ý sửa.
- Transition editor: chỉnh easing/spring trực quan.

**Tránh:** cài `--plus` khi chưa có tài khoản Motion+; coi MCP là bắt buộc — skill vẫn dùng được khi không có MCP.

---

## 03. GSAP Skills — `greensock/gsap-skills`

**Vai trò:** skill chính thức dạy GSAP: core API, timeline, ScrollTrigger, plugins, React/Vue/Svelte, performance.

**Cài:**
```bash
npx skills add https://github.com/greensock/gsap-skills
```

**Dùng khi:** cần timeline phức tạp, scroll-driven, SVG morph, text split, hoặc animation chạy trên web page.

**Điểm cốt lõi:**
- GSAP 3.13+ miễn phí toàn bộ plugin, kể cả SplitText và MorphSVG.
- Timeline lồng nhau, `position` parameter (`"-=0.4"`, `"<"`, `">"`).
- `gsap.matchMedia()` cho responsive; `gsap.context()` để cleanup trong React.
- Trong React: `useGSAP()` từ `@gsap/react` thay cho `useEffect` thủ công.

**Tránh:** dùng ScrollTrigger trong video render; dùng GSAP ticker trong Remotion.

---

## 04. SVGO — `svg/svgo`

**Vai trò:** tối ưu SVG: bỏ metadata, gộp path, giảm dung lượng.

**Cài:**
```bash
npm i -D svgo
npx svgo -i input.svg -o output.svg --multipass
```

**Dùng khi:** có logo/icon/illustration SVG trước khi import vào Remotion/Satori.

**Điểm cốt lõi:**
- `--multipass` chạy nhiều vòng, giảm thêm 5–15%.
- Giữ `viewBox`; bỏ `width`/`height` cố định nếu cần scale.
- Kiểm tra file sau khi tối ưu bằng render thử — SVGO có thể phá animation SMIL/CSS.

**Tránh:** tối ưu SVG có ID đang được JS/CSS tham chiếu mà không cấu hình `removeIds`/`cleanupIds`.

---

## 05. Satori — `vercel/satori`

**Vai trò:** chuyển HTML/JSX + CSS subset thành SVG, thường dùng để sinh OG image, title card, diagram.

**Cài:**
```bash
npm i satori @resvg/resvg-js
# hoặc: npm i satori sharp
```

**Dùng khi:** cần title card/quote card/diagram từ HTML mà không muốn chụp browser.

**Điểm cốt lõi:**
- Chỉ JSX thuần, không hook, không state, không event.
- Bắt buộc truyền `fonts` (Buffer/ArrayBuffer); không có font hệ thống.
- Hỗ trợ subset CSS: flexbox, grid cơ bản, gradient, shadow, border, transform.
- Xuất SVG; rasterize bằng `@resvg/resvg-js` hoặc `sharp`.

**Tránh:** dùng `useState`, `useEffect`, `dangerouslySetInnerHTML` (trừ `<style>`/`<script>`), hoặc CSS ngoài subset.

---

## 06. GSAP — `greensock/GSAP`

**Vai trò:** animation engine mạnh nhất cho web: timeline, easing, SVG, text, scroll.

**Cài:**
```bash
npm i gsap
npm i @gsap/react   # nếu dùng React
# trong Remotion:
npm i @remotion/gsap --save-exact
```

**Dùng khi:** landing page, web demo, hero animation, SVG morph, text reveal; hoặc cần timeline chạy trong browser trước khi capture. Trong Remotion, dùng `useGsapTimeline()` từ `@remotion/gsap` để timeline tự seek theo frame.

**Điểm cốt lõi:**
```ts
import gsap from "gsap";
const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
tl.from(".title", { y: 60, opacity: 0, duration: 0.8 })
  .from(".card", { y: 30, opacity: 0, stagger: 0.08 }, "-=0.4");
```
- `fromTo()` khi cần kiểm soát cả trạng thái đầu và cuối.
- `stagger` cho grid/list.
- Plugin miễn phí: SplitText, MorphSVG, DrawSVG, ScrollTrigger, Flip.

**Tránh:** lạm dụng `scrollTrigger` trong video; quên `gsap.context()` cleanup trong React.

---

## 07. Anime.js — `juliangarnier/anime`

**Vai trò:** animation JavaScript nhẹ, mạnh với SVG, DOM, object.

**Cài:**
```bash
npm i animejs
```

**Dùng khi:** animation đơn giản, nhẹ, không cần timeline phức tạp như GSAP.

**Điểm cốt lõi (v4):**
```ts
import { animate, createTimeline, stagger } from "animejs";

animate(".card", {
  y: [40, 0],
  opacity: [0, 1],
  duration: 600,
  delay: stagger(80),
  ease: "outCubic",
});
```
- v4 dùng ESM, API `animate`/`createTimeline`/`stagger`.
- Tên easing: `outCubic`, `inOutQuad`, `outExpo` (không phải `easeOutCubic`).
- Hỗ trợ SVG path, morph, draggable.

**Tránh:** copy snippet v3 (`anime({...})`) vào v4; import mặc định sai.

---

## 08. Motion — `motiondivision/motion`

**Vai trò:** animation React/JS hiện đại (trước đây là Framer Motion), mạnh về layout animation, gesture, spring.

**Cài:**
```bash
npm i motion
```

**Dùng khi:** React app/web demo cần animation khai báo, layout transition, drag, scroll.

**Điểm cốt lõi:**
```tsx
import { motion } from "motion/react";

<motion.div
  initial={{ opacity: 0, y: 40 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ type: "spring", stiffness: 120, damping: 18 }}
/>
```
- `layout` prop cho shared layout animation.
- `AnimatePresence` cho enter/exit.
- `useMotionValue`/`useSpring` cho giá trị động.
- Bản JS: `import { animate } from "motion"`.

**Tránh:** dùng trong Remotion mà không seek theo frame; motion dựa trên thời gian thực.

---

## 09. Rive — `rive-app/rive-react`

**Vai trò:** định dạng vector animation có state machine, runtime nhẹ, phát trên web/mobile.

**Cài:**
```bash
npm i @rive-app/react-canvas
# trong Remotion:
npm i @remotion/rive --save-exact
```

**Dùng khi:** designer giao file `.riv`, cần animation tương tác hoặc state machine (hover, click, biến đổi trạng thái).

**Điểm cốt lõi:**
```tsx
import { useRive } from "@rive-app/react-canvas";

const { RiveComponent } = useRive({
  src: "/animations/hero.riv",
  stateMachines: "State Machine 1",
  autoplay: true,
});
<RiveComponent />
```
- `Layout`/`Fit`/`Alignment` để căn chỉnh.
- State machine inputs: `useStateMachineInput`.
- Remotion: `<RemotionRiveCanvas>` từ `@remotion/rive`, frame-driven.

**Tránh:** tự dựng lại animation Rive bằng code; quên license/asset source.

---

## 10. Lottie — `airbnb/lottie-web`

**Vai trò:** phát animation After Effects (Bodymovin JSON) trên web.

**Cài:**
```bash
npm i lottie-web
# trong Remotion:
npm i @remotion/lottie lottie-web --save-exact
```

**Dùng khi:** designer giao `.json`/`.lottie`, cần icon animation, minh hoạ vector.

**Điểm cốt lõi:**
```ts
import lottie from "lottie-web";

lottie.loadAnimation({
  container: document.getElementById("lottie")!,
  renderer: "svg",
  loop: true,
  autoplay: true,
  path: "/animations/confetti.json",
});
```
- Remotion: `<Lottie animationData={...} />`, load bằng `delayRender`/`continueRender`.
- `.lottie` (dotLottie) cần `@lottiefiles/dotlottie-web`.

**Tránh:** dùng Lottie cho animation dài/phức tạp (file nặng); quên `destroy()` khi unmount.

---

## 11. Remotion — `remotion-dev/remotion`

**Vai trò:** renderer video bằng React. Đây là xương sống của pipeline.

**Cài:**
```bash
npx create-video@latest --yes --blank my-video
cd my-video
npm i
npm run dev
```

**Dùng khi:** motion graphics, text animation, product ad, explainer, bất cứ thứ gì cần render deterministic ra MP4.

**Điểm cốt lõi:**
- `Composition` khai báo `id`, `component`, `durationInFrames`, `fps`, `width`, `height`.
- `useCurrentFrame()`, `useVideoConfig()`, `interpolate()`, `spring()`, `Sequence`.
- `staticFile()` cho asset trong `public/`.
- `@remotion/media` cho `<Video>`/`<Audio>`; `@remotion/three` cho 3D; `@remotion/lottie`; `@remotion/rive`; `@remotion/gsap`.
- Render: `npx remotion render <entry> <id> out/video.mp4`.

**Tránh:** animation bằng `setTimeout`/`requestAnimationFrame`; quên `--pixel-format=yuv420p`; render 4K khi không cần.

---

## 12. Motion Canvas — `motion-canvas/motion-canvas`

**Vai trò:** thư viện TypeScript dùng generator để dựng animation vector, có editor preview, đồng bộ voiceover.

**Cài:**
```bash
npm init @motion-canvas@latest
cd <project>
npm install
npm start
```

**Dùng khi:** explainer kỹ thuật, diagram, flowchart, animation vector cần khớp lời thoại từng câu.

**Điểm cốt lõi:**
```tsx
import { makeScene2D, Txt, Rect, createRef } from "@motion-canvas/2d";
import { waitFor } from "@motion-canvas/core";

export default makeScene2D(function* (view) {
  const title = createRef<Txt>();
  view.add(<Txt ref={title} text="Xin chào" fontSize={120} fill="#fff" />);
  yield* title().opacity(0, 0).to(1, 0.6);
  yield* waitFor(1);
});
```
- `yield*` tuần tự; `all(...)` chạy song song.
- `createRef`, `createSignal`, `tween`, `loop`.
- Export video qua FFmpeg exporter hoặc image sequence.

**Tránh:** dùng cho video cần nhiều asset ảnh/video/UI phức tạp — Remotion hợp hơn.

---

## 13. three.js — `mrdoob/three.js`

**Vai trò:** 3D engine trên web: scene, camera, mesh, material, ánh sáng, shader.

**Cài:**
```bash
npm i three
```

**Dùng khi:** sản phẩm 3D, môi trường, particle, camera fly-through, abstract background.

**Điểm cốt lõi:**
- Scene + PerspectiveCamera + WebGLRenderer.
- `MeshStandardMaterial` + `Environment` cho look PBR.
- `GLTFLoader` cho model; `DRACOLoader` nếu nén.
- Trong Remotion: dùng `@remotion/three` (`<ThreeCanvas>`), không tự tạo renderer.

**Tránh:** render 3D nặng ở 4K/60fps nếu không cần; quên dispose geometry/material.

---

## 14. React Three Fiber — `pmndrs/react-three-fiber`

**Vai trò:** renderer React cho three.js; viết scene bằng JSX.

**Cài:**
```bash
npm i three @react-three/fiber
```

**Dùng khi:** cần 3D trong React, quản lý state bằng component.

**Điểm cốt lõi (v9):**
```tsx
<Canvas camera={{ position: [0, 0, 5], fov: 35 }}>
  <ambientLight intensity={1.2} />
  <mesh rotation={[0.2, 0.4, 0]}>
    <torusKnotGeometry args={[1, 0.35, 220, 32]} />
    <meshStandardMaterial color="#ffc229" metalness={0.9} roughness={0.18} />
  </mesh>
</Canvas>
```
- v9 cần React 19.
- Trong Remotion: `<ThreeCanvas>` thay `<Canvas>`; **không dùng `useFrame()`**.

**Tránh:** dùng `useFrame()` trong Remotion; render loop tự chạy ngoài frame.

---

## 15. Drei — `pmndrs/drei`

**Vai trò:** bộ helper cho R3F: environment, contact shadows, float, HTML overlay, GLTF, controls.

**Cài:**
```bash
npm i @react-three/drei
```

**Dùng khi:** dựng scene 3D nhanh, cần ánh sáng môi trường, shadow, model loader.

**Điểm cốt lõi:**
```tsx
import { Environment, ContactShadows, Float } from "@react-three/drei";

<Environment preset="studio" />
<ContactShadows position={[0, -1, 0]} opacity={0.4} blur={2.5} />
<Float speed={2} rotationIntensity={0.4} floatIntensity={0.6}>
  <mesh>...</mesh>
</Float>
```
- `useGLTF()` để load model; `Html` để overlay DOM (không dùng trong render video).
- `OrbitControls` chỉ cho preview, không dùng trong render.

**Tránh:** dùng `Html`/`OrbitControls` trong video render; chúng phụ thuộc DOM/tương tác.

---

## 16. Rapier — `dimforge/rapier`

**Vai trò:** physics engine 2D/3D hiệu năng cao (Rust/WASM). React wrapper: `@react-three/rapier`.

**Cài:**
```bash
npm i @dimforge/rapier3d-compat
# hoặc trong R3F:
npm i @react-three/rapier
```

**Dùng khi:** vật thể rơi, va chạm, domino, stacking, ragdoll, mô phỏng.

**Điểm cốt lõi:**
- `RigidBody`, `CuboidCollider`, `BallCollider`, `Physics`.
- `gravity`, `restitution`, `friction`, `mass`.
- **Trong Remotion:** không mount `<Physics>` trực tiếp. Precompute bằng script Node, xuất mảng `{frame, position, rotation}`, rồi animate mesh theo dữ liệu đó. Hoặc tự `world.step()` một lần mỗi frame với fixed timestep.

**Tránh:** dựa vào `useFrame()` của `@react-three/rapier` trong Remotion — không deterministic.

---

## 17. Postprocessing — `pmndrs/postprocessing`

**Vai trò:** hiệu ứng hậu kỳ cho three.js/R3F: bloom, depth of field, vignette, chromatic aberration, noise.

**Cài:**
```bash
npm i @react-three/postprocessing postprocessing
```

**Dùng khi:** cần look cinematic, glow, DOF cho sản phẩm 3D.

**Điểm cốt lõi:**
```tsx
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";

<EffectComposer>
  <Bloom intensity={0.7} luminanceThreshold={0.8} mipmapBlur />
  <Vignette eskil={false} offset={0.2} darkness={0.6} />
</EffectComposer>
```
- Bloom + `mipmapBlur` cho glow mềm.
- DOF tốn performance; test ở 1 frame trước.
- Trong Remotion: kiểm tra 3 frame khác nhau, tránh effect dùng thời gian thực.

**Tránh:** xếp quá nhiều effect; multisampling cao ở 4K.

---

## 18. Howler.js — `goldfire/howler.js`

**Vai trò:** audio library cho web: play, loop, fade, spatial, sprite.

**Cài:**
```bash
npm i howler
```

**Dùng khi:** web app/landing cần phát nhạc/SFX; preview tương tác.

**Điểm cốt lõi:**
```ts
import { Howl, Howler } from "howler";

const music = new Howl({
  src: ["/audio/bed.mp3"],
  volume: 0.35,
  loop: true,
  fade: true,
});
music.play();
Howler.volume(0.8);
```
- `sprite` cho nhiều SFX trong một file.
- `fade()` để duck nhạc.
- **Không dùng Howler trong Remotion render** — dùng `<Audio>` của `@remotion/media`.

**Tránh:** autoplay khi chưa có user gesture; quên `unload()`.

---

## 19. Mediabunny — `Vanilagy/mediabunny`

**Vai trò:** toolkit đọc/ghi/convert media thuần TypeScript, chạy trong browser, không dependency.

**Cài:**
```bash
npm i mediabunny
```

**Dùng khi:** cần metadata video/audio, cắt, convert, ghép, hoặc xuất MP4 ngay trong browser (ví dụ web app cho người dùng tự dựng video).

**Điểm cốt lõi:**
```ts
import { Input, ALL_FORMATS, BlobSource } from "mediabunny";

const input = new Input({
  formats: ALL_FORMATS,
  source: new BlobSource(file),
});
const duration = await input.computeDuration();
const videoTrack = await input.getPrimaryVideoTrack();
const { displayWidth, displayHeight } = await videoTrack.getDisplayDimensions();
```
- Ghi file: `Output` + `BufferTarget` + `Mp4OutputFormat` + `CanvasSource`/`AudioBufferSource`.
- Đọc lazy: chỉ đọc byte cần thiết.
- Là nền của nhiều tính năng media trong Remotion.

**Tránh:** dùng trong Node mà không kiểm tra môi trường; API browser-first.

---

## 20. FFmpeg — `FFmpeg/FFmpeg`

**Vai trò:** hậu kỳ: chuyển mã, ghép, cắt, mix audio, burn subtitle, chuẩn hoá loudness.

**Cài:**
```bash
brew install ffmpeg          # macOS
# hoặc tải binary từ ffmpeg.org
```

**Dùng khi:** luôn luôn, ở bước cuối. Remotion xuất master; FFmpeg lo phần còn lại.

**Điểm cốt lõi:**
```bash
ffmpeg -i in.mp4 -c:v libx264 -preset slow -crf 18 \
  -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart out.mp4
```
- `-crf 18` gần như lossless; `-crf 20–23` cho file nhẹ.
- `loudnorm=I=-14:TP=-1:LRA=11` cho social.
- `subtitles=captions.srt` để burn caption.
- Concat demuxer để ghép nhiều clip cùng codec.

**Tránh:** re-encode nhiều lần; dùng `-c copy` khi không cùng codec/timebase.

---

## Chọn stack theo thời gian build

| Mục tiêu | Stack tối thiểu | Thời gian ước tính |
|---|---|---|
| 1 ảnh → 10s motion poster | Remotion + FFmpeg | 20–40 phút |
| 15s product ad | Remotion + Satori (optional) + FFmpeg | 45–90 phút |
| 30s explainer có VO | Remotion hoặc Motion Canvas + FFmpeg | 1.5–3 giờ |
| 15s 3D product | Remotion + R3F + Drei + Postprocessing + FFmpeg | 2–4 giờ |
| Edit footage 30s | FFmpeg + Remotion overlay | 30–60 phút |
| Web interactive demo | GSAP/Motion + Playwright capture | 1–2 giờ |

Thời gian là ước lượng cho agent; con số thực tế phụ thuộc asset và số lần sửa.
