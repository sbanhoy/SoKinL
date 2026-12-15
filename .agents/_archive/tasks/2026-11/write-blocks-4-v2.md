# Nhiệm vụ: viết block `kits.mjs` + entry studio cho 4 kit đã có mẫu

Bốn kit đã có research, playbook và video mẫu QC PASS: `unboxing`, `kids-story`, `food-recipe`, `book-summary`.
Việc của bạn: viết fragment để DSH ghép vào `sokinl-ai/app/kits.mjs` và `sokinl-ai/web/studio-3d-live.js`.

## Đọc trước

- `sokinl-ai/app/kits.mjs` — block `farm` và `tech` để bám đúng schema.
- `sokinl-ai/web/studio-3d-live.js` — mảng `TYPES`, xem entry `english-learning` và `farm`.
- `sokinl-ai/docs/research/KIT-<ID>.md` + `kits/kit-<id>/PLAYBOOK.md` của từng kit (unboxing nằm ở `sokinl-ai/kits/unboxing/PLAYBOOK.md`).

## Cách làm (bắt buộc, vì quota worker hay bị ngắt giữa đường)

- Làm **cuốn chiếu từng kit**: đọc playbook của kit → ghi ngay `.agents/state/kit-blocks/<id>.mjs` → tự kiểm `node -e "import('./.agents/state/kit-blocks/<id>.mjs').then(m=>console.log(m.block.id,m.studio.id))"` → mới sang kit kế tiếp.
- **Không gom 4 file viết ở cuối.** Bị ngắt lúc nào thì phần đã ghi vẫn phải dùng được.
- Không đọc lại `kits.mjs` quá 1 lần; bám schema ở mục dưới là đủ.

## Sản phẩm

Với mỗi kit trong 4 kit, ghi `.agents/state/kit-blocks/<id>.mjs`, đúng 2 export, không import gì:

```js
export const block = { id, playbook, name, aspect:"9:16", subtitle, skillName, kind, primaryIntent,
  requiredAssets, languageDefault:"vi", styleDefault, styles:[{id,name,hint}], voiceDefault, voices,
  inputs, outputLength, steps:[{id,label,cmd}], quickActions, notes };
export const studio = { id, name, cat, tags, okNoAsset, sub, art, layout, meshName,
  canDo, need, result, forWho, ideas, example };
```

Quy ước:

- `name`, `subtitle`, `studio.*` viết tiếng Việt, đúng giọng SoKinL (cụ thể, không sáo, không emoji).
- `studio.tags` 2–3 nhãn ngắn kiểu `"25s"`, `"4–8 ảnh"`, `"chỉ nhạc"`.
- `studio.ideas` đúng 3 câu ví dụ người dùng thật sẽ gõ.
- `steps` bám đúng các bước trong playbook, `cmd` là lệnh thật trong project (xem `kits/kit-<id>/scripts/` hoặc `sokinl-ai/kits/unboxing/render.mjs`).
- `kind`: `"product"` nếu bán hàng, `"topic"` nếu kể/giải thích, `"edu"` nếu dạy.
- `primaryIntent`: `"sales" | "story" | "explain" | "teach"`.

## Luật cứng

- Không sửa `kits.mjs`, không sửa `studio-3d-live.js`, không sửa file nào khác ngoài 4 file fragment.
- Không bịa bước không tồn tại: mỗi `cmd` phải chỉ tới script có thật trong project của kit đó.
- Không viết design doc, không gọi skill brainstorming. Vào việc ngay.

## Báo xong

Ghi `.agents/runs/blocks-4-kit/RESULT.md` ≤ 12 dòng: mỗi kit một dòng ghi id + số bước + tên file đã ghi.
