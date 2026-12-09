#!/usr/bin/env node
// tools/upgrade-be-so-imaginative-story.mjs — Nâng cấp truyện "Bé Sò Và Đám Mây Kẹo Bông Gòn"
// Giải quyết triệt để:
// 1. Nội dung giàu trí tưởng tượng thần tiên cho bé 4 tuổi (Cô Tiên Mây đánh rơi gối bông, Chiếc nồi lốc xoáy cầu vồng,
//    Nỗi sợ đáng yêu "cầm đám mây có bị kéo bay lên trời như bóng bay không?", Đám mây chơi trốn tìm trên đầu lưỡi,
//    Tách đám mây bông thành đôi cánh thiên thần hồng phấn).
// 2. Khoá chặt vật thể Kẹo Bông Gòn (bông đường hồng phấn xốp như mây quấn trên 1 que gỗ nhỏ, CẤM kẹo mút, CẤM ốc quế kem)
//    ngay trong `art.prompt` của từng cảnh (s01..s07) và `data/character.json`.

import fs from "node:fs";
import path from "node:path";

const projectDir = path.resolve(process.argv[2] || "truyen-be-so-lan-dau-duoc");
const dataDir = path.join(projectDir, "data");
fs.mkdirSync(dataDir, { recursive: true });

const CHARACTER_LOCK_EN =
  "4-year-old Vietnamese boy named Be So, short fluffy dark-chestnut curly hair (#3E2723), big round curious dark eyes, chubby rosy cheeks, ALWAYS wearing a sky-blue long-sleeve cotton t-shirt (#4FC3F7) underneath warm oat-beige corduroy overalls (#D7CCC8) with two round wooden buttons, and clean white canvas sneakers";

const PROP_LOCK_EN =
  "a large fluffy pastel-pink spun-sugar cotton candy cloud (airy cotton-wool cloud texture, 25cm wide) wrapped around a SINGLE thin plain wooden stick (4mm thin round birch dowel). STRICTLY NO lollipop, NO hard candy, NO waffle cone, NO ice cream cone, NO cup";

const title = "Bé Sò Và Đám Mây Kẹo Bông Gòn Biết Bay";
const refrain = "Kẹo bông gòn, mềm như mây, thơm lừng tay!";
const moral = "Khi con biết sẻ chia, một đám mây nhỏ cũng hóa thành đôi cánh niềm vui!";
const parentQuestion = "Nếu con có một đám mây kẹo bông gòn biết bay, con sẽ cưỡi mây bay tới đâu đầu tiên?";

const character = {
  name: "Bé Sò",
  desc: "Bé trai bốn tuổi, tóc xoăn tít màu hạt dẻ, mắt tròn xoe, mặc áo thun xanh da trời trong quần yếm màu kem",
  visualLockEn: CHARACTER_LOCK_EN,
  color: "#FFF3E0",
  accent: "#FFB74D",
};

