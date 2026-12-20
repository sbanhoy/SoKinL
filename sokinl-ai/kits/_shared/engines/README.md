# engines: mã nguồn dùng chung cho các kit đợt 1 và đợt 2

| Thư mục | Nguồn | Giấy phép | Kit dùng |
|---|---|---|---|
| `seecode/` | https://github.com/Aryanutkarsh/SeeCode (skills/seecode, v0.6.5) | MIT | seecode-diagram |
| `machine-skill/` | https://github.com/AirsupHQ/machine-skill (scripts, kit) | MIT | machine-sim-3d |
| `teardown/` | https://github.com/elvarofficial/teardown (sims, sfx CC0) | MIT | machine-teardown-3d |
| `factory-skill/` | https://github.com/AirsupHQ/factory-skill (runtime, vendor, scripts) | MIT | factory-sim-3d |
| `anatomy/` | https://github.com/wheresryan22/anatomy (chỉ mẫu `examples/raptor-engine`) | MIT | anatomy-3d |
| `anima/` | https://github.com/Garinmckayl/anima (chỉ mẫu `examples/stimulants-dat`) | MIT | anima-science |
| `tinycharts/` | https://github.com/tunglt1810/tinycharts (thư mục `tinycharts/`, không chép docs 59 MB) | **PolyForm Noncommercial 1.0.0** | tinycharts-video |
| `bin/` | mã của xưởng | | mọi kit trên |

`bin/`:
- `kit-env.sh`: tìm gốc workspace, `kit_check` (công cụ, Chrome, `node_modules/playwright`, ổ đĩa, khoá render), `kit_qc`, `kit_shot`.
- `shot.mjs`: chụp ảnh tiêu đề.
- `film.mjs`: quay trang HTML từng khung, tất định. Đồng hồ giả Playwright, hàng đợi `requestAnimationFrame` riêng (mỗi khung một lượt, mốc giờ = giờ film), hoạt ảnh CSS đặt tay theo giờ film. Có `--schedule`, `--setup`, `--stills` để soi ảnh tĩnh.
- `vi-page.py`: thay chữ theo `vi.json` (thiếu chuỗi gốc thì báo lỗi), chèn bố cục dọc trước `</body>`, soát chữ Anh còn sót.

Giữ nguyên `LICENSE` từng repo. Sửa so với bản gốc (Pro, 19/12/2026):
- `machine-skill/scripts/lib/browser.mjs`, `factory-skill/scripts/record.mjs`: `channel: process.env.PW_CHANNEL` để dùng Chrome hệ thống.
- `teardown/sims/v8-shared/stage.js`, `film.js`: khung dọc 9:16 (lùi camera ×1.9, canvas 1080×1920, ẩn bảng UI).
- anatomy, anima, tinycharts: không sửa file gốc; bản Việt hoá và bố cục dọc nằm trong kit (`vi.json`, `layout-vi.html`, `chart.js`).

tinycharts là PolyForm Noncommercial: chỉ dùng phi thương mại. Dùng cho kênh kiếm tiền cần anh Long quyết.

`node_modules/` không vào git. Playwright cài một lần ở đây: `cd sokinl-ai/kits/_shared/engines && npm ci` (kit báo thiếu ở bước check).
Studio chạy lệnh trong `work/studio/<slug>`, nên script kit tìm gốc bằng `SOKINL_WORKSPACE` hoặc `git rev-parse`.
