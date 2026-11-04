#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parseSrt(srtContent) {
  const pattern = /(\d+)\s*\n(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*\n((?:[^\n]+\n?)+)/g;
  const cues = [];
  let m;
  while ((m = pattern.exec(srtContent)) !== null) {
    const idx = parseInt(m[1], 10);
    const s1 = parseInt(m[2], 10) * 3600 + parseInt(m[3], 10) * 60 + parseInt(m[4], 10) + parseInt(m[5], 10) / 1000.0;
    const s2 = parseInt(m[6], 10) * 3600 + parseInt(m[7], 10) * 60 + parseInt(m[8], 10) + parseInt(m[9], 10) / 1000.0;
    const text = m[10].trim().replace(/\r?\n/g, " ");

    const words = text.split(/\s+/).filter(Boolean);
    const totalChars = words.reduce((acc, w) => acc + w.length, 0);
    const dur = Math.max(0.1, s2 - s1);
    let currT = s1;
    const wordList = words.map(w => {
      const wDur = dur * (w.length / Math.max(1, totalChars));
      const item = {
        word: w,
        start: Number(currT.toFixed(3)),
        end: Number((currT + wDur).toFixed(3))
      };
      currT += wDur;
      return item;
    });

    cues.push({
      idx,
      start: Number(s1.toFixed(3)),
      end: Number(s2.toFixed(3)),
      text,
      words: wordList
    });
  }
  return cues;
}

