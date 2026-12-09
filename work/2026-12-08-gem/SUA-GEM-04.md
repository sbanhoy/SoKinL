# Soát 10 ghi chú luật/quy trình cũ hơn `AGENTS.md` (PHIEU-GEM-04)

- Nguồn kiểm: `AGENTS.md` (cập nhật 07/12/2026), `.agents/PROTOCOL.md`, và `grep -nE` trên các file `map/`.
- Quy tắc: mỗi ghi chú sau sửa đều ≤ 120 dòng; câu đủ chủ vị, tiếng Việt đúng dấu; không đọc file khoá, gu, `skills/minimal-talking-head/`.

---

## 1. `map/luat/r0-r3.md` — **CON-DUNG**

- Bảng bậc R0–R3b, mốc bật (S0 5-7/12, L1 9/12, L2 14/12, L3 tập 2) và quy tắc phiếu quyết định khớp hoàn toàn với `.agents/PROTOCOL.md` §2 và `AGENTS.md` §0.
- **Bằng chứng (`grep -nE`):**
  - `.agents/PROTOCOL.md:20` (`## 2. Bậc rủi ro và ai duyệt`) và `.agents/PROTOCOL.md:22-33` (bảng R0–R3b và các mốc bật).
  - `AGENTS.md:9-12` (`## 0. Vai trò`, bảng phân cấp tới `R3b` và `PROTOCOL.md` §2).
- **Độ dài:** 54 dòng (≤ 120).

---

## 2. `map/luat/thu-tu-uu-tien.md` — **Lệch**

- **Đoạn cũ (`map/luat/thu-tu-uu-tien.md:29`):**
  `- Chỉ huy sau 25/11: kế hoạch v3 chốt Claude Team là chỉ huy duy nhất. \`AGENTS.md\` §0 nói bên điều phối ở PC, Claude trên Mac làm tại chỗ khi PC giao ([[tang-2-claude-mac]]).`
- **Đoạn mới:**
  `- Chỉ huy sau 25/11: kế hoạch v3 chốt Claude Team là chỉ huy duy nhất (\`AGENTS.md\` §0 ghi **cầm gậy** gồm chỉ huy chat và DSH trực ca; bảng \`.agents/PROTOCOL.md\` §1 vẫn giữ chữ cũ "Claude PC điều phối; Claude Mac làm tại chỗ", xem [[tang-2-claude-mac]]).`
- **Bằng chứng (`grep -nE`):**
  - `map/luat/thu-tu-uu-tien.md:29`: câu cũ dẫn sai `AGENTS.md` §0.
  - `AGENTS.md:11`: `Anh Long (mục tiêu, R3b) → **cầm gậy** (chỉ huy chat, DSH trực ca) → **Fable** ...` (không còn chữ "bên điều phối ở PC").
  - `.agents/PROTOCOL.md:11`: dòng `Quản lý` vẫn ghi `Claude PC điều phối; Claude Mac làm tại chỗ khi PC giao`.
- **Độ dài sau sửa:** 31 dòng (≤ 120).

---

## 3. `map/luat/vung-cam.md` — **CON-DUNG**

- Các quy định về vùng RM, `skills/minimal-talking-head/` (hiệu lực tới 15/12/2026, sửa 01/12/2026), tầng đóng băng (`sokinl-ai/**`, bộ kiểm), `AGENTS.md` và gu `ds-gu-anh-long` khớp với `AGENTS.md`.
- **Bằng chứng (`grep -nE`):**
  - `AGENTS.md:61-65` (`## 9. Phối hợp`: `scope-claim`, tầng đóng băng, `sokinl-ai/**`).
  - `AGENTS.md:91` (`### 14.3 Gu ds-gu-anh-long, khoá một cửa`).
  - `AGENTS.md:101-103` (`## 16. skills/minimal-talking-head/ (lệnh anh Long 20/11/2026, sửa 01/12/2026, tới 15/12/2026)`).
- **Độ dài:** 61 dòng (≤ 120).

---

## 4. `map/luat/bi-mat.md` — **CON-DUNG**

- Quy tắc không đưa khoá/token vào task, prompt, RESULT, log, git; chỉ nêu tên file/tên biến; repo Private; push nhánh `feat/*` là R3a, `main` là R3b đều khớp với `AGENTS.md` và `.agents/PROTOCOL.md`.
- **Bằng chứng (`grep -nE`):**
  - `AGENTS.md:50`: quy định file có khoá không vào git trừ `*.example.yml`, chỉ nêu tên biến (`map/luat/bi-mat.md`).
  - `.agents/PROTOCOL.md:92` (`## 9. Bí mật và dữ liệu`).
- **Độ dài:** 58 dòng (≤ 120).

---

## 5. `map/quy-trinh/cong-quy-trinh.md` — **CON-DUNG**