const scenes = [
  {
    id: "s01-hook",
    type: "hook-character",
    transition: "none",
    duration: 10,
    title: "Gối Mây Của Cô Tiên",
    caption: "Gối Mây Đi Lạc Xuống Phố",
    lines: [
      "Ơ kìa! Sao hôm nay có một đám mây hồng trên bầu trời lại đi lạc xuống tận vỉa hè, đậu ngay trên chiếc que gỗ nhỏ xíu thế kia?",
      "Bé Sò bốn tuổi tròn xoe mắt, thầm nghĩ: Hay là cô Tiên Mây vừa ngủ gật rồi đánh rơi chiếc gối bông hồng xuống phố?",
    ],
    art: {
      file: "assets/illustrations/s01-hook.jpg",
      prompt: `Scene 1: ${CHARACTER_LOCK_EN}, standing on a warm sunlit afternoon park sidewalk, looking up in wide-eyed magical wonder at ${PROP_LOCK_EN} floating like a real glowing pink sky cloud with tiny sparkles around it`,
    },
  },
  {
    id: "s02-problem",
    type: "problem",
    transition: "fade",
    duration: 10,
    title: "Chiếc Nồi Lốc Xoáy Phép Thuật",
    caption: "Chiếc Nồi Quay Tơ Cầu Vồng",
    lines: [
      "Sò chạy lại gần thì thấy bác bán kẹo chỉ rắc một muỗng hạt đường trắng vào chiếc nồi xoay tít như cơn lốc xoáy nhỏ.",
      "Thế mà hàng ngàn sợi tơ hồng phấn cứ thế bay vút lên như phép thuật, quấn quanh chiếc que gỗ thành một đám mây bông khổng lồ!",
    ],
    art: {
      file: "assets/illustrations/s02-problem.jpg",
      prompt: `Scene 2: ${CHARACTER_LOCK_EN}, leaning forward with amazed sparkling eyes beside a vintage fairy-tale cotton candy spinning bowl where magical ribbons of fluffy pink spun sugar swirl upward around a thin wooden stick into ${PROP_LOCK_EN}`,
    },
  },
  {
    id: "s03-beat1",
    type: "beat-1",
    transition: "rise",
    duration: 11,
    title: "Sợ Mây Kéo Bay Lên Trời",
    caption: "Cầm Mây Có Bay Lên Trời?",
    refrain,
    lines: [
      "Mẹ mua tặng Sò một đám mây hồng to bằng cả cái mũ bảo hiểm, nhưng cầm lên lại nhẹ bẫng như không khí!",
      "Sò nắm chặt que gỗ bằng hai tay, hồi hộp nhón gót chân vì sợ đám mây sẽ kéo bổng mình bay lên trời như quả bóng bay, miệng reo vang: Kẹo bông gòn, mềm như mây, thơm lừng tay!",
    ],
    art: {
      file: "assets/illustrations/s03-beat1.jpg",
      prompt: `Scene 3: ${CHARACTER_LOCK_EN}, holding ${PROP_LOCK_EN} with both hands, tiptoeing playfully on the ground as if the big fluffy pink sugar cloud on the thin wooden stick might float him up into the sky like a balloon`,
    },
  },
  {
    id: "s04-beat2",
    type: "beat-2",
    transition: "fade",
    duration: 11,
    title: "Mây Hồng Chơi Trốn Tìm",
    caption: "Mây Hồng Trốn Tìm Trong Miệng",
    lines: [
      "Sò áp má vào đám mây êm như nhung rồi há miệng ngoạm một miếng thật to... Ùm một cái, ủa, miếng mây biến đi đâu mất tiêu rồi?",
      "Hóa ra đám mây bông đang chơi trốn tìm! Vừa chạm vào đầu lưỡi ấm áp là nó hóa thành làn sương dâu tây ngọt lịm, tan biến như tuyết mùa đông!",
    ],
    art: {
      file: "assets/illustrations/s04-beat2.jpg",
      prompt: `Scene 4: Close-up storybook view of ${CHARACTER_LOCK_EN}, giggling with rosy cheeks and eyes happily squinted while taking a gentle bite directly from the soft fluffy pink cloud of ${PROP_LOCK_EN} held on its thin wooden stick, tiny magical pink sugar sparkles dissolving on his tongue`,
    },
  },
  {
    id: "s05-beat3",
    type: "beat-3",
    template: "cinematic",
    impressive: true,
    transition: "rise",
    duration: 11,
    title: "Đôi Cánh Mây Hồng Sẻ Chia",
    caption: "Tách Mây Thành Đôi Cánh Hồng",
    refrain,
    lines: [
      "Bên ghế đá, một em nhỏ cứ ngước nhìn đám mây trên tay Sò với đôi mắt long lanh ước ao.",
      "Sò mỉm cười, dùng hai bàn tay nhỏ nhẹ nhàng tách đám mây bông xốp trên que gỗ làm hai phần mềm mại như đôi cánh thiên thần hồng phấn, trao cho em phần to hơn!",
    ],
    art: {
      file: "assets/illustrations/s05-beat3.jpg",
      prompt: `Scene 5 Climax: ${CHARACTER_LOCK_EN}, smiling warmly beside a younger 3-year-old toddler in a park, gently pulling the soft fluffy pink spun-sugar cloud of ${PROP_LOCK_EN} apart with his hands into two fluffy pink cloud halves shaped like soft pink angel wings to share with the younger child`,
    },
  },
  {
    id: "s06-payoff",
    type: "refrain",
    transition: "fade",
    duration: 10,
    title: "Hai Anh Em Cưỡi Mây Hồng",
    caption: "Niềm Vui Nhân Đôi Giữa Trời",
    lines: [
      "Hai anh em vừa nhấm nháp đám mây bông vừa nhảy chân sáo, tưởng tượng mình đang cưỡi trên lưng mây hồng bay qua những vòm cây xanh mát.",
      "Mẹ xoa đầu Sò mỉm cười: Con thấy không, đám mây chia đôi chẳng hề nhỏ lại mà còn biến thành cả bầu trời tiếng cười!",
    ],
    art: {
      file: "assets/illustrations/s06-payoff.jpg",
      prompt: `Scene 6: ${CHARACTER_LOCK_EN} and the younger toddler happily skipping together under warm golden park trees, each holding a fluffy pink puff of spun-sugar cotton candy cloud, with a dreamy storybook cloud shadow beneath their feet`,
    },
  },
  {
    id: "s07-moral",
    type: "moral",
    transition: "rise",
    duration: 10,
    title: "Đố Bé Cưỡi Mây Đi Đâu?",
    caption: "Bài Học & Câu Hỏi Cho Bé",
    moral,
    parentQuestion,
    lines: [
      "Khi con biết sẻ chia, một đám mây nhỏ cũng hóa thành đôi cánh niềm vui.",
      "Tối nay bố mẹ thử đố bé nhé: Nếu con có một đám mây kẹo bông gòn biết bay, con sẽ cưỡi mây bay tới đâu đầu tiên?",
    ],
    art: {
      file: "assets/illustrations/s07-moral.jpg",
      prompt: `Scene 7 Ending: Whimsical storybook illustration of ${CHARACTER_LOCK_EN} waving goodbye while sitting atop a giant magical pastel-pink fluffy cloud floating gently over a cozy twilight town with warm glowing windows`,
    },
  },
];