function escapeXmlAttr(val) {
  if (val === undefined || val === null) return "";
  return String(val)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function generateSvml({ scenes, duration, audioRel, logoRel, styleRel }) {
  const compImports = [
    '  <import as="hook" from="@sokinl/hook@1"/>',
    '  <import as="bignumber" from="@sokinl/big-number@1"/>',
    '  <import as="threecards" from="@sokinl/three-cards@1"/>',
    '  <import as="flowsteps" from="@sokinl/flow-steps@1"/>',
    '  <import as="outrocta" from="@sokinl/outro-cta@1"/>',
    '  <import as="karaoke" from="@sokinl/karaoke@1"/>'
  ].join("\n");

  const totalFrames = Math.round(duration * 30);

  const windowsXml = scenes.map(s => {
    const startF = Math.round(s.start * 30);
    const endF = Math.round(s.end * 30);
    return `    <time:Window id="win-${s.id}" from="${startF}f" until="${endF}f"/>`;
  }).join("\n");

  const sceneElementsXml = scenes.map(s => {
    const alias = s.component.replace(/[^a-zA-Z0-9]/g, "");
    const props = s.props || {};
    const propAttrs = Object.entries(props)
      .map(([k, v]) => `${k}="${escapeXmlAttr(v)}"`)
      .join(" ");
    return `  <${alias}:Scene id="${s.id}-scene" timeline={main-timeline.timeline} within={vertical.bounds} during={main-timeline.win-${s.id}} ${propAttrs}/>`;
  }).join("\n");

  const filmTracksXml = scenes.map(s => {
    return `    <film:Track source={${s.id}-scene.visual}/>`;
  }).join("\n");

  return `<?svml using="@hypit/markup@1"?>
<svml>
  <import as="asset" from="@hypit/media@1"/>
  <import as="visual" from="@hypit/visual-track@1"/>
  <import as="audio" from="@hypit/audio-track@1"/>
  <import as="mediaop" from="@hypit/media-operations@1"/>
  <import as="time" from="@hypit/timeline-author@1"/>
  <import as="space" from="@hypit/spatial@1"/>
  <import as="film" from="@hypit/film@1"/>
  <import as="html" from="@hypit/html-video@1"/>
  <import as="style" source="${styleRel}"/>

${compImports}

  <space:Canvas id="vertical" width="1080" height="1920"/>
  <space:Frame id="full-frame" within={vertical.bounds} left="0%" top="0%" right="100%" bottom="100%"/>
  <space:Frame id="logo-frame" within={vertical.bounds} left="60px" top="60px" right="260px" bottom="116px"/>
  <space:Frame id="caption-frame" within={vertical.bounds} left="40px" top="1500px" right="1040px" bottom="1780px"/>

  <space:Extent id="logo-extent" width="1200" height="307"/>

  <time:Clock id="clock" frame-rate="30"/>

  <asset:Audio id="mix" src="${audioRel}"/>
  <mediaop:Normalize id="audio-media" source={mix} video="none" audio="default" span-authority="audio" clock={clock}/>

  <asset:Image id="logo-img" src="${logoRel}"/>

  <time:Timeline id="main-timeline" clock={clock} end="${totalFrames}f">
    <time:Window id="full-window" from="start" until="${totalFrames}f"/>
${windowsXml}
  </time:Timeline>

  <audio:Track id="mix-track" timeline={main-timeline.timeline}>
    <audio:Clip id="mix-clip" source={audio-media.media} during={main-timeline.full-window}/>
  </audio:Track>

  <visual:Track id="logo-track" timeline={main-timeline.timeline}>
    <visual:Clip id="logo-clip" image={logo-img} extent={logo-extent} frame={logo-frame} z="90" fit="contain" during={main-timeline.full-window}/>
  </visual:Track>

${sceneElementsXml}
  <karaoke:Scene id="karaoke-scene" timeline={main-timeline.timeline} within={caption-frame} during={main-timeline.full-window}/>

  <film:Film id="main" canvas={vertical.canvas} timeline={main-timeline.timeline} appearance={style.film.main}>
    <film:Track source={mix-track.audio}/>
${filmTracksXml}
    <film:Track source={logo-track.visual}/>
    <film:Track source={karaoke-scene.visual}/>
  </film:Film>

  <html:Video id="final" composition={main.composition} timeline={main-timeline.timeline}/>
</svml>
`;
}

function main() {
  const root = __dirname;
  const beatsPath = path.join(root, "beats.json");
  const srtPath = path.join(root, "assets/captions-15s.srt");

  console.log("[make-plan.mjs] Loading beats and SRT...");
  const beatsData = JSON.parse(fs.readFileSync(beatsPath, "utf-8"));
  const srtContent = fs.readFileSync(srtPath, "utf-8");

  const cues = parseSrt(srtContent);
  fs.writeFileSync(path.join(root, "assets/cues.json"), JSON.stringify(cues, null, 2), "utf-8");
  console.log(`[make-plan.mjs] Saved ${cues.length} cues to assets/cues.json`);

  // Shared body scenes for scenes 2 to 5
  const bodyScenes = [
    {
      id: "s02-bignum",
      component: "big-number",
      start: 3.933,
      end: 7.200,
      props: {
        badge: "TỔNG NGUỒN TÀI NGUYÊN",
        title: "9 Kho Nhạc & Hiệu Ứng",
        sub: "Chia làm 2 nhóm phục vụ creator",
        targetNum: "9",
        unit: "Kho Free",
        tag: "5 Nhạc + 4 SFX",
        side6Title: "Kho Nhạc Nền",
        side6Val: "5 nguồn",
        mult: "5 + 4",
        side7Title: "Kho Hiệu Ứng",
        side7Val: "4 nguồn"
      }
    },
    {
      id: "s03-cards",
      component: "three-cards",
      start: 7.200,
      end: 10.633,
      props: {
        badge: "SIÊU NĂNG LỰC 01",
        title: "5 Kho Nhạc Nền Đỉnh",
        sub: "Nguồn nhạc bản quyền sạch cho video",
        c1Name: "Pixabay",
        c1Chip: "Phổ biến",
        c1Desc: "Hàng triệu bài nhạc miễn phí",
        c2Name: "YouTube Studio",
        c2Chip: "Chính chủ",
        c2Desc: "Kho Audio Library chuẩn 100%",
        c3Name: "Mixkit & Bensound",
        c3Chip: "Chất lượng",
        c3Desc: "Tải 1-click không cần đăng ký"
      }
    },
    {
      id: "s04-flow",
      component: "flow-steps",
      start: 10.633,
      end: 13.133,
      props: {
        badge: "DANH SÁCH CHI TIẾT",
        title: "Kho Nhạc Nổi Bật",
        s1Title: "Pixabay Audio",
        s1Desc: "Đủ thể loại, lọc theo nhịp BPM",
        s2Title: "YouTube Library",
        s2Desc: "Tích hợp sẵn trong Studio",
        s3Title: "Mixkit Music",
        s3Desc: "Bản quyền thương mại tự do",
        s4Title: "Jamendo & Bensound",
        s4Desc: "Giai điệu bắt tai cho short video"
      }
    },
    {
      id: "s05-outro",
      component: "outro-cta",
      start: 13.133,
      end: 15.000,
      props: {
        badge: "TỔNG KẾT",
        question: "Bạn hay lấy nhạc dựng phim ở đâu?",
        chipCta: "Bình luận chia sẻ ngay",
        brandName: "SoKinL AI",
        brandTagline: "Nền tảng sáng tạo nội dung tự động",
        url: "sokinl.ai"
      }
    }
  ];

  // 3 Hook variants (differing ONLY in hook text and numbers)
  const hookVariants = {
    a: {
      badge1: "KHO TÀI NGUYÊN",
      badge2: "COMIC HYPE",
      line1: "Kho nhạc & hiệu ứng",
      statNumber: "9",
      line2: "miễn phí 100%?",
      card1Title: "Dành cho editor",
      card1Desc: "Làm video ngắn không lo gậy",
      card2Title: "Chia làm 2 nhóm",
      card2Desc: "5 nhạc nền + 4 hiệu ứng"
    },
    b: {
      badge1: "BÍ MẬT EDIT",
      badge2: "TIẾT KIỆM TRIỆU ĐỒNG",
      line1: "9 Nguồn âm thanh",
      statNumber: "0Đ",
      line2: "dân dựng phim giấu?",
      card1Title: "Kho tài nguyên số 1",
      card1Desc: "Nhạc bản quyền thương mại",
      card2Title: "Tải về miễn phí",
      card2Desc: "Dùng ngay cho TikTok & Reels"
    },
    c: {
      badge1: "CẢNH BÁO BẢN QUYỀN",
      badge2: "NO COPYRIGHT",
      line1: "Nhạc & SFX sạch",
      statNumber: "100%",
      line2: "không lo gậy YouTube?",
      card1Title: "An toàn tuyệt đối",
      card1Desc: "Giấy phép sử dụng rõ ràng",
      card2Title: "Tải cực nhanh",
      card2Desc: "Không cần đăng ký phức tạp"
    }
  };

  const sfxEvents = [
    { id: "boom", beat: 0.5108, time: 0.500, file: "assets/sfx/boom.mp3" },
    { id: "pop", beat: 3.9186, time: 3.933, file: "assets/sfx/pop.mp3" },
    { id: "glitch", beat: 7.2072, time: 7.200, file: "assets/sfx/glitch.mp3" },
    { id: "punch", beat: 10.6340, time: 10.633, file: "assets/sfx/punch.mp3" },
    { id: "boom", beat: 13.1425, time: 13.133, file: "assets/sfx/boom.mp3" }
  ];

  // Write plan.json (representing baseline variant A)
  const planScenesA = [
    {
      id: "s01-hook",
      component: "hook",
      start: 0.000,
      end: 3.933,
      props: hookVariants.a
    },
    ...bodyScenes
  ];

  const planJson = {
    duration: 15.0,
    bpm: beatsData.bpm || 71.74,
    scenes: planScenesA,
    sfx: sfxEvents
  };

  fs.writeFileSync(path.join(root, "plan.json"), JSON.stringify(planJson, null, 2), "utf-8");
  console.log(`[make-plan.mjs] Wrote plan.json`);

  // Generate 3 variant SVMLs
  for (const variant of ["a", "b", "c"]) {
    const scenesVariant = [
      {
        id: "s01-hook",
        component: "hook",
        start: 0.000,
        end: 3.933,
        props: hookVariants[variant]
      },
      ...bodyScenes
    ];

    const svmlContent = generateSvml({
      scenes: scenesVariant,
      duration: 15.0,
      audioRel: "./assets/audio-15s.m4a",
      logoRel: "./assets/logo-dark-bg.png",
      styleRel: "./style.svs"
    });

    const svmlPath = path.join(root, "variants", `hook-${variant}.svml`);
    fs.writeFileSync(svmlPath, svmlContent, "utf-8");
    console.log(`[make-plan.mjs] Generated variants/hook-${variant}.svml`);

    // SVRUN at root and in variants/
    const svrunRoot = `<?svml using="@hypit/markup/run@1"?>

<svrun version="1">
  <author source="./variants/hook-${variant}.svml"/>
  <target output="final.video"/>
</svrun>
`;
    fs.writeFileSync(path.join(root, `hook-${variant}.svrun`), svrunRoot, "utf-8");

    const svrunVar = `<?svml using="@hypit/markup/run@1"?>

<svrun version="1">
  <author source="./hook-${variant}.svml"/>
  <target output="final.video"/>
</svrun>
`;
    fs.writeFileSync(path.join(root, "variants", `hook-${variant}.svrun`), svrunVar, "utf-8");
  }

  console.log("[make-plan.mjs] Completed successfully!");
}

main();
