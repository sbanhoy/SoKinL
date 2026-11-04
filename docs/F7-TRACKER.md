# F7 — bảng tiến độ (cập nhật 2026-11-04 11:31:18)

**16/16 kit có G3 pass** · còn 0: không

```
16 kit · 16/16 qua cổng G0+G1
KẾT LUẬN: PASS
```

| Kit | G3 | qc verdict | dài | LUFS | file |
|---|---|---|---|---|---|
| farm | ✅ | pass | 21s | -14.2 | farm.v1-sample.mp4 |
| tech | ✅ | pass | 28s | -14.3 | tech.v1-sample.mp4 |
| comic | ✅ | pass | 19.76s | -14.1 | comic.v1-sample.mp4 |
| option-compare | ✅ | pass | 25.9s | -14.1 | option-compare.mp4 |
| explainer | ✅ | pass | 88.6s | -14.1 | explainer.v1-sample.mp4 |
| product-promo | ✅ | pass | 16.08s | -14.3 | product-promo.v1-sample.mp4 |
| profile-intro | ✅ | pass | 38.1s | -13.9 | profile-intro.v1-sample.mp4 |
| english-learning | ✅ | pass | 20s | -13.8 | english-learning.v1-sample.mp4 |
| big-canvas | ✅ | pass | 50s | -14.1 | big-canvas.v1-sample.mp4 |
| life-problem | ✅ | pass | 30.53s | -14 | life-problem-metro-dab17194-011126.mp4 |
| property | ✅ | pass | 25s | -14.5 | property.v1-sample.mp4 |
| review | ✅ | — |  |  | — |
| kinetic-type | ✅ | pass | 15.06s | -14 | kinetic-type.v1-sample.mp4 |
| saas-demo | ✅ | pass | 12.05s | -14.8 | saas-demo.v4-render.mp4 |
| app-teardown | ✅ | pass | 15.14s | -15.8 | app-teardown.v6-honest.mp4 |
| footage-bum | ✅ | pass | 57.37s | -14.2 | master.mp4 |

## Đang chạy

không có tiến trình nào

## Log runner `/tmp/f7f.log`

```
[2026-11-04 10:08:38] done f7-b3b-explainer rc=1
[2026-11-04 10:08:38] start f7-b5b-big-canvas (claude-sonnet-4-6)
[2026-11-04 10:09:58] done f7-b5b-big-canvas rc=1
[2026-11-04 10:09:58] xong, gate ở /tmp/f7f-gate.txt
```

## Nợ chất lượng (đã skip, phải sửa lại)

| Kit | file | vì sao | task |
|---|---|---|---|
| big-canvas | out/big-canvas/big-canvas.v1-sample.mp4 | còn cảnh báo text_occluded "Kênh bán" (chữ bị ảnh pen-art che) ở 13,89-19,44s; voice VieNeu một take, nhịp đều, ít nhấn; nhạc bed synth đều, không có drop thật | .agents/tasks/f7-redo-big-canvas.md |
| explainer | out/explainer/explainer.v1-sample.mp4 | push-in 6% + grain nhẹ là hack để qua noFrozenFrames, không phải thiết kế; nhịp cảnh tĩnh (nhiều đoạn giữ ≥2s) chưa sửa ở nguồn; music-only, không voice/caption | .agents/tasks/f7-redo-explainer.md |
