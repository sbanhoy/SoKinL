# Task: lõi trộn tiếng — thiếu file SFX thì thay bằng SFX cùng loại, không dừng build

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=15
risk=normal
approved_by=anh Long (chốt làm Đợt 3 — chuyển cụm kit sang Engine Motion v2, 15/11/2026)
approved_at=2026-11-15T13:20+07:00
resource=light
subagents=no
write_scope=sokinl-core/pipeline/scripts/lib/render-audio-mix.mjs
write_scope=.agents/runs/s1-sfx-fallback/**
qc=node tools/studio-ci/checks/check-sfx-fallback.mjs --only=unit,mix
qc=node tools/studio-ci/checks/check-core.mjs
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. File cần sửa ngắn (112 dòng): đọc dòng 1–13 và 74–86. Nghĩ ngắn. Đúng 2 Edit.

## Bối cảnh
Lỗi thật: `data/cues.json` có cue `"sfx": "synth-pop"` nhưng project chỉ có `assets/audio/sfx/{pop,swish,chime,…}.mp3` → `renderAudioMix` throw `missing SFX …/synth-pop.mp3` → cả video hỏng. SFX chỉ là trang trí.

## Việc phải làm
1. Thêm hàm export (đặt ngay trên `export function renderAudioMix`):
```
// Chọn SFX dùng được: id có sẵn → id; bỏ tiền tố "synth-"/"sfx-" → tên gốc; rồi tới tên cùng loại. Không có → null.
export function pickSfx(id, available) {
  const have = new Set(Array.isArray(available) ? available : []);
  if (have.has(id)) return id;
  const base = String(id).replace(/^(synth|sfx)[-_]/, "");
  if (have.has(base)) return base;
  const SAME = {
    pop: ["pop", "click", "tick"], click: ["click", "tick", "pop"], tick: ["tick", "click", "pop"],
    whoosh: ["whoosh", "swish", "swoosh"], swish: ["swish", "whoosh", "swoosh"], swoosh: ["swoosh", "swish", "whoosh"],
    success: ["success", "chime", "ding", "bell"], chime: ["chime", "ding", "bell", "success"], ding: ["ding", "chime", "bell"],
  };
  for (const c of SAME[base] || []) if (have.has(c)) return c;
  return null;
}
```
2. Trong `renderAudioMix`, thay dòng `for (const e of sfxEvents) byFile.set(e.sfx, …);` bằng:
```
const sfxDir = join(root, "assets/audio/sfx");
const available = existsSync(sfxDir) ? readdirSync(sfxDir).filter((f) => f.endsWith(".mp3")).map((f) => f.slice(0, -4)) : [];
for (const e of sfxEvents) {
  const id = existsSync(join(sfxDir, `${e.sfx}.mp3`)) ? e.sfx : pickSfx(e.sfx, available);
  if (!id) { console.warn(`SFX "${e.sfx}" không có trong assets/audio/sfx — bỏ cue lúc ${e.t}s`); continue; }
  if (id !== e.sfx) console.warn(`SFX "${e.sfx}" không có — dùng "${id}" thay`);
  byFile.set(id, [...(byFile.get(id) || []), { ...e, sfx: id }]);
}
```
   và thêm `readdirSync` vào dòng import từ `"node:fs"`. Giữ nguyên dòng `if (!existsSync(file)) throw …` bên dưới (giờ không bao giờ chạm tới).

## Cấm
Chỉ ghi trong `write_scope`. Không sửa MANIFEST, make-manifest, bộ kiểm, project nào khác. Không restart, không render.

## Acceptance
- [ ] 2 lệnh `qc=` pass (check-core phải vẫn 5 khớp). RESULT.md ≤ 3 dòng.
