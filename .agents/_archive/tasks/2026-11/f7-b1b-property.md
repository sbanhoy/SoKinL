# Task: F7-B1b — video mẫu kit `property` (G3)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=60
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
approved_at=2026-11-03T17:26+07:00
write_scope=out/property/**
write_scope=kits/kit-samples-1103/property/**
qc=node tools/kit-gate/qc-kit.mjs out/property/property.v1-sample.mp4 --kit property
-->

## Mục tiêu

Kit `property` (Vị trí BĐS) nợ G3. Làm **video mẫu 20–30s, 720×1280 @30fps, music-only**, đúng playbook property (bản đồ dark neon, tuyến vẽ dần, khoảng cách/phút thật), rồi `qc.json` pass.

## Input

- Playbook: `~/.claude/skills/sokinl-kit-property/SKILL.md`
- Engine: `tools/map-video/build.mjs` + template `~/.claude/skills/agentvid-property-9x16/template/`
- Dữ liệu thật có sẵn (fallback bắt buộc nếu mạng lỗi): `out/map-video/metro-2a/project.json` (corridor + ga + km/phút đã đo bằng OSRM ngày 01/11)
- Đọc trước: `tools/map-video/README.md` (schema project JSON)

## Nội dung mẫu (không bịa số)

Chủ đề: **"Vị trí quanh ga metro — hạ tầng thật dọc tuyến"**. Được dùng lại dữ liệu corridor/ga/km của `metro-2a` (đã có nguồn OSRM) hoặc tra OSRM live; **cấm** tự bịa km/phút.
Ảnh hook: nếu dùng ảnh AI thì phải giữ dòng `disclosure` trong project JSON.

## Việc phải làm

1. `kits/kit-samples-1103/property/project.json` — copy khung từ `out/map-video/metro-2a/project.json` rồi sửa nội dung cho đúng "vị trí BĐS" (title, hook, endTitle, credit OSM).
2. Nhạc nền CC0 có sẵn; mix −14 LUFS.
3. Render: `node tools/map-video/build.mjs --config kits/kit-samples-1103/property/project.json --out out/property --audio <nhạc>`.
4. Đổi tên bản giao thành `out/property/property.v1-sample.mp4`.
5. `node tools/kit-gate/qc-kit.mjs out/property/property.v1-sample.mp4 --kit property` → PASS.
   (Nếu qc-kit báo freeze vì cảnh hook đứng ≥ 2s: rút hook còn ≤ 1,9s rồi render lại, **không** sửa qc-kit.)

## Acceptance (đo được)

- [ ] File giao 720×1280, 30/1 fps, 20–30s, **có track audio**.
- [ ] `qc-kit` exit 0, `verdict: "pass"`, 9/9.
- [ ] `project.json` có `credit` OpenStreetMap; mọi km/phút khớp dữ liệu OSRM (ghi nguồn + ngày trong `RESULT.md`).
- [ ] Không ghi ngoài `write_scope`; không sửa `tools/map-video/**`.

## Dừng khi

- Không lấy được OSRM và cũng không dùng được dữ liệu `metro-2a` → dừng, ghi lý do.
- 2 vòng vẫn fail qc → dừng, ghi số đo.

## Báo cáo cần có

`RESULT.md`: file giao, `ffprobe` 1 dòng, `qc-kit` kết quả, nguồn km/phút (OSRM hoặc metro-2a + ngày đo).
