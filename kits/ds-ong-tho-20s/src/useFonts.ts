import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";

const fonts = [
  { family: "BeVietnamPro", file: "BeVietnamPro-Regular.ttf", weight: "400" },
  { family: "BeVietnamPro", file: "BeVietnamPro-SemiBold.ttf", weight: "600" },
  { family: "BeVietnamPro", file: "BeVietnamPro-Bold.ttf", weight: "700" },
  { family: "BeVietnamPro", file: "BeVietnamPro-ExtraBold.ttf", weight: "800" },
  { family: "BeVietnamPro", file: "BeVietnamPro-Black.ttf", weight: "900" },
  { family: "Playfair", file: "PlayfairDisplay.ttf", weight: "400 900" },
  { family: "PlayfairItalic", file: "PlayfairDisplay-Italic.ttf", weight: "400 900", style: "italic" },
];

export const useFonts = () => {
  const [handle] = useState(() => delayRender("Loading brand fonts"));

  useEffect(() => {
    let done = false;
    const load = async () => {
      try {
        await Promise.all(
          fonts.map(async (f) => {
            const face = new FontFace(f.family, `url("${staticFile(`fonts/${f.file}`)}")`, {
              weight: f.weight,
              style: f.style ?? "normal",
              display: "block",
            });
            const loaded = await face.load();
            (document.fonts as unknown as { add: (f: FontFace) => void }).add(loaded);
          })
        );
        console.log("Brand fonts loaded");
      } catch (err) {
        console.error("Font load failed", err);
      } finally {
        if (!done) {
          done = true;
          continueRender(handle);
        }
      }
    };
    load();
    return () => {
      if (!done) {
        done = true;
        continueRender(handle);
      }
    };
  }, [handle]);
};
