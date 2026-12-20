// Sinh build/title.html từ eyebrow/title/subtitle của spec.json (chữ to cho khung dọc; SeeCode tự vẽ tiêu đề quá nhỏ khi thu về 1080 px).
import { readFileSync, writeFileSync } from 'node:fs'
const s = JSON.parse(readFileSync('spec.json', 'utf8'))
const esc = (t = '') => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
writeFileSync('build/title.html', `<!doctype html><html lang="vi"><meta charset="utf-8"><style>
@font-face{font-family:IS;src:url('../InstrumentSerifVN-Regular.ttf')}
@font-face{font-family:IS;font-style:italic;src:url('../InstrumentSerifVN-Italic.ttf')}
html,body{margin:0;background:transparent}
.w{position:absolute;left:76px;right:76px;top:300px;color:#16181b;font-family:-apple-system,'Helvetica Neue',Arial,sans-serif}
.e{font-size:26px;letter-spacing:4px;font-weight:600;color:#8b8f95;text-transform:uppercase}
.t{font-family:IS;font-size:92px;line-height:1.02;margin-top:18px;letter-spacing:-1px}
.s{font-family:IS;font-style:italic;font-size:50px;color:#6d6b66;line-height:1.1;margin-top:14px}
</style><div class="w"><div class="e">${esc(s.eyebrow)}</div><div class="t">${esc(s.title)}</div><div class="s">${esc(s.subtitle)}</div></div></html>`)
