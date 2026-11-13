import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { KITS, skillDir } from "../../sokinl-ai/app/kits.mjs";

const sha = (p) => crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex").slice(0, 8);
for (const id of Object.keys(KITS)) {
  const d = skillDir(KITS[id]);
  const bt = path.join(d, "scripts", "build-timeline.mjs");
  const rv = path.join(d, "scripts", "render-and-verify.mjs");
  const av = path.join(d, "scripts", "align-voiceover.mjs");
  const layout = fs.existsSync(path.join(d, "template")) ? "template" : fs.existsSync(path.join(d, "engine")) ? "engine" : "flat";
  console.log(
    [id, layout, fs.existsSync(path.join(d, "runtime")) ? "runtime" : "-", fs.existsSync(bt) ? "bt=" + sha(bt) : "bt=-", fs.existsSync(rv) ? "rv=" + sha(rv) : "rv=-", fs.existsSync(av) ? "av=" + sha(av) : "av=-"].join("\t"),
  );
}
