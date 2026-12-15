# Task: studio-ci chạy cổng Fable + luật "API Anthropic chỉ trong fable-gate.mjs" (plan sokinl-tu-chay mục 3 "CI")
<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=30
risk=R1
approved_by=anh
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-27T10:30+07:00
map_note=map/cong-cu/kiem-chat-luong.md
muc_tieu_cha=M2412-NIGHT10
write_scope=tools/studio-ci/ci.sh
write_scope=map/cong-cu/kiem-chat-luong.md
write_scope=.agents/runs/p36-ci-anthropic-2711/**
qc=node tools/night/checks/check-p36-ci-anthropic-2711.mjs
qc=node tools/studio-ci/checks/check-fable-gate.mjs
qc=bash -n tools/studio-ci/ci.sh
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
Plan mục 3 (anh duyệt): "CI: giữ nguyên 3 check DeepSeek. Thêm `check-fable-gate.mjs` và luật 'gọi API Anthropic chỉ được nằm trong `fable-gate.mjs`'. Nhắc tới tên model thì cho phép ở allowlist."
- `check-fable-gate.mjs` đã có nhưng **chưa nằm trong `ci.sh`**, và nó chỉ kiểm hành vi của cổng, không quét repo.
- Luật quét repo quản lý đã viết sẵn: `tools/night/checks/check-anthropic-ranh-gioi-2711.mjs` (bộ kiểm có khoá, allowlist có lý do bên trong). Quét 27/11: **0 vi phạm**.
- Việc của task: gắn hai cổng vào `tools/studio-ci/ci.sh` và ghi bản đồ. **Không** viết lại luật quét.

## Cấm (đọc trước)
- Không sửa `tools/night/checks/**`, `tools/studio-ci/checks/**` (kể cả allowlist trong luật quét). Thấy vi phạm thì dừng, báo, không tự thêm allowlist.
- `ci.sh`: chỉ **thêm** 2 cổng + 1 dòng chú thích; không xoá, không đổi tên, không đổi thứ tự cổng cũ, không đổi cờ dòng lệnh.
- Không chạy `ci.sh` đầy đủ (có cổng gọi máy chủ live và Chrome); chỉ chạy `--only fable-gate,anthropic-boundary`. Không gọi API Anthropic, không đọc file khoá, không cài gói.

## Việc phải làm
1. `tools/studio-ci/ci.sh`: ngay **trước** dòng `sh_gate route-lab` (trong khối "Đợt 1", sau `llm-gateway`), thêm:
   ```bash
   # Plan sokinl-tu-chay mục 3 (27/11/2026): cổng Fable + luật "gọi API Anthropic chỉ trong fable-gate.mjs".
   sh_gate fable-gate "cổng Fable: 4 mã việc, trần ngân sách (client giả, 0 token)" \
     "node tools/studio-ci/checks/check-fable-gate.mjs"
   sh_gate anthropic-boundary "API Anthropic chỉ trong fable-gate.mjs; tên claude-fable chỉ ở allowlist" \
     "node tools/night/checks/check-anthropic-ranh-gioi-2711.mjs"
   ```
2. `map/cong-cu/kiem-chat-luong.md`, mục "Bộ kiểm studio": thêm 1–2 dòng.
   - Cổng `fable-gate` (`check-fable-gate.mjs`) và `anthropic-boundary` (`tools/night/checks/check-anthropic-ranh-gioi-2711.mjs`).
   - Luật: API Anthropic chỉ trong `tools/llm/fable-gate.mjs`; tên `claude-fable-<số>` chỉ ở allowlist; allowlist do quản lý giữ.
   - Đổi `cap_nhat`.
3. Chạy `bash tools/studio-ci/ci.sh --only fable-gate,anthropic-boundary --json .agents/runs/p36-ci-anthropic-2711/ci.json`, dán 2 dòng PASS vào RESULT.md.

## Acceptance (đo được)
- [ ] `node tools/night/checks/check-p36-ci-anthropic-2711.mjs` → `KẾT LUẬN: PASS`
- [ ] `check-fable-gate.mjs` PASS; `bash -n tools/studio-ci/ci.sh` sạch; `python3 tools/map-lint.py map` xanh
- [ ] `git diff tools/studio-ci/ci.sh` chỉ có các dòng thêm ở bước 1 (dán vào RESULT.md)
- [ ] Không đụng file ngoài `write_scope`; RESULT.json đúng hợp đồng; RESULT.md có mục **Lệch spec**

## Điều kiện dừng
- `repo-that-sach` FAIL (có file mới gọi API Anthropic ngoài cổng) → dừng, `status=blocked`, liệt kê `VI PHẠM …` trong RESULT.md; không sửa file đó, không thêm allowlist.
- Bộ kiểm có khoá FAIL vì chính bộ kiểm sai → dừng, `status=blocked`, ghi rõ mục nào, vì sao.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); diff `ci.sh`; lệch spec; rủi ro; việc tiếp theo.
