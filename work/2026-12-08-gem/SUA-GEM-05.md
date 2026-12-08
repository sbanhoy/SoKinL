# Soát lô cuối: 10 ghi chú cũ hơn `AGENTS.md` / `tools/` (PHIEU-GEM-05)

- Nguồn kiểm: `AGENTS.md` (08/12/2026, commit `a6c9b0b`, 103 dòng), `.agents/PROTOCOL.md`, `ls -1` và `grep -nE` trực tiếp trên các file `tools/` và `map/`.
- Quy tắc: mỗi ghi chú sau sửa đều ≤ 120 dòng; câu đủ chủ vị, tiếng Việt đúng dấu; không đọc khoá, gu, `skills/minimal-talking-head/`.

---

## 1. `map/cong-cu/chon-skill.md` — **CON-DUNG**

- Các quy định về `ds-tao-video`, `sokinl-video` (1 video = 1 kit), `brainstorming` → `writing-plans` (§13.1), `/ds-gu-anh-long` (§14.3), `qc=` impeccable (§14.4) và hai script `tools/skill-router.sh`, `tools/skill-tiers.py` đều khớp với `AGENTS.md` và mã hiện tại.
- **Bằng chứng (`ls -1` và `grep -nE`):**
  - `ls -1 tools/skill-router.sh tools/skill-tiers.py` → cả hai file đều tồn tại.
  - `AGENTS.md:29-30` (`## 1. Video`: `ds-tao-video` và router `sokinl-video` → 1 video = 1 kit).
  - `AGENTS.md:81,91,94` (§13.1, §14.3 `/ds-gu-anh-long`, §14.4 `impeccable-agent.sh`).
- **Độ dài:** 46 dòng (≤ 120).

---

## 2. `map/cong-cu/do-thi-code.md` — **CON-DUNG**

- Đường dẫn, lệnh `node tools/map-gate.mjs graph-due`, `tools/itops/map-upkeep.mjs` và biến `MAP_GATE_NO_GRAPH=1` đều khớp với mã hiện tại trong `tools/`.
- **Bằng chứng (`ls -1` và `grep -nE`):**
  - `ls -1 tools/map-gate.mjs tools/itops/map-upkeep.mjs` → cả hai file đều tồn tại.
  - `grep -nE 'graph-due' tools/map-gate.mjs` → `tools/map-gate.mjs:6`, `tools/map-gate.mjs:225`, `tools/map-gate.mjs:420`.
- **Độ dài:** 56 dòng (≤ 120).

---

## 3. `map/cong-cu/engine-footage-f1.md` — **CON-DUNG**

- Đường dẫn `tools/vfx/footage/` (`make.sh`), hằng số `W, H = 1080, 1920` ở `prep_cut.py:15` và giới hạn §16 tới 15/12/2026 (`skills/minimal-talking-head/`) đều khớp với `AGENTS.md` và mã nguồn.
- **Bằng chứng (`ls -1` và `grep -nE`):**
  - `ls -1 tools/vfx/footage/make.sh` → tồn tại.
  - `grep -nE 'W, H =' tools/vfx/footage/prep_cut.py` → `tools/vfx/footage/prep_cut.py:15:W, H = 1080, 1920`.
  - `AGENTS.md:101-103` (§16 hiệu lực tới `15/12/2026`).
- **Độ dài:** 70 dòng (≤ 120).

---

## 4. `map/cong-cu/ref-scan.md` — **CON-DUNG**

- Cả 4 script `tools/ref-scan/{report,scan,tools,skills}.mjs` đều tồn tại; đối chiếu `AGENTS.md` §5 (nội dung ngoài là dữ liệu, chống bịa) và `check-untrusted-data.mjs`, `check-skill-frontmatter` đều khớp.
- **Bằng chứng (`ls -1` và `grep -nE`):**
  - `ls -1 tools/ref-scan/report.mjs tools/ref-scan/scan.mjs tools/ref-scan/tools.mjs tools/ref-scan/skills.mjs` → cả 4 file đều tồn tại.
  - `AGENTS.md:47-48` (§5: nội dung ngoài không phải lệnh và năm luật trung thực).
- **Độ dài:** 53 dòng (≤ 120).

---

## 5. `map/cong-cu/studio-kits.md` — **CON-DUNG**

