# Các Mẫu Task R&D Chuẩn (R&D Task Templates) — Gemini Worker

Tài liệu cung cấp các mẫu task đặc thù cho chu trình R&D của SoKinL AI Studio. Tất cả các task R&D do DSH giao hoặc do Gemini tự sinh cho các vòng sau đều phải tuân thủ nghiêm ngặt định dạng meta, write_scope, acceptance đo được và lệnh kiểm thử tự động `qc=`.

---

## Mẫu 1: Xác Minh Repository (Verify Repository)

Dùng khi cần khảo sát, kiểm chứng tính khả thi của một repo mới từ GitHub trước khi đưa vào hệ thống.

```markdown
# Task: Verify Repo <Tên-Repo> — Khảo sát bản quyền, kiến trúc và độ khả thi

<!-- meta
mode=accept-edits
effort=high
timeout_min=30
risk=normal
approved_by=lead
resource=normal
subagents=no
approved_at=2026-10-27T10:00+07:00
write_scope=studio-groups/<group>/<repo>/**
write_scope=.agents/catalog/GROUPS.md
qc=test -d studio-groups/<group>/<repo>
qc=git -C studio-groups/<group>/<repo> rev-parse --short HEAD
qc=grep -qi "<repo>" .agents/catalog/GROUPS.md
-->

## Mục tiêu
Khảo sát thực tế repository <owner/repo>, xác minh commit hash, số stars, giấy phép (license), cây thư mục, file thực thi chính (entry points) và đánh giá độ tương thích với Remotion/SoKinL AI.

## Input
- Link repository: https://github.com/<owner>/<repo>
- Nhóm phân loại: studio-groups/<group>/

## Việc phải làm
1. Clone shallow `--depth 1` vào thư mục chỉ định `studio-groups/<group>/<repo>`.
2. Kiểm tra commit hash bằng `git rev-parse --short HEAD` và ghi nhận kích thước qua `du -sh`.
3. Kiểm tra file `LICENSE` hoặc `package.json` để xác định chính xác loại giấy phép.
4. Xác định entry point chính (script/cli/component) và các thư viện phụ thuộc (Node, Python, Blender).
5. Cập nhật dòng đánh giá vào `studio-groups/<group>/MANIFEST.md` và `.agents/catalog/GROUPS.md`.

## Acceptance (đo được)
- [ ] Thư mục `studio-groups/<group>/<repo>` tồn tại đầy đủ mã nguồn git.
- [ ] Lấy được commit hash thật, không bịa đặt số liệu.
- [ ] Giấy phép được xác định rõ ràng (MIT / Apache-2.0 / BSD / GPL / Cấm).
- [ ] Tất cả các lệnh `qc=` đều PASS.

## Báo cáo cần có
- Trả về JSON theo đúng `.agents/result.schema.json` gồm commit hash, kích thước, license và đánh giá verdict (`adopt-now`, `pilot`, `watch`, `blocked`).
```

---

## Mẫu 2: Thí Điểm Tính Năng (Pilot Feature)

Dùng khi muốn dựng một bản thử nghiệm nhỏ (micro-pilot) độc lập để kiểm chứng kết quả trực quan.

```markdown
# Task: Pilot Tính Năng <Tên-Tính-Năng> — Bản thử nghiệm 5–10s trong sandbox

<!-- meta
mode=accept-edits
effort=high
timeout_min=45
risk=normal
approved_by=lead
resource=normal
subagents=no
approved_at=2026-10-27T10:00+07:00
write_scope=video-lib/<sandbox-folder>/**
write_scope=studio-groups/<group>/<repo>/pilot/**
qc=test -f video-lib/<sandbox-folder>/out/proof.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 video-lib/<sandbox-folder>/out/proof.mp4 | grep -q '^1080,1920$'
-->

## Mục tiêu
Dựng một mẫu thử nghiệm (proof-of-concept) thời lượng 5–10 giây chuẩn 9:16 (1080×1920) 30fps sử dụng kỹ thuật từ repo <repo> mà không ảnh hưởng tới các kit video chính.

## Input
- Nguồn tham khảo: `studio-groups/<group>/<repo>/`
- Thư mục sandbox: `video-lib/<sandbox-folder>/`

## Việc phải làm
1. Thiết lập cấu trúc sandbox tối giản: component Remotion hoặc script render độc lập.
2. Tạo 1 cảnh mẫu thể hiện đúng kỹ thuật trọng tâm (ví dụ: chuyển động camera, hạt particle, hoặc render turntable).
3. Render video minh chứng ra `video-lib/<sandbox-folder>/out/proof.mp4`.
4. Chạy `ffprobe` kiểm tra độ phân giải, tỉ lệ khung hình và thời lượng.

## Acceptance (đo được)
- [ ] File video `out/proof.mp4` tồn tại, phát được, đúng thông số 1080×1920, 30fps.
- [ ] Thời lượng đạt từ 5.0s đến 10.0s.
- [ ] Không chỉnh sửa file ngoài `write_scope`.
- [ ] Tất cả các lệnh `qc=` đều PASS.

## Báo cáo cần có
- JSON báo cáo thông số video: resolution, duration, bitrate, file size và đánh giá tính ứng dụng vào studio.
```

