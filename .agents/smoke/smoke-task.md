# Smoke test — xác minh cầu DSH → Gemini 4

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=10
risk=normal
approved_by=lead
approved_at=2026-10-23T13:00+07:00
write_scope=.agents/smoke/**
qc=test -f .agents/smoke/hello.txt
qc=grep -q "GEMINI-WORKER-OK" .agents/smoke/hello.txt
qc=test -f .agents/smoke/ping.json
qc=python3 -c "import json; d=json.load(open('.agents/smoke/ping.json')); assert d.get('from')=='gemini' and d.get('ok') is True"
qc=python3 -c "import json; d=json.load(open('.agents/smoke/ping.json')); print('model=' + str(d.get('model')))"
-->

## Mục tiêu

Chứng minh worker Gemini 4 chạy headless trong workspace: ghi được file, chạy được lệnh, trả JSON đúng schema. Không dùng network.

## Việc phải làm

1. Tạo `.agents/smoke/hello.txt` gồm 2 dòng:
   - dòng 1: `GEMINI-WORKER-OK`
   - dòng 2: `run_at=<timestamp>` (lấy bằng `date '+%Y-%m-%d %H:%M:%S'`)
2. Tạo `.agents/smoke/ping.json`:
   `{"from":"gemini","ok":true,"model":"<model bạn đang chạy nếu biết, không thì 'unknown'>","ts":"<ISO time>"}`
3. Chạy `ls -la .agents/smoke` và dùng output ngắn làm evidence của QC.
4. Không ghi file nào khác ngoài `.agents/smoke/**`.

## Acceptance

- [ ] 2 file tồn tại đúng nội dung
- [ ] Không sửa file khác ngoài `.agents/smoke/**`
- [ ] Trả JSON schema: `status=done`, QC pass

## Ràng buộc

- Không network, không cài gì. Xong trong < 3 phút.