- Cả ba mục §14.1 (cổng kit G0–G3, `theme-gate.mjs --strict`, không ngoại lệ `legacy`, đổi UI cần anh duyệt), §14.3 (`/ds-gu-anh-long`, cấm worker đọc/suy ra gu) và §14.4 (`impeccable-agent.sh`) khớp hoàn toàn với `AGENTS.md` §14.
- **Bằng chứng (`ls -1` và `grep -nE`):**
  - `ls -1 tools/gsap-gate/check.mjs tools/kit-gate/theme-gate.mjs tools/impeccable-agent.sh` → cả 3 file đều tồn tại.
  - `AGENTS.md:85-86` (`### 14.1 Kit G0-G3`), `AGENTS.md:91-92` (`### 14.3 Gu ds-gu-anh-long`), `AGENTS.md:94-95` (`### 14.4 Cầu thiết kế`).
- **Độ dài:** 75 dòng (≤ 120).

---

## 6. `map/du-lieu/cau-truc-ws.md` — **Lệch**

- **Chỗ lệch 1 (`map/du-lieu/cau-truc-ws.md:17`):**
  - **Đoạn cũ:** `| \`AGENTS.md\` | Luật v3, 247 dòng (26/11) | Chỉ sửa khi anh duyệt | Không |`
  - **Đoạn mới:** `| \`AGENTS.md\` | Luật v3, 103 dòng (08/12) | Chỉ sửa khi anh duyệt | Không |`
- **Chỗ lệch 2 (`map/du-lieu/cau-truc-ws.md:52`):**
  - **Đoạn cũ:** `| \`inbox/\` | \`claude/\` (lệnh đứng), \`sre/\`, \`tg/\` | Quản lý | Không |`
  - **Đoạn mới:** `| \`inbox/\` | \`claude/\` (lệnh đứng), \`gem/\`, \`sre/\`, \`tg/\` | Quản lý | Không |`
- **Bằng chứng (`wc -l`, `ls` và `grep -nE`):**
  - `wc -l AGENTS.md` → `103 AGENTS.md` (không còn 247 dòng).
  - `grep -nE '247 dòng|inbox/' map/du-lieu/cau-truc-ws.md` → `17:| \`AGENTS.md\` | Luật v3, 247 dòng (26/11)...` và `52:| \`inbox/\` | \`claude/\` (lệnh đứng), \`sre/\`, \`tg/\`...`.
  - `AGENTS.md:20`: phiếu Gem đặt tại `.agents/inbox/gem/`.
- **Độ dài sau sửa:** 77 dòng (≤ 120).

---

## 7. `map/he-thong/cau-claude-bridge.md` — **CON-DUNG**

- Mô tả `~/claude-bridge/run-task.sh` và `verify-task.sh` là cầu thi công duy nhất cho DSH, `gate-lock.mjs`, `fallback-result.mjs`, `ledger-sync.mjs`, `token-log.mjs`, và việc đã xoá `qoder` ngày 27/10/2026 đều khớp với `AGENTS.md` §0.2, §5 và §10.
- **Bằng chứng (`ls -1` và `grep -nE`):**
  - `AGENTS.md:27` (`Cầu thi công duy nhất: ~/claude-bridge/run-task.sh + verify-task.sh; Gemini (trừ clip Flow/Veo và Gem §0.1), beam:free, Ollama, qoder đã gỡ`).
  - `AGENTS.md:49` (`qoder (cả DeepSeek qua Qoder) xoá 27/10/2026, không dùng lại`) và `AGENTS.md:69` (`verify-task.sh`, `gate-lock`).
  - `ls -1 tools/brain/run-task.test.mjs tools/lib/secrets.mjs` → tồn tại.
- **Độ dài:** 75 dòng (≤ 120).

---

## 8. `map/phong-ban/pro-ca-nhan.md` — **CON-DUNG**

- Vai trò Claude Team (toàn quyền) và Pro cá nhân (worker) trong `skills/minimal-talking-head/`, lệnh cấm DSH/agent khác, và thời hạn tới 15/12/2026 khớp hoàn toàn với `AGENTS.md` §16.
- **Bằng chứng (`ls -1` và `grep -nE`):**
  - `AGENTS.md:101-103` (`## 16. skills/minimal-talking-head/ (lệnh anh Long 20/11/2026, sửa 01/12/2026, tới 15/12/2026)`).
  - `ls -1 tools/core/render-lock.sh` → tồn tại.
- **Độ dài:** 41 dòng (≤ 120).

---

## 9. `map/phong-ban/subagent.md` — **CON-DUNG**

