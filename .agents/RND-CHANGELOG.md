# Nhật Ký Hoạt Động R&D — SoKinL AI Studio (RND-CHANGELOG)

Tài liệu ghi nhận toàn bộ lịch sử các vòng nghiên cứu, thử nghiệm và áp dụng công nghệ mới vào hệ sinh thái sản xuất video SoKinL AI.
Quy ước: **Các vòng mới nhất luôn được ghi ở trên đầu.**

---

## [2026-10-29] Vòng R&D #02 (meta): Cơ chế tự tiến hoá harness của DSH — EVOLVE

- **Người thực hiện**: DSH `lead`. **Phê duyệt**: anh Long ("em tự quyết định").
- **Nguồn**: [`google-research/harness2`](https://github.com/google-research/harness2) — Harness²: Recursive Agent Harnessing for an Open World ([arXiv 2610.14224](https://arxiv.org/abs/2610.14224)). **Chỉ đọc, không cài**: repo cần Linux + Vertex AI (đốt tiền API, trái `AGENTS.md` §0.2).
- **Học được**: vòng *Propose–Probe–Compose* + tầng kế thừa (per-domain library bài học). Hạn chế bản gốc: chọn theo *contrast hành vi không ground-truth* → dễ tự lừa; nhà mình thay bằng **fitness đo bằng script**.
- **Ban hành**:
  - [`.agents/EVOLVE.md`](.agents/EVOLVE.md) — luật vòng 4 nhịp, bề mặt được sửa, ngân sách, 5 luật chống drift, khi nào bắt buộc chạy.
  - [`tools/evolve.sh`](tools/evolve.sh) — `new | record | verdict | ledger | status`; verdict tự tính ADOPT/REJECT/NEED-MORE theo luật cứng (strict thắng ở `qc`/`first_try`, guard token ≤1.15×, thời gian ≤1.25×, n≥3 probe/arm).
  - [`.agents/evolve/LEDGER.md`](.agents/evolve/LEDGER.md) — sổ append-only.
  - `AGENTS.md` §12 — điểm vào + luật cấm.
- **Verify**: `bash -n` sạch; test 3 đường trên `EVOLVE_ROOT=/tmp` — ADOPT, REJECT (hoà + token phình 30000>20700), NEED-MORE (n=1/0) đều ra đúng; NEED-MORE không ghi `verdict.txt`.
- **Chưa làm**: chưa chạy cycle thật nào — cần ≥3 task thật + triệu chứng thật; không tạo dữ liệu giả để minh hoạ.
- **Khác biệt với R&D thường**: RND (#01, #03…) adopt công nghệ ngoài vào sản phẩm; EVOLVE sửa **chính luật/template/script của DSH**.

---

## [2026-10-27] Vòng R&D #01: Khảo sát & Đánh giá 13 Repository AI 3D & Video Bằng Code

- **Người thực hiện**: DSH (Head of R&D) + Gemini 4 Worker (Headless R&D Engineer).
- **Phê duyệt**: Lead / Anh Long (vòng đánh giá & catalog hóa).
- **Nguồn đầu vào (Input)**:
  - Tài liệu: `/Users/luongthanhvanlong/Downloads/Tổng hợp Repository AI 3D & Video.md`
  - Đã sao lưu vĩnh viễn tại: [`.agents/catalog/source/REPOS-3D-VIDEO-source.md`](file:///Users/luongthanhvanlong/Documents/VScode/Content%20Creater/.agents/catalog/source/REPOS-3D-VIDEO-source.md).

### Kết Quả Đạt Được (Outputs & Benchmarks)

1. **Xác minh thực tế 13 repository**:
   - 10/11 repo có đường dẫn đầy đủ tồn tại thật và trả về HTTP 200 OK từ GitHub API.
   - 1 repo bị 404: `mcncarl/jianying-headless` (repo gốc đã bị xóa hoặc ẩn; đưa vào diện `blocked`).
   - 2 repo thiếu thông tin owner trong tài liệu gốc: `OpenShorts` (link 404, không có repo e-commerce chuẩn tên) và `Seecut` (link 404, candidate `YeJe-cpu/SeeCut` có license NOASSERTION; cả hai đưa vào diện `blocked`).
2. **Lưu trữ & clone nông (`writings/rd-repos/`)**:
   - Clone thành công 7 repo nhẹ (<200MB) với tổng dung lượng ~500MB:
     - `Motion2MixamoRig` (`f05a718`, 70MB)
     - `anatomy` (`1482e84`, 40MB)
     - `dsh-blender-plugin` (`f9f115f`, 7.3MB)
     - `img2threejs` (`954cd58`, 7.1MB)
     - `lemo-opuscar` (`413a6bd`, 185MB)
     - `printfilm` (`62f8d95`, 82MB)
     - `video-shotcraft` (`43bd349`, 119MB)
   - Bỏ qua 3 repo nặng (>200MB): `dioramas` (~306MB), `mg-styles-15` (~567MB), `OpenCreator` (~389MB) kèm lý do kỹ thuật rõ ràng.
3. **Phân loại Verdict hệ thống**:
   - **`adopt-now` (3 repo)**: `video-shotcraft` (13.8k⭐, Apache-2.0), `anatomy` (21.1k⭐, MIT), `lemo-opuscar` (8.2k⭐, MIT).
   - **`pilot` (4 repo)**: `img2threejs`, `dsh-blender-plugin`, `mg-styles-15`, `printfilm`.
   - **`watch` (3 repo)**: `Motion2MixamoRig`, `dioramas`, `OpenCreator`.
   - **`blocked` (3 repo)**: `jianying-headless`, `OpenShorts`, `Seecut`.
4. **Bộ tài liệu catalog & kiến trúc đã ban hành**:
   - [`.agents/catalog/REPOS-3D-VIDEO.md`](file:///Users/luongthanhvanlong/Documents/VScode/Content%20Creater/.agents/catalog/REPOS-3D-VIDEO.md): Bảng 13 repo đầy đủ thông số stars, license, verify date và verdict.
   - [`.agents/catalog/THIRD-PARTY-SKILLS.md`](file:///Users/luongthanhvanlong/Documents/VScode/Content%20Creater/.agents/catalog/THIRD-PARTY-SKILLS.md): Hướng dẫn symlink và quản lý 6 Agent Skills phát hiện được.
   - [`.agents/catalog/APPLY-TO-SYSTEM.md`](file:///Users/luongthanhvanlong/Documents/VScode/Content%20Creater/.agents/catalog/APPLY-TO-SYSTEM.md): Bản đồ phân bổ công nghệ vào các kit video Remotion hiện có.
   - [`.agents/RND.md`](file:///Users/luongthanhvanlong/Documents/VScode/Content%20Creater/.agents/RND.md): Mô hình vận hành phòng R&D thay thế khi không có nhân sự R&D chuyên trách.
5. **Khởi tạo 3 Task Spec sẵn sàng giao cho Qoder Worker**:
   - [`.agents/tasks/rnd-video-shotcraft-port.md`](file:///Users/luongthanhvanlong/Documents/VScode/Content%20Creater/.agents/tasks/rnd-video-shotcraft-port.md)
   - [`.agents/tasks/rnd-anatomy-blueprint.md`](file:///Users/luongthanhvanlong/Documents/VScode/Content%20Creater/.agents/tasks/rnd-anatomy-blueprint.md)
   - [`.agents/tasks/rnd-lemo-opuscar-styles.md`](file:///Users/luongthanhvanlong/Documents/VScode/Content%20Creater/.agents/tasks/rnd-lemo-opuscar-styles.md)

## 2026-10-27 13:55 — XOÁ QODER + luật cứng chống đốt tiền DSH
- Anh Long: "qoder DeepSeek-Flash hết credit rồi, xoá nó luôn đi"; video đang render "không được kill mà ép cho hoàn thành"; "không được đốt tiền trong DSH".
- Xoá: `.agents/bin/qoder-task` → stub exit 78; archive `.agents/QODER.md` + wrapper cũ ở `.agents/backup/qoder-disabled-2026-10-27/`.
- Rule mới: `AGENTS.md §0.2` (8 luật cứng), `AGENTS.md §5`, `§10/§10.2`, `.agents/PROTOCOL.md §8`, `.agents/WORKERS-ALLOCATION.md` (chỉ Gemini + Gemma free).
- Video: render detached resume 13:52 (`/tmp/finish-video-1027.log`) → verify → concat → mux → QC, 0 token DSH.

## 2026-10-27 16:20 — Gemini (Antigravity free) thành provider trong DSH
- Anh Long hỏi: "mod cái gemini của anh biến thành 1 provider lấy API nạp vào DSH được không" → **được, đã làm + verify end-to-end**.
- Kiến trúc: DSH route `gemini-free` (llm-pi-ai, `api: openai-completions`, `/v1` local) → `antigravity-oauth-proxy@1.2.1` (npm/Go) → `daily-cloudcode-pa.googleapis.com/v1internal:*` bằng OAuth của `agy` (keychain slot), project `aicode-consumers`.
- Đã tạo: `.agents/bin/gemini-provider` (setup/run/start/stop/restart/status/test/install/show/logs), `.agents/GEMINI-PROVIDER.md`, `~/.config/antigravity-oauth-proxy/oauth_creds.json` (600), LaunchAgent `sh.dsh.gemini-provider`, route trong `~/.dsh/profiles/{desktop,web}/cordis.patch.yml` (backup trước khi sửa).
- Cấm kỵ đã gặp: LaunchAgent/TCC không đọc được file trong `~/Documents` → runner + log chuyển sang `~/Library/Application Support|Logs/dsh-gemini-provider/`.
- Verify: `.agents/bin/gemini-provider test` → PONG (4s); `dsh --profile headless --patch /tmp/validate-route.yml "Reply PONG"` → PONG; tool calling + SSE streaming đã test qua proxy. Model free: gemini-3.8-flash-high/medium/low, gemini-3-flash, gemini-2.5-pro (1M context, 65k output).

## 2026-10-27 16:22 — Chốt mặc định DSH = gemini-3.8-flash-high (free)
- Anh Long: "Chốt, chuyển sang gemini-3.8-flash-high làm mặc định cho anh".
- `~/.dsh/profiles/desktop/cordis.patch.yml` → `agent-default-model` = `gemini-free` / `gemini-3.8-flash-high`, bỏ `reasoningEffort: max` (model khai báo `reasoningEfforts: false`, nếu giữ sẽ lỗi `UNSUPPORTED_REASONING_EFFORT`).
- Backup trước khi sửa: `cordis.patch.yml.bak-before-default-gemini-20261027-162259`.
- Verify: ruby YAML OK + headless DSH với đúng 2 entry thật từ file (`agent-default-model` + `llm-pi-ai`) → `PONG`, exit 0.
- Web instance (`dsh web` :3080, dsh.kimminso.com) vẫn giữ DeepSeek (launch patch riêng); muốn đổi thì sửa `.agents/config/dsh-web-default-model.yml` rồi restart instance đó.