- Sáu mục `13.1`–`13.6` (Superpowers, Handoff, Khoá phạm vi, Giọng, Giao file `tools/tg.sh`, Phân loại luật) khớp với `AGENTS.md` §13.
- **Bằng chứng (`grep -nE`):**
  - `AGENTS.md:79-81` (`## 13. Cổng quy trình (03/11/2026, chat có người)`).
  - `AGENTS.md:63,73` (`scope-claim`, `ctx-meter.sh --brief`).
- **Độ dài:** 50 dòng (≤ 120).

---

## 6. `map/quy-trinh/den-bao-context.md` — **CON-DUNG**

- Lệnh đo `bash tools/ctx-meter.sh --brief`, 4 mức (`OK`, `NOTICE`, `WARN`, `CRIT`), hành động khi `WARN`/`CRIT` và ngoại lệ headless khớp với `AGENTS.md` §11.
- **Bằng chứng (`grep -nE`):**
  - `AGENTS.md:71-73` (`## 11. Đèn báo context (bắt buộc)`).
- **Độ dài:** 38 dòng (≤ 120).

---

## 7. `map/quy-trinh/giao-viec-dsh.md` — **CON-DUNG**

- Mục `§0` ("Opus thẩm mỹ, DSH cơ khí", anh Long duyệt 04/12/2026), quy trình viết task, bộ kiểm viết trước, `run-task.sh` / `verify-task.sh`, `scope-claim`, định nghĩa "xong" và fail 2 vòng khớp với `AGENTS.md` và `.agents/PROTOCOL.md`.
- **Bằng chứng (`grep -nE`):**
  - `AGENTS.md:19-20` (`Opus thẩm mỹ, DSH cơ khí (anh Long duyệt 04/12/2026)` và model duy nhất của DSH).
  - `AGENTS.md:67-69` (`## 10. Giao việc DSH`) và `.agents/PROTOCOL.md:35-55` (§3–§4).
- **Độ dài:** 79 dòng (≤ 120).

---

## 8. `map/quy-trinh/chuan-harness.md` — **Lệch**

- **Chỗ lệch 1 (`map/quy-trinh/chuan-harness.md:64`):**
  - **Đoạn cũ:** `## Ba luật trung thực, và bộ kiểm giữ chúng`
  - **Đoạn mới:** `## Năm luật trung thực, và bộ kiểm giữ chúng`
- **Chỗ lệch 2 (`map/quy-trinh/chuan-harness.md:79`):**
  - **Đoạn cũ:** `Bộ kiểm \`node tools/night/checks/check-honesty-rules.mjs\` (có khoá gate-lock) giữ cả ba: xoá một luật`
  - **Đoạn mới:** `Bộ kiểm \`node tools/night/checks/check-honesty-rules.mjs\` (có khoá gate-lock) giữ năm luật trung thực (thêm nhận lỗi không tự hạ và không tự bịa luật ở \`AGENTS.md\` §5): xoá một luật`
- **Bằng chứng (`grep -nE`):**
  - `AGENTS.md:48`: `**Năm luật trung thực:** báo đúng sự thật ... · kiểm theo độ rủi ro · không tường thuật việc suôn sẻ · nhận lỗi, không tự hạ · không tự bịa luật.`
  - `map/quy-trinh/chuan-harness.md:64,79`: còn viết "Ba luật trung thực" / "giữ cả ba".
- **Độ dài sau sửa:** 119 dòng (≤ 120).

---

## 9. `map/quy-trinh/trung-thuc-va-nghiem-thu.md` — **Lệch**

- **Đoạn cũ (`map/quy-trinh/trung-thuc-va-nghiem-thu.md:9`):**
  `Ba luật ở \`AGENTS.md\` §5; đây là bản đầy đủ, kèm nguồn.`
- **Đoạn mới:**
  `Năm luật trung thực ở \`AGENTS.md\` §5 (báo đúng sự thật, kiểm theo độ rủi ro, không tường thuật việc suôn sẻ, nhận lỗi không tự hạ, không tự bịa luật); dưới đây là bản đầy đủ kèm nguồn.`
- **Bằng chứng (`grep -nE`):**
  - `AGENTS.md:48`: ghi rõ `**Năm luật trung thực:**`.
  - `map/quy-trinh/trung-thuc-va-nghiem-thu.md:9`: vẫn ghi "Ba luật ở `AGENTS.md` §5".
- **Độ dài sau sửa:** 85 dòng (≤ 120).

---

## 10. `map/quy-trinh/mo-phien-tang-2.md` — **CON-DUNG**

- Giới hạn phiên chat có người (`< 50k token/bước`, `< 100 bước`, `ctx-meter.sh --brief`), quy tắc `scope-claim` và `chat-handoff.sh` khớp với `AGENTS.md`.
- **Bằng chứng (`grep -nE`):**
  - `AGENTS.md:26` (`**Chat có người: < 50k token/bước, < 100 bước**`), `AGENTS.md:63` (`scope-claim.sh`), `AGENTS.md:73` (`ctx-meter.sh --brief`).
- **Độ dài:** 50 dòng (≤ 120).