// Ghi đồng bộ data/character.json, data/storyboard.json, data/script.json
fs.writeFileSync(path.join(dataDir, "character.json"), JSON.stringify(character, null, 2));

const sbPath = path.join(dataDir, "storyboard.json");
const existingSb = fs.existsSync(sbPath) ? JSON.parse(fs.readFileSync(sbPath, "utf8")) : {};
const newSb = {
  ...existingSb,
  kit: "kids-story",
  title,
  character,
  heroProp: PROP_LOCK_EN,
  meta: {
    ...(existingSb.meta || {}),
    title,
    parentHook: "Truyện Tưởng Tượng 60s · Phép Màu Của Đám Mây Sẻ Chia",
    refrain,
    moral,
    parentQuestion,
  },
  scenes,
};
fs.writeFileSync(sbPath, JSON.stringify(newSb, null, 2));

const scPath = path.join(dataDir, "script.json");
const existingSc = fs.existsSync(scPath) ? JSON.parse(fs.readFileSync(scPath, "utf8")) : {};
const newSc = {
  ...existingSc,
  kit: "kids-story",
  title,
  meta: { ...(existingSc.meta || {}), title },
  voice: existingSc.voice || { provider: "vieneu", voice: "Ngọc Linh", rate: "+0%" },
  scenes: scenes.map((s) => ({
    id: s.id,
    duration: s.duration,
    on_screen_text: s.caption,
    text: s.lines.join(" "),
    voiceover: s.lines.join(" "),
    lines: s.lines.map((t) => ({ text: t })),
  })),
};
fs.writeFileSync(scPath, JSON.stringify(newSc, null, 2));
console.log("==> Đã nâng cấp kịch bản Giàu Trí Tưởng Tượng + Khoá Kẹo Bông Gòn cho:", projectDir);
