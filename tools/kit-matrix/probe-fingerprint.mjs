import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { KITS, skillDir } from "../../sokinl-ai/app/kits.mjs";

const fp = {};
for (const id of Object.keys(KITS)) {
  const d = skillDir(KITS[id]);
  const sd = path.join(d, "scripts");
  const sig = [];
  if (fs.existsSync(sd)) {
    const walk = (x) => {
      for (const e of fs.readdirSync(x, { withFileTypes: true })) {
        const p = path.join(x, e.name);
        if (e.isDirectory()) {
          if (e.name !== "__pycache__") walk(p);
        } else if (/\.(mjs|js|py)$/.test(e.name)) {
          sig.push(e.name + ":" + crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex").slice(0, 8));
        }
      }
    };
    walk(sd);
  }
  sig.sort();
  const key = crypto.createHash("sha256").update(sig.join("|")).digest("hex").slice(0, 10);
  (fp[key] = fp[key] || []).push(id + (fs.existsSync(path.join(d, "runtime")) ? "*" : "") + (fs.existsSync(path.join(d, "template")) ? "T" : ""));
}
for (const [k, v] of Object.entries(fp).sort((a, b) => b[1].length - a[1].length)) console.log(v.length, k, v.join(" "));
