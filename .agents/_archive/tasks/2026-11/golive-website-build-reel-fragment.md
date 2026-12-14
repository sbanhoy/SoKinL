# Task: Fragment golive cho kit `website-build-reel`

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=25
risk=normal
approved_by=anh
resource=normal
depends_on=
subagents=no
approved_at=2026-11-06T15:55+07:00
write_scope=.agents/state/kit-blocks/website-build-reel.mjs
qc=node -e 'import("./.agents/state/kit-blocks/website-build-reel.mjs").then(m=>{const b=m.block,s=m.studio;if(!b||!s)throw new Error("thiếu export block/studio");if(b.id!=="website-build-reel"||s.id!==b.id)throw new Error("id lệch");const reqS=["name","cat","tags","sub","art","layout","meshName","canDo","need","result","forWho","ideas","example"];const miss=reqS.filter(k=>s[k]===undefined||s[k]==="");if(miss.length)throw new Error("thiếu studio."+miss.join(","));if(!Array.isArray(s.ideas)||s.ideas.length<3)throw new Error("ideas phải >=3");if(!Array.isArray(s.tags)||s.tags.length<2)throw new Error("tags phải >=2");if(!Array.isArray(b.styles)||b.styles.length!==3)throw new Error("styles phải đúng 3");if(b.playbook!=="sokinl-kit-website-build-reel")throw new Error("playbook sai");if(b.aspect!=="16:9")throw new Error("aspect phải 16:9");console.log("fragment-ok")})'
qc=grep -c 'website-build-reel' .agents/state/kit-blocks/website-build-reel.mjs | awk '$1>=2{exit 0}{exit 1}'
-->

## Mục tiêu
Viết đúng **1 file**: `.agents/state/kit-blocks/website-build-reel.mjs`, export `block` (hình dạng entry trong `sokinl-ai/app/kits.mjs`) và `studio` (hình dạng entry trong `TYPES` của `sokinl-ai/web/studio-3d-live.js`). Đây là đầu vào của `node tools/kit-gate/golive-kit.mjs website-build-reel` — sai hình dạng là golive gãy.

## Input (đọc hết, không đoán)
- `kits/kit-website-build-reel/PLAYBOOK.md` — năng lực thật của kit.
- `sokinl-ai/app/kits.mjs` dòng 611–646 — entry `website-build-reel` đã có; `block` phải **khớp** entry này (id/dir/styles/inputs/outputLength/steps/notes), không bịa thêm.
- `.agents/state/kit-blocks/woodcut-film.mjs` — **hợp đồng hình dạng**: bắt chước đúng cấu trúc, thứ tự field, cách viết comment.
- `out/website-build-reel/qc.json` — số liệu thật của bản render (20s, 1920×1080, −14 LUFS).

## Việc phải làm
1. `block`: `id, playbook:"sokinl-kit-website-build-reel", name:"Trang web tự dựng", aspect:"16:9", subtitle, skillName:"website-build-reel", kind:"product", primaryIntent:"sales", requiredAssets:[], languageDefault:"vi", styleDefault:"wire-blue", styles (đúng 3: wire-blue / night-grid / paper-build — copy y nguyên từ kits.mjs), voiceDefault:null, voices:[], inputs, outputLength:"15–25 s", steps (4 bước, copy y nguyên cmd từ kits.mjs), quickActions, notes (copy 3 note trong kits.mjs).
2. `studio`: `id, name:"Trang web tự dựng", cat:"sell", tags:["20s","1 URL site"], sub, art:"wireframe", layout:"wide", meshName:"WIREFRAME BUILD 3D", canDo, need, result, forWho, ideas (3 câu người dùng thật sẽ gõ, tiếng Việt có dấu), example`.
3. `canDo`/`need`/`result` phải nói đúng sự thật: **cần 1 URL website đang chạy**, video khổ ngang 15–25s, trang web tự lắp từng khối kèm khung xương, con trỏ có tên bấm đặt, **không có giọng đọc (music-only)**. Không hứa tính năng kit không có.
4. `ideas` là câu người dùng gõ, không phải mô tả tính năng. Ví dụ đúng giọng: "Cho website bán cà phê của tôi thành video 20 giây".
5. Comment đầu file ghi nguồn: PLAYBOOK + kits.mjs + tên bản render `out/website-build-reel/master-16x9.mp4`.

## Acceptance (đo được)
- [ ] Chỉ ghi đúng 1 file trong `write_scope`; không sửa `kits.mjs`, không sửa `studio-3d-live.js`, không sửa file khác.
- [ ] Cả 2 lệnh `qc=` pass.
- [ ] Tiếng Việt đúng dấu, không emoji, không từ đệm kiểu "toàn diện/mạnh mẽ/liền mạch".
- [ ] Không bịa số liệu (số giây, LUFS, độ phân giải phải khớp bản render thật).

## Báo cáo cần có
Tóm tắt 3 dòng; file đã ghi; kết quả 2 lệnh qc; JSON đúng schema.
