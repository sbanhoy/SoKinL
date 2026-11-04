import { loadFont } from "@remotion/fonts";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

const handle = delayRender("Loading brand fonts");

const load = (family: string, file: string, weight: string, style = "normal") =>
  loadFont({
    family,
    url: staticFile(`fonts/${file}`),
    weight,
    style,
  });

Promise.all([
  load("BeVietnamPro", "BeVietnamPro-Regular.ttf", "400"),
  load("BeVietnamPro", "BeVietnamPro-SemiBold.ttf", "600"),
  load("BeVietnamPro", "BeVietnamPro-Bold.ttf", "700"),
  load("BeVietnamPro", "BeVietnamPro-ExtraBold.ttf", "800"),
  load("BeVietnamPro", "BeVietnamPro-Black.ttf", "900"),
  load("Playfair", "PlayfairDisplay.ttf", "400 900"),
  load("PlayfairItalic", "PlayfairDisplay-Italic.ttf", "400 900", "italic"),
])
  .then(() => continueRender(handle))
  .catch((err) => cancelRender(err));
