// Dựng bản copy có LOOK = styles/gift.css (để đo đúng bug gạch chân khi look gift không phải look mặc định).
// Dùng: node tmp/caption-fix/gift-look.mjs <tag> <kitId> [<kitId> ...]
// Sau đó: node tools/kit-style-contrast.mjs --only tmp/caption-fix/gift/<kit>__<tag> --both-styles
import fs from "node:fs";
import path from "node:path";

const WORKSPACE = "/Users/luongthanhvanlong/VScode/Content Creater";
const OUT = path.join(WORKSPACE, "tmp", "caption-fix", "gift");
const SKIP = new Set(["node_modules", "snapshots", "renders", "out", "review", "history", ".git", ".cache"]);
const [tag, ...kits] = process.argv.slice(2);

for (const kit of kits) {
  const src = path.join(WORKSPACE, "kits", kit);
  const dst = path.join(OUT, `${kit}__${tag}`);
  fs.rmSync(dst, { recursive: true, force: true });
  fs.mkdirSync(dst, { recursive: true });
  fs.cpSync(src, dst, {
    recursive: true,
    filter: (s) => {
      const rel = path.relative(src, s);
      if (!rel) return true;
      return !rel.split(path.sep).some((seg) => SKIP.has(seg));
    },
  });
  const htmlPath = path.join(dst, "index.html");
  let html = fs.readFileSync(htmlPath, "utf8");
  const before = html;
  html = html.replace(/styles\/[a-z0-9-]+\.css/g, "styles/gift.css");
  if (html === before) console.log(`CẢNH BÁO ${kit}: index.html không có link styles/*.css → không ép được look gift`);
  fs.writeFileSync(htmlPath, html);
  console.log(`${kit} -> ${path.relative(WORKSPACE, dst)} (look ép: gift)`);
}
