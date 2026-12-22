# Task: chạy nghiệm thu script render mới (seek2mp4 + rơi về HyperFrames) trên bản sao 3 kit

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
approved_at=2026-12-22T06:15+07:00
resource=render
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: chi huy tu cap nhat map sau khi nghiem thu
muc_tieu_cha=M-NEN
write_scope=tmp/seek2mp4-thu/nghiem-thu/**
qc=node tmp/seek2mp4-thu/nghiem-thu/kiem.mjs
qc=node --test tools/seek2mp4/va.test.mjs tools/seek2mp4/engine.test.mjs tools/seek2mp4/ap-dung.test.mjs
-->

## Mục tiêu
Chạy đúng một script có sẵn, báo số thật. Việc cơ khí: **không sửa kit, script, engine; không cài, không xoá gì**; không đụng `kits/`, `sokinl-ai/`, `tools/`.

## Việc phải làm (ở gốc repo, chạy trực tiếp, không chạy nền)
1. `bash tools/core/render-lock.sh status` phải trống; có khoá sống thì chờ (kiểm 30 giây/lần, tối đa 10 phút).
2. `SEEK2MP4_CHROMIUM_ARGS="--no-sandbox" bash tmp/seek2mp4-thu/nghiem-thu/chay.sh` (sandbox DSH cần cờ này; script tự chờ khi có render khác).
3. `node tmp/seek2mp4-thu/nghiem-thu/kiem.mjs`.
4. Lỗi: chép 30 dòng cuối của log `<kit>.hf.log` hoặc `<kit>.md.log` vào RESULT, chạy lại 1 lần rồi dừng. Không sửa để ép xanh.

## Acceptance
- [ ] Mọi `qc=` xanh.
- [ ] RESULT.md ≤ 20 dòng: nguyên văn `KET-QUA.txt`, dòng ra của `kiem.mjs`, lỗi nếu có.

## Lệch spec
- Ghi `không` nếu không lệch.