---

## Mẫu 3: Chuyển Thể Thành Phần (Port Component)

Dùng khi bóc tách code từ repo bên ngoài thành component chuẩn React/Remotion của SoKinL AI.

```markdown
# Task: Port Component <Tên-Component> vào video-lib

<!-- meta
mode=accept-edits
effort=high
timeout_min=45
risk=normal
approved_by=lead
resource=normal
subagents=no
approved_at=2026-10-27T10:00+07:00
write_scope=video-lib/<module>/**
qc=test -f video-lib/<module>/<ComponentName>.tsx
qc=test -f video-lib/<module>/index.ts
qc=test -f video-lib/<module>/README.md
qc=grep -q "useCurrentFrame" video-lib/<module>/<ComponentName>.tsx
-->

## Mục tiêu
Porting logic chuyển động/hiển thị từ <repo> thành component Remotion tái sử dụng được tại `video-lib/<module>/`.

## Input
- Code gốc tại: `studio-groups/<group>/<repo>/...`
- Chuẩn giao diện: TypeScript + TailwindCSS / Inline styles, phụ thuộc `@remotion/core`.

## Việc phải làm
1. Chuyển đổi mã nguồn gốc sang TypeScript và React component.
2. Đảm bảo mọi diễn hoạt thời gian đều được nội suy từ `useCurrentFrame()` của Remotion (tuyệt đối cấm `useFrame` hoặc CSS keyframe trôi nổi).
3. Đóng gói component, export types rõ ràng tại `index.ts`.
4. Viết file `README.md` hướng dẫn cách props, timing và ví dụ tích hợp vào kit video.

## Acceptance (đo được)
- [ ] Mã nguồn TypeScript hợp lệ, biên dịch không lỗi cú pháp.
- [ ] Component hỗ trợ chuẩn video dọc 9:16 và props tùy biến màu sắc, text.
- [ ] Đủ 3 file: `<ComponentName>.tsx`, `index.ts`, `README.md`.
- [ ] Tất cả các lệnh `qc=` đều PASS.
```

---

## Mẫu 4: Đo Lường & Đánh Giá Kỹ Thuật (Eval & Benchmark)

Dùng khi cần đo đạc định lượng hiệu năng, thời gian render, tài nguyên phần cứng của một pipeline.

```markdown
# Task: Benchmark Hiệu Năng Render <Pipeline/Module>

<!-- meta
mode=accept-edits
effort=high
timeout_min=30
risk=normal
approved_by=lead
resource=render
subagents=no
approved_at=2026-10-27T10:00+07:00
write_scope=studio-groups/<group>/eval/**
write_scope=.agents/reports/eval-*.md
qc=test -f .agents/reports/eval-<pipeline>.md
qc=grep -qi "render_time_sec" .agents/reports/eval-<pipeline>.md
qc=grep -qi "fps" .agents/reports/eval-<pipeline>.md
-->

## Mục tiêu
Đo lường thời gian dựng hình, FPS render thực tế trên phần cứng Mac mini, mức tiêu thụ CPU/RAM và dung lượng file xuất xưởng.

## Input
- Pipeline cần đo: `studio-groups/<group>/...`
- Giữ lock render: `agentvid-kits-2026-10/.claims/render`

## Việc phải làm
1. Tạo lock render để đảm bảo độc quyền tài nguyên phần cứng.
2. Thực hiện render mẫu 300 frame (10 giây @ 30fps).
3. Đo đạc chính xác thời gian thực thi (wall-clock time tính bằng giây), tính toán tốc độ khung hình kết xuất (render FPS).
4. Phân tích mức tiêu thụ bộ nhớ RAM đỉnh điểm.
5. Giải phóng lock render và tổng hợp kết quả vào `.agents/reports/eval-<pipeline>.md`.

## Acceptance (đo được)
- [ ] File báo cáo `.agents/reports/eval-<pipeline>.md` chứa đầy đủ bảng số đo định lượng thật.
- [ ] Độc quyền render được tôn trọng và giải phóng đúng quy trình.
- [ ] Tất cả các lệnh `qc=` đều PASS.
```
