# EVOLVE — DSH tự tiến hoá harness của chính mình

**Lập:** 2026-10-29 · **Nguồn cảm hứng:** Harness² (google-research/harness2, arXiv 2610.14224) · **Chủ:** DSH `lead`

> Harness = mọi thứ quanh model: luật, template, prompt, tool, script QC, cách chia việc.
> EVOLVE sửa **chính tôi**, không sửa model weights. Khác `.agents/RND.md` (RND = adopt công nghệ ngoài).

## 0. Nguyên tắc (bất biến)

1. **Chỉ tiến hoá harness**, không đổi model/runtime.
2. **Fitness đo bằng script**, không bằng cảm giác. Paper gốc không có verifier nên chọn theo *contrast hành vi*; nhà mình **có** verifier (`tools/verify-tasks.sh`, `srt-qc.py`, `qc-voiceover.py`) → chọn theo **điểm thật**. Đây là chỗ mình mạnh hơn bản gốc.
3. **1 vòng = 1 đột biến.** Sửa 2 thứ cùng lúc = không biết cái nào có tác dụng.
4. **Kế thừa bắt buộc:** ADOPT phải ghi `EVOLVE/LEDGER.md` + 1–2 dòng vào `agentvid-kits-2026-10/learnings.md`. Không ghi = coi như chưa xảy ra.
5. **Sai thì revert trong 1 vòng**, không "để xem sao".
6. **Ngân sách 1 vòng:** ≤ 6 lần gọi worker HOẶC ≤ 45 phút HOẶC ≤ 3 task thật. Vượt → dừng, báo anh. (Tuân `AGENTS.md` §0.2.)

## 1. Bề mặt được đột biến (mutant surface)

| Được sửa | Không được sửa |
|---|---|
| `.agents/task-template.md` (meta mặc định, `qc=`) | `~/.claude/skills/**` (tầng đóng băng) |
| `.agents/prompts/**`, `.agents/roles/**` | `sokinl-brand/**`, `sokinl-ai/**` khi có claim |
| `tools/*.sh`, `tools/*.py` (QC/verify) | `AGENTS.md` **§0.2** (luật cứng tiền) |
| `AGENTS.md` mục 2–8 (tiêu chuẩn đầu ra) | `COORDINATION.md` |
| chính file `.agents/EVOLVE.md` | task/run của worker đang chạy |

Sửa `AGENTS.md` = cần anh duyệt (nó là hợp đồng với anh, không phải đồ của tôi).

## 2. Vòng 4 nhịp

```bash
# 1. PROPOSE — 1 giả thuyết, 1 thay đổi, dự đoán metric sẽ đổi bao nhiêu
bash tools/evolve.sh new <slug>            # tạo .agents/evolve/<ngày>-<slug>/proposal.md

# 2. PROBE — chạy A (baseline) và B (mutant) trên CÙNG bộ ≥3 task, ghi số
bash tools/evolve.sh record <cycle> A qc 1        # mỗi probe 1 dòng: qc 0|1
bash tools/evolve.sh record <cycle> B qc 1
bash tools/evolve.sh record <cycle> A first_try 1
bash tools/evolve.sh record <cycle> A tokens 18200
bash tools/evolve.sh record <cycle> A minutes 21

# 3. SELECT — luật chọn cứng, không thương lượng
bash tools/evolve.sh verdict <cycle>       # ADOPT | REJECT | NEED-MORE

# 4. INHERIT — adopt thì sửa artifact + ghi sổ; reject thì ghi sổ rồi bỏ
bash tools/evolve.sh ledger <cycle> "mô tả mutant 1 dòng"
```

**Luật SELECT:** `ADOPT` chỉ khi B **thắng strictly ở `qc` hoặc `first_try`**, **không tệ hơn** ở cả hai, và guard `tokens ≤ 1.15×A`, `minutes ≤ 1.25×A`, với `n ≥ 3` probe/arm. Còn lại = `REJECT` (kể cả khi "cảm thấy tốt hơn").

## 3. Fitness (định nghĩa đo được)

| Metric | Lấy từ đâu | Vai |
|---|---|---|
| `qc` | `bash tools/verify-tasks.sh <task>` → PASS=1 / FAIL=0 | **primary** |
| `first_try` | task xong không phải chạy lại (không rework) = 1 | **primary** |
| `tokens` | cột cuối `.agents/state/token-usage.csv` của run | guard (không được phình) |
| `minutes` | wall clock của run (log mtime) | guard |

Không có metric thứ 5 kiểu "đẹp hơn", "tự tin hơn". Nếu không đo được bằng script thì **không phải fitness**.

## 4. Khi nào bắt buộc chạy vòng

- Task fail **2 lần liên tiếp** → bắt buộc PROPOSE trước khi giao lần 3.
- Cuối vòng RND tuần (`.agents/RND.md` bước 5) → tối đa **1 cycle/tuần**.
- Brief phải sửa tay **>2 lần** cho cùng một loại task.

## 5. Chống drift (bản thân việc "tự tiến hoá" rất dễ tự lừa)

- `LEDGER.md` **append-only**, mỗi dòng: `ngày | cycle | mutant 1 dòng | A→B | ADOPT/REJECT | revert?`
- **2 REJECT liên tiếp → dừng, báo anh.** Không tự đổi tiếp.
- Không bao giờ kết luận từ **1 task duy nhất**; nếu buộc phải làm, ghi `n=1 low-confidence` và coi là REJECT.
- Không nới luật §0.2 để "cho vòng lặp chạy nhanh hơn".
- Nếu cycle nào cần > ngân sách §0.6 → dừng giữa vòng, ghi ledger `ABORT`, không để treo.

## 6. Ví dụ mutant hợp lệ (minh hoạ cơ chế — khi chạy PHẢI thay bằng triệu chứng THẬT quan sát được)

| Triệu chứng | Mutant đề xuất | Metric kỳ vọng |
|---|---|---|
| Worker render xong nhưng thiếu `out/poster.jpg` | thêm `qc=` bắt buộc 3 file vào `task-template.md` | `qc` ↑ |
| Brief mơ hồ → worker hỏi lại / làm sai hướng | thêm 3 dòng giả định mặc định vào prompt | `first_try` ↑ |
| QC script pass nhưng video sai tỉ lệ | thêm `ffprobe` check 1080×1920 vào `verify-tasks.sh` | `qc` giữ, lỗi lọt ↓ |

## 7. Liên hệ

- Paper: [arXiv 2610.14224](https://arxiv.org/abs/2610.14224) · [repo](https://github.com/google-research/harness2) (chỉ đọc, **không cài** — repo cần Linux + Vertex AI, đốt tiền).
- Cái học từ paper: **Propose–Probe–Compose** (đột biến → thử → ghép) + **tầng kế thừa** (library bài học). Cái mình thêm: **fitness thật** thay cho contrast không ground-truth.