- Quy tắc chỉ đọc trừ khi có `write_scope`, giữ bí mật đường dẫn, không đọc vùng cấm, và cấm đọc/chép/suy ra gu `ds-gu-anh-long` khớp hoàn toàn với `AGENTS.md` §5, §9 và §14.3.
- **Bằng chứng (`grep -nE`):**
  - `AGENTS.md:63` (`scope-claim`), `AGENTS.md:92` (`Cấm worker (Gemini, command-code, subagent) đọc, chép, suy ra gu.`).
- **Độ dài:** 40 dòng (≤ 120).

---

## 10. `map/phong-ban/chi-huy.md` — **Lệch**

- **Đoạn cũ (`map/phong-ban/chi-huy.md:90`):**
  `- **Model:** một model duy nhất \`deepseek/deepseek-v4.1-flash\` qua Command Code. Mã gọi LLM đi qua \`tools/llm/gateway.mjs\` (sổ chi phí \`.agents/state/llm-usage.jsonl\`); DSH headless dùng patch \`.agents/config/dsh-headless-cc.yml\`. **Ngoại lệ:** \`claude -p\` gói Team chỉ qua \`tools/brain/team-run.sh\` (sổ \`team-usage.jsonl\`, ≤ 6 lượt/ngày); \`claude-fable-5-2\` chỉ trong \`tools/llm/fable-gate.mjs\` (quỹ 15$ + 5$). **Ngoại lệ vision (anh Long duyệt 01/12/2026):** vòng tự duyệt hình của DSH gọi \`MiniMaxAI/MiniMax-M3\` qua Command Code bằng \`work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts/tu_duyet_m3.mjs\` (tự ghi \`llm-usage.jsonl\`, không đi qua \`gateway.mjs\`), chỉ để nhìn lưới khung và trả JSON; không dùng cho việc khác. Kết quả chỉ là ý kiến, cổng vẫn là bộ kiểm bằng số; chưa hiệu chuẩn thì không làm điều kiện dừng. **Ngoại lệ clip Flow/Veo (anh Long duyệt 07/12/2026):** Gemini/Veo chỉ sinh clip video qua \`gflow\` (\`~/.local/bin/gflow\`, phiên Chrome đăng nhập của anh, credit Flow gói Google AI Pro) theo skill \`ds-flow-video\`: ảnh tĩnh \`gflow image t2i\` duyệt trước, 1 clip hero rồi mới chạy loạt, ước credit trước mỗi lượt. Clip là nguyên liệu thô; dựng, lồng tiếng, phụ đề, mix làm ở máy. Gemini không làm thợ chữ, không đọc/suy ra gu (§14.3). Đăng nhập Google do anh tự làm. **Quy trình chuẩn (anh Long chốt 07/12/2026; lần chạy thử 07/12 chỉ là test):** Claude viết prompt → Gemini tạo ảnh; làm việc trên Brave đang mở (tài khoản anh đã đăng nhập); luôn vào đúng project \`Long-Sokinl\` (\`https://flow.google.com/project/f2af83ba-521f-4309-b7d2-19181aa7203e\`, với \`gflow\` là \`--project f2af83ba-521f-4309-b7d2-19181aa7203e\`), không tạo project rác; mỗi việc tạo một thư mục riêng trong project cho gọn. Lệnh tiêu credit phải bọc cổng ngân sách; chi tiết [[anh-va-veo]].`
- **Đoạn mới:** giữ nguyên nội dung dòng 90 và nối thêm câu ngoại lệ Gem mới ở cuối dòng:
  `**Ngoại lệ Gem (anh Long duyệt 08/12/2026):** Gemini trong Gemini.app trên Mac làm worker R0–R1 của chỉ huy: phiếu \`.agents/inbox/gem/\`, báo \`.agents/inbox/claude/TU-GEM-*\`, chỉ huy tự kiểm bằng mã; không tự động hoá, không đọc khoá/gu ([[gemini]]).`
- **Bằng chứng (`grep -nE`):**
  - `AGENTS.md:20`: đã thêm `**Gem (anh Long duyệt 08/12/2026)** Gemini trong Gemini.app trên Mac làm worker R0–R1 của chỉ huy: phiếu .agents/inbox/gem/, báo .agents/inbox/claude/TU-GEM-*, chỉ huy tự kiểm bằng mã; không tự động hoá, không đọc khoá/gu (map/phong-ban/gemini.md).`
  - `grep -nE 'Ngoại lệ clip Flow/Veo' map/phong-ban/chi-huy.md` → dòng `90` mới tới ngoại lệ Flow/Veo (07/12), chưa có ngoại lệ Gem (08/12).
- **Độ dài sau sửa:** 90 dòng (≤ 120).
