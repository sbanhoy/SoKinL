# GIAO VIỆC cho Claude Team: 3 việc chờ anh quyết (01/12/2026)

- người lập: DSH (chat `session-b713254d`), theo lệnh anh Long 01/12 15:15
- người nhận: Claude Team (quản lý). Anh Long đọc mục 0 trước.
- trạng thái: **chờ anh quyết**, chưa giao thi công. Team chỉ được mở việc sau khi anh chốt.
- bối cảnh: báo cáo gốc ở `map/` chưa có; số liệu dưới đây đo trực tiếp trên máy 01/12, có lệnh kiểm ở mục 5.

## 0. Ba việc anh cần quyết

| # | Việc | Mặc định em đề xuất | Rủi ro | Ai duyệt |
|---|---|---|---|---|
| 1 | `skillName` trong `sokinl-ai/app/kits.mjs` còn 15 dòng `agentvid-*` (12 kit chạy thẳng từ `~/.claude`, 3 kit có `dir` nhưng tên vẫn agentvid) | Đổi tên thư mục engine sang `sokinl-kit-*` rồi sửa `skillName` + `dir` cùng lúc, không đổi riêng `skillName` | R2 (Studio đang live) | anh |
| 2 | `sokinl-kit-saas-demo`: có playbook + engine thật, nhưng không nằm trong catalog DSH, không nằm trong router 10 kit | Nối vào router (thành kit 11) thay vì xoá | R1 | Team |
| 3 | Chuẩn hoá theo ECC: máy đang chạy ECC **1.10.0** cho Claude Code, `~/ECC` có **2.2.3** chưa bật; DSH mới nối 2 hook | Chốt định nghĩa "chuẩn ECC" thành 1 ghi chú luật, rồi mới nâng bản | R2 | anh |

## 1. Việc 1: `skillName` còn dấu vết agentvid (chặn Studio)

Đo bằng lệnh thật, phân 3 nhóm trong 41 entry:

- **Nhóm A (12 kit):** `skillName: "agentvid-*"`, **không có `dir`** → `skillDir()` ghép `~/.claude/skills/<skillName>`. Gồm: farm, tech, comic, option-compare, product-promo, profile-intro, big-canvas, property, review, saas-demo, food-recipe, book-summary.
- **Nhóm B (3 kit):** có `dir: "kits/kit-*"` nhưng `skillName` vẫn `agentvid-*` (kinetic-type, app-teardown, kids-story). `dir` thắng nên chạy được, nhưng tên còn dấu vết.
- **Nhóm C (26 kit):** `skillName` là `sokinl-kit-*` hoặc tên khác. Chỉ `life-problem` là sạch hoàn toàn (có `dir` + `skillName` sokinl).

Vì sao không sửa mỗi `skillName`: `skillDir()` là `path.join(SKILLS_DIR, kit.skillName)` khi không có `dir`. Đổi tên mà không đổi thư mục thì Studio tạo project vỡ ngay. Phải làm đúng thứ tự: tạo thư mục `sokinl-kit-<id>` trong `~/.claude/skills` (hoặc chuyển hẳn `dir: kits/...`), sửa `kits.mjs`, rồi render 1 video kiểm.

Yêu cầu "chuyển toàn bộ sang sokinl, không để dấu vết agentvid" hiện **đúng ở lớp hiển thị** (playbook `sokinl-kit-*`) và **sai ở lớp thực thi** (`skillName`). Đây là gốc của cảm giác "rối nùi".

## 2. Việc 2: `sokinl-kit-saas-demo` nửa sống

- `~/.claude/skills/sokinl-kit-saas-demo/` chỉ có 1 file `SKILL.md`, tạo 01/11.
- Engine thật `~/.claude/skills/agentvid-motion-saas-demo-9x16/` **có đủ** `scripts/`, `template/`, `references/`.
- `kits.mjs` có entry `saas-demo` (6 steps, `playbook: sokinl-kit-saas-demo`, `skillName: agentvid-motion-saas-demo-9x16`).
- Nhưng router `sokinl-video` liệt kê **10 kit, không có saas-demo**, và catalog `~/.agents/skills` cũng không có.

Nghĩa là: bấm được trên Studio, nhưng agent không biết kit này tồn tại. Hoặc nối vào router (kit 11, phải sửa mô tả router), hoặc gỡ khỏi `kits.mjs`. Em đề xuất nối, vì engine đã đủ và có 1 project từng dùng.

## 3. Việc 3: Chuẩn hoá theo ECC

Anh chốt 01/12: "dùng hay làm theo ECC gì cũng được, anh muốn chuẩn hoá theo ECC". Hiện trạng đo được:

| Nơi | Bản | Đang chạy? | Số đo |
|---|---|---|---|
| `~/.claude` (Claude Code) | **1.10.0** | Có, hook trong `settings.json`: PreToolUse 11, PostToolUse 11, Stop 6, SessionStart 2 | `~/.claude/AGENTS.md` 8.092 B |
| `~/ECC` | **2.2.3** (commit `c05b2d6`) | Chỉ dùng qua `tools/brain/ecc.sh` cho kho ký ức | 68 agent, 39 skill, 94 command, 24 hook |
| DSH (headless) | cầu `tools/dsh-ecc` | Bật trong `run-task.sh` + `night-run.sh` từ 27/11 | 2 hook: `pre:bash:dispatcher`, `pre:config-protection` |

Ba việc phải làm rõ trước khi nâng bản:

1. **Định nghĩa "chuẩn ECC"** gồm những gì: hook nào bắt buộc, skill nào lấy từ ECC, quy ước memory. Không có định nghĩa này thì mỗi máy hiểu một kiểu, đúng như hiện tại (Claude chạy 1.10, DSH chạy 2 hook, `~/ECC` 2.2.3 nằm không).
2. **Xung đột tên skill:** ECC 2.2.3 có 39 skill, trùng tên với skill công ty (`video-editing`, `remotion-video-creation`, `article-writing`…). `map/luat/vung-cam.md` §3 đã có luật "ECC không được ghi đè skill công ty"; khi nâng bản phải kiểm luật đó còn đúng.
3. **Nâng Claude Code 1.10 → 2.2.3** là việc P5 trong plan `sokinl-tu-chay`, mốc **sau 24/12**, chưa làm. Đây là đổi hook toàn máy, phải có điểm lùi.

## 4. Số liệu nền (đo 01/12, để Team không phải đo lại)

- `kits.mjs`: 41 entry. `agentvid` trong `skillName`: 15 dòng.
- Studio: 65 project. farm 14, tech 8, kids-story 7, option-compare 3, comic 2, product-promo/big-canvas/life-problem mỗi kit 1.
- Claude Team nền: 18 lượt ghi sổ, 4 ok, **14 lỗi liên tiếp**, lượt xanh cuối 27/11 22:37. Toàn bộ lỗi do hạn mức gói Team ("hit weekly limit", "hit 5-hour limit"). Hạn mức tuần reset 11:00 01/12, chưa có lượt xanh nào sau đó.
- Claude Code: 14 file session bị sửa trong ngày 01/12, session gần nhất 14:10.
- DSH: 20 run trong 24h (12 done, 6 failed, 2 blocked).

## 5. Lệnh kiểm lại (Team chạy được, chỉ đọc)

```bash
cd "/Users/luongthanhvanlong/VScode/Content Creater"
# 1. Đếm entry và dấu vết agentvid
node --input-type=module -e 'const m=await import("./sokinl-ai/app/kits.mjs");const K=m.KITS;const a=Object.entries(K).filter(([i,k])=>(k.skillName||"").startsWith("agentvid"));console.log("entry",Object.keys(K).length,"agentvid",a.length, a.map(([i])=>i).join(","))'
# 2. Một kit còn trỏ engine agentvid thật không
node --input-type=module -e 'const m=await import("./sokinl-ai/app/kits.mjs");const fs=await import("node:fs");console.log(m.skillDir(m.KITS.farm), fs.existsSync(m.skillDir(m.KITS.farm)))'
# 3. Team còn quota không
tail -3 .agents/state/team-usage.jsonl
# 4. ECC hai bản
head -6 ~/.claude/AGENTS.md; cat ~/ECC/VERSION
# 5. Hook DSH đã chặn được gì chưa (chỉ ghi khi deny hoặc lỗi)
ls -la .agents/state/dsh-ecc.jsonl 2>/dev/null || echo "chua co dong deny/loi nao"
```

## 6. Ghi chú đính chính (DSH tự sửa)

Báo cáo trước em nói "hook ECC bật 4 ngày chưa bắt được gì" là **suy diễn sai**. Đọc `tools/dsh-ecc/ecc-bridge.mjs` dòng 11: sổ `dsh-ecc.jsonl` **chỉ ghi khi deny hoặc có lỗi**, allow sạch thì im lặng. Không có file nghĩa là "chưa có lần nào bị chặn hoặc lỗi", không phải "hook chưa chạy". Muốn biết hook có sống thì phải chạy canary (một lệnh `git commit --no-verify` trong repo tạm, đã có `tools/dsh-ecc/smoke.sh`).
