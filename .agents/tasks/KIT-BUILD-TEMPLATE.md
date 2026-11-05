# Nhiệm vụ B: dựng video mẫu + QC cho kit `{{ID}}` — {{NAME}}

Research và playbook đã có sẵn ở `sokinl-ai/docs/research/KIT-{{IDU}}.md` và `kits/kit-{{ID}}/PLAYBOOK.md`. Đọc 2 file đó trước, bám đúng "khuôn nội dung" và "luật tách" trong research.

## Đọc để bắt chước khung

- `kits/kit-samples-1103/tech/` — project hyperframes render được, đúng khung thư mục, có `scripts/render-and-verify.mjs`.
- `kits/kit-samples-1103/farm/` — nếu kit cần ảnh thật + TTS.

## Sản phẩm phải nộp

1. `kits/kit-{{ID}}/` — project render được: copy khung gần nhất từ `kits/kit-samples-1103/`, thay `data/`, `scenes/`, `theme` theo research. Không sửa project gốc trong `kits/kit-samples-1103/`.
2. `out/{{ID}}/{{ID}}.v1-mau.mp4` — master 9:16 1080×1920 30fps, có tiếng Việt (thoại và/hoặc chữ), dài theo research.
3. `out/{{ID}}/poster.jpg` (1080×1920), `out/{{ID}}/captions.srt` nếu có thoại.
4. `out/{{ID}}/qc.json` — `node tools/kit-gate/qc-kit.mjs out/{{ID}}/{{ID}}.v1-mau.mp4 --kit {{ID}} --out out/{{ID}}/qc.json` phải **PASS**. Cảnh tĩnh > 2 giây sẽ tạch `noFrozenFrames`, nên mọi cảnh phải có zoom/parallax/drift liên tục.
5. `out/{{ID}}/hieu-chuan.md` — 5 vòng hiệu chuẩn: (1) nhịp và độ dài, (2) chữ không tràn/không bị che, (3) loudness −14 LUFS, nhạc −12…−18 dB dưới giọng, (4) màu + typography đúng brand, (5) lặp với input khác. Mỗi vòng: số đo trước, đã sửa gì, số đo sau.
6. `.agents/state/kit-blocks/{{ID}}.mjs` — đúng 2 export, không import gì:

```js
export const block = {
  id: "{{ID}}", playbook: "sokinl-kit-{{ID}}", name: "…", aspect: "9:16",
  subtitle: "…", skillName: "…", kind: "…", primaryIntent: "…",
  requiredAssets: [], languageDefault: "vi", styleDefault: "…",
  styles: [{ id: "…", name: "…", hint: "…" }],
  voiceDefault: "…", voices: ["…"],
  inputs: ["…"], outputLength: "…",
  steps: [{ id: "…", label: "…", cmd: "node scripts/…" }],
  quickActions: ["…"], notes: ["…"],
};
export const studio = {
  id: "{{ID}}", name: "{{NAME}}", cat: "edu", tags: ["…"], okNoAsset: true,
  sub: "…", art: "…", layout: "board", meshName: "…",
  canDo: "…", need: "…", result: "…", forWho: "…",
  ideas: ["…","…","…"], example: "…",
};
```

7. `sokinl-ai/web/thumbs/{{ID}}.jpg` — 720×1280, cắt từ frame đẹp nhất.
8. `.agents/runs/kit-{{ID}}/BUILD-RESULT.md` — ≤ 30 dòng: file đã nộp, ffprobe, 5 vòng, lỗi còn lại.


## Môi trường máy này (bắt buộc, nếu không render sẽ chết)

- Trước mọi lệnh `npx`/render: `export npm_config_cache=/tmp/npmcache2`. Cache npm gốc có file root-owned, sandbox chặn ghi `$HOME` nên `npx` báo `EPERM`.
- Máy 16 GB RAM: render thêm `--low-memory` nếu script hỗ trợ; không mở 2 render song song.


## Không quy trình hoá

Đây là thi công theo spec đã duyệt (`.agents/state/GOAL-15-11.md`). KHÔNG gọi skill brainstorming/writing-plans, KHÔNG viết design doc, KHÔNG hỏi lại. Vào việc ngay, ghi file sớm.

## Luật cứng

- Không sửa `sokinl-ai/app/kits.mjs`, `sokinl-ai/web/studio-3d-live.js`, `tools/**`, kit khác, `out/` kit khác, `kits/kit-samples-1103/**`.
- Ảnh/nhạc/font phải rõ license, ghi credit trong BUILD-RESULT. Không bịa số liệu.
- QC fail thì sửa và render lại, tối đa 3 lần. Vẫn fail thì ghi số đo lỗi vào BUILD-RESULT, đừng báo xong giả.
- Máy 16 GB RAM: render dùng `--low-memory` nếu script hỗ trợ; không mở nhiều cửa sổ Chrome song song.

## Kiểm cuối trước khi báo xong

```bash
node tools/kit-gate/qc-kit.mjs out/{{ID}}/{{ID}}.v1-mau.mp4 --kit {{ID}} --out out/{{ID}}/qc.json   # PASS
test -f out/{{ID}}/hieu-chuan.md && test -f .agents/state/kit-blocks/{{ID}}.mjs && test -f sokinl-ai/web/thumbs/{{ID}}.jpg && echo ok
```
