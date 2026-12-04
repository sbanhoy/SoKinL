# Progress — chống nhàm + sổ não tự học

- Cập nhật: 2026-11-11 12:10 +0700
- Plan: `docs/superpowers/plans/2026-11-11-chong-nham-va-hoc-tu-du-lieu.md`

| Task | Trạng thái | Bằng chứng |
|---|---|---|
| 1. topic-plan.mjs | xong | 7/7 test, commit a628f14 |
| 2. buildTopic + topicHistory | xong | 35/35 test file, commit cc48732 |
| 3. rubric-score.mjs | xong | 13/13 test, commit 0f623e1 + adaptive runs |
| 4. kit-baseline.mjs | xong code+test 4/4 | đang chạy nền chấm 39 mẫu (`tmp/logs/kit-baseline.log`) |
| 5. ledger-writer.mjs | xong | 6/6 test |
| 6. pickWinner luật hoà + nội lực | xong | 21/21 test file |
| 7. nối luồng + --no-score | xong | 24/24 test file, commit 55dc2e6 |
| 8. metrics topicClusters | xong | 11/11 test, commit b01a9d2 |
| 9. nghiệm thu | 1-3 xong, 4 chờ ca 17h | 162/162 test trước adaptive, dry-write skip đúng |

## Kiểm định chấm điểm (12:05)
| Video | Điểm mới | Mốc Gemini | Lệch |
|---|---|---|---|
| english-learning | 50,6 | 65,5 | -14,9 |
| farm | 46,1 | 63,3 | -17,2 |
| tech | 61,3 | 76,0 | -14,7 |

Kết luận: thước mới thấp hơn thước Gemini ~15 điểm một cách có hệ thống. Dùng được để SO SÁNH
(bản mới vs mẫu cùng thước), không dùng để so trực tiếp với 5 điểm trong CHAM-5.

## Còn lại
- Chờ kit-baseline chấm xong 39 mẫu -> có `sokinl-ai/data/kit-baseline-rubric.json`.
- 17:00 ca 17h chạy code mới: chấm 2 bản, A/B thật, ghi bài học, ghi `internalComposition`.
- Chưa chốt với anh: có nới ngưỡng hoà theo nhiễu đo được không (nhiễu 0 - 7,5 điểm).
