# Task: Cổng bắt SURFACE-STUCK — nền khối không theo Style tối

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=75
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-08T09:30+07:00
write_scope=tools/kit-style-contrast.mjs
write_scope=tools/kit-style-contrast.test.mjs
write_scope=sokinl-ai/docs/KIT-SURFACE-STUCK.json
qc=node --test tools/kit-style-contrast.test.mjs
qc=node -e "const r=require('./sokinl-ai/docs/KIT-SURFACE-STUCK.json'); if(!Array.isArray(r.kits)||r.kits.length<40) process.exit(1)"
-->

## Mục tiêu

`kit-style-contrast.mjs` phải bắt được nhóm lỗi mới **SURFACE-STUCK**: sau khi áp Style tối
(`midnight-launch`), còn phần tử khối (card/panel/tile) có computed `background-color` gần trắng tuyệt đối
trong khi `--paper` đã tối. Đây là lỗi audit v12 mục c: card trắng nằm giữa nền tối, chữ sáng trên nền
trắng.

## Input

- `tools/kit-style-contrast.mjs` (1259 dòng, đã chạy được: `--only`, `--both-styles`, `--lint`, `--report`)
- `tools/kit-style-contrast.test.mjs` (48 test: 47 pass, 1 skip `KSC_SLOW`)
- Bridge áp Style: `sokinl-ai/app/tools/framejam-bridge.mjs` (`applyFramejamStyleToProject`)
- Style tối mặc định: `DEFAULT_STYLES.dark = "midnight-launch"` (dòng 63)

## Việc phải làm

1. Đọc kỹ luồng đo hiện có: cách lấy entry (selector + text + fg + bg), cách so lần gốc và lần Style,
   cách đánh nhãn VANISHED / NO-TEXT / UNMEASURED hiện có. **Không** phá các nhãn cũ.
2. Thêm phép đo SURFACE-STUCK: phần tử được xét là khối có kích thước đáng kể (ví dụ diện tích
   ≥ 2000px²) và có `background-color` computed. Ngưỡng trắng: cả 3 kênh ≥ 235. Chỉ báo lỗi khi
   `--paper` sau Style đã tối (độ sáng L < 60 theo công thức bạn chọn, ghi rõ trong code).
3. Nhãn mới `SURFACE-STUCK`, tính vào exit code như STYLE-BROKEN. Cùng nhóm mới `--allow-surface-stuck`
   để tắt khi nghi báo động giả, giống `--allow-vanish`.
4. Xuất `sokinl-ai/docs/KIT-SURFACE-STUCK.json` dạng
   `{ generatedAt, styleId, totals:{kits, stuck, elements}, kits:[{kit, stuck, elements:[{selector, bg, area, text?}]}] }`.
   Chạy đủ 52 kit, thời gian ~15–20 phút, chạy nền.
5. Thêm test cho phép đo: ít nhất 3 test — (a) ca có card trắng trong Style tối bị bắt, (b) ca
   `var(--surface)` không bị báo, (c) `--allow-surface-stuck` tắt được nhóm.
6. Chạy lại `node tools/kit-style-contrast.mjs --report` sau khi quét để chắc nhãn cũ không đổi
   (94 PASS / 0 broken / 10 NO-TEXT phải giữ nguyên, trừ khi có ca mới thật).

## Acceptance (đo được)

- [ ] `node --test tools/kit-style-contrast.test.mjs` pass toàn bộ (48 test cũ + test mới), 0 fail
- [ ] `sokinl-ai/docs/KIT-SURFACE-STUCK.json` tồn tại, `kits.length` = 52, có `totals.stuck`
- [ ] Không sửa file ngoài `write_scope`
- [ ] Báo cáo ≤ 12 dòng: tổng số kit bị STUCK, top 15 kit nhiều ca nhất (kèm số ca), test pass bao nhiêu,
      rủi ro báo động giả nếu có

## Ràng buộc

- Chỉ ghi 3 đường dẫn trong `write_scope`. Không `git add`, không commit.
- Cấm nới ngưỡng hoặc thêm ngoại lệ để "cho qua". Cấm đổi hành vi VANISHED/NO-TEXT đang có.
- Không cài dependency mới. Dùng đúng môi trường puppeteer/hyperframes sẵn có của tool.
- Test phải chạy được offline, không cần HTTP.
