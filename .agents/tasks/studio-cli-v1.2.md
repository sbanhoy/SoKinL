# Task: studio-cli v1.2 — VieNeu là engine duy nhất + lệnh cập nhật

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=35
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-31T20:40+07:00
write_scope=studio-cli/**
qc=node --test studio-cli/tests/
qc=node studio-cli/bin/studio.mjs doctor --json > /tmp/d4.json
qc=node -e "const d=require('/tmp/d4.json');const t=d.checks.find(c=>c.id==='tts_vieneu');if(!t||t.status!=='ok')process.exit(1);if(!/\d+\.\d+\.\d+/.test(t.detail))process.exit(1)"
qc=node studio-cli/bin/studio.mjs tts status --json > /tmp/tts.json
qc=node -e "const t=require('/tmp/tts.json');if(t.engine!=='vieneu')process.exit(1);if(t.vieneu.installed!==true)process.exit(1);if(!/^\d+\.\d+\.\d+$/.test(t.vieneu.version))process.exit(1)"
qc=node studio-cli/bin/studio.mjs tts update --check --json --offline > /tmp/ttsc.json
qc=node -e "const t=require('/tmp/ttsc.json');if(t.updateAvailable!==null)process.exit(1)"
-->

## Mục tiêu

Anh chốt: **giọng đọc của studio là VieNeu, 100%, không chọn engine lung tung.** Sửa `studio-cli/` để phản ánh đúng điều đó và thêm đường cập nhật VieNeu (bản này hay ra bản mới).

Hiện trạng máy: VieNeu **3.8.3** (`~/.agentvid/vieneu-env`, Python 3.12, dist-info có, `import vieneu` OK). **Không có pip trong venv, không có `uv` trên PATH** → đường cập nhật phải tự lo phần đó.

## Input

- `studio-cli/bin/studio.mjs` (1867 dòng), `studio-cli/tests/studio.test.mjs` (14 test).
- Venv: `${AGENTVID_HOME:-$HOME/.agentvid}/vieneu-env`; python `bin/python`.
- PyPI JSON: `https://pypi.org/pypi/vieneu/json` → `info.version`.
- Ràng buộc phiên bản: `onnxruntime<1.23` (theo `scripts/setup-vieneu.py`).

## Việc phải làm

### A. Doctor — VieNeu là engine duy nhất

1. `tts_vi` đổi ý nghĩa: label **"Giọng đọc (VieNeu, bắt buộc)"**.
   - `ok` khi venv import được `vieneu`; `fail` khi không.
   - `detail`: `vieneu <version> · <đường dẫn venv ngắn>`.
   - **Bỏ** chuỗi ưu tiên edge/gtts/say khỏi `tts_vi`. Không còn nhắc chúng như lựa chọn.
2. `tts_vieneu` giữ nguyên vai trò kiểm tra venv, `detail` thêm **version** đọc từ `importlib.metadata`.
3. Không tăng tổng số check (vẫn **19**), id không đổi tên để không phá hợp đồng cũ.

### B. Lệnh mới `studio tts`

4. `studio tts status [--json]` — **không gọi mạng**:
   - `{schema:"studio.tts/1", engine:"vieneu", vieneu:{installed, version, venvPath, pythonPath, hasPip, hasUv}, modelsCached:boolean}`
   - `modelsCached`: có cache HuggingFace cho model VieNeu (`~/.cache/huggingface/hub` có thư mục chứa `vieneu` hoặc `VieNeu`) — chỉ kiểm tra sự tồn tại, không tải.
5. `studio tts update [--check] [--offline] [--json] [--smoke]`:
   - `--check`: chỉ so version cài với PyPI (`info.version`), in `{installed, latest, updateAvailable}`. Có `--offline` → **không gọi mạng**, trả `latest:null, updateAvailable:null`, exit 0.
   - Không `--check` = cập nhật thật: bảo đảm có pip trong venv (thứ tự: `venv/bin/python -m pip` → `python -m ensurepip --upgrade` → nếu vẫn không có thì báo lỗi rõ, gợi ý `brew install uv`), rồi `python -m pip install --upgrade "vieneu" "onnxruntime<1.23"`.
   - `--smoke`: sau khi cập nhật, tổng hợp 1 câu ngắn ra WAV tạm (`Xin chào, đây là kiểm tra giọng đọc của studio.`), kiểm file > 20 KB, xoá file. Timeout 180s. Lỗi smoke → exit 1, in log ngắn.
   - In kết quả: `cũ → mới`, hoặc `đã là bản mới nhất`.
   - Mọi lệnh ghi chỉ trong `$STUDIO_HOME` hoặc thư mục tạm.
6. `studio tts voices [--json]`: liệt kê giọng có sẵn bằng `vieneu.list_preset_voices()` chạy trong venv (timeout 60s). Lỗi → in gợi ý, exit 0. **Không** in token/key gì.

### C. Test

7. Thêm test thuần (không chạy venv thật, không gọi mạng): `parseVersion`, `compareVersions` (3.8.3 vs 3.10.0 phải đúng thứ tự số), `pickUpdateStrategy({hasPip, hasUv, hasEnsurepip})`, `buildTtsStatus`. Tổng ≥ 18 test.

### D. README

8. Thêm mục "Giọng đọc: VieNeu" — vì sao chỉ dùng VieNeu, 3 lệnh `tts status/update/voices`, và ghi chú `onnxruntime<1.23`.

## Acceptance (đo được)

- [ ] `doctor --json`: `tts_vieneu.status === 'ok'`, `detail` có số version; vẫn đúng 19 check.
- [ ] `tts status --json`: `engine === 'vieneu'`, `vieneu.installed === true`, version đúng dạng.
- [ ] `tts update --check --offline --json`: `updateAvailable === null`, **không gọi mạng**, exit 0.
- [ ] `node --test` pass hết, ≥ 18 test.
- [ ] Mọi `qc=` pass; không sửa file ngoài `studio-cli/**`.

## Ràng buộc

- Không tự chạy `tts update` thật trong task này (không nâng cấp máy anh khi chưa bảo). Chỉ viết lệnh + test.
- Không thêm dependency npm. Node thuần.
- Không in token/key. Không gọi mạng trừ `tts update --check` (không `--offline`) và `tts update` thật.
- Tiếng Việt có dấu trong thông điệp người dùng.
- macOS chính; Linux `skip` gọn.
- Tối đa 35 phút.

## Gợi ý kỹ thuật

- Version: `importlib.metadata.version('vieneu')` qua `execFileSync(python, ['-c', ...])`.
- ensurepip có thể mất 5–10s; bọc timeout 60s.
- `pip install` cần mạng; bắt lỗi DNS/proxy và in gợi ý thay vì stack trace.
- So sánh version: tách theo `.`, so từng số, không so chuỗi.

## Báo cáo cần có

- Tóm tắt; file đã sửa; kết quả từng `qc=`; rủi ro; việc tiếp theo.
