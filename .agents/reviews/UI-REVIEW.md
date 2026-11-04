# UI Review — Studio + Flow, 2026-10-27

## 1. Vấn đề

Chủ dự án nhận xét hai app "vẫn rất AI". Bản trước dùng nền tối `#070c10`, mint `#52d6a4` phát sáng, panel kính trắng mờ, gradient xanh/tím, bo góc 12–18px, icon cảm xúc (💾 📸 🤖 ⚡) và headline marketing rỗng. Hai app còn lệch nhau vì mỗi bên tự định nghĩa màu và cỡ chữ.

## 2. Hướng thiết kế

Chuyển sang ngôn ngữ "print studio": giấy ấm, mực đậm, đường kẻ 1px, một accent xanh rêu và hai màu trạng thái đất. Serif cho tiêu đề, sans hệ thống cho UI, mono cho số liệu và nhãn nhỏ. Bo góc 2px, bóng gần như bằng 0. Không gradient, không kính mờ, không glow, không ảnh stock.

## 3. Design tokens dùng chung

Khai báo trong `:root` ở cả `sokinl-ai/web/style.css` và `sokinl-ai-flow/web/style.css` (mỗi server chỉ phục vụ thư mục `web/` của nó, nên token được nhân bản có chủ đích). `simple.css` của Studio dùng đúng bộ token này.

| Nhóm | Giá trị |
| --- | --- |
| Nền / bề mặt | `--paper #f3efe6`, `--paper-2 #ebe4d6`, `--surface #fbf8f1` |
| Mực | `--ink #16150f`, `--ink-soft #3d382e`, `--muted #776e5e` |
| Đường kẻ | `--rule #d8cebb`, `--rule-strong #b8ab93` |
| Accent | `--accent #1f4a3d`, `--accent-2 #2f6b58` |
| Trạng thái | `--brick #a23b24`, `--amber #8f6412`, `--green #2c5b45`, `--red #9c2f2f` |
| Type | 10 / 11 / 12 / 14 / 16 / 20 / 28 / 40px; serif heading, sans UI, mono số |
| Spacing | 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 |
| Radius | 2 / 4 / 6px |
| Shadow | 1px hairline hoặc 1 bóng modal duy nhất |

Biến cũ (`--line`, `--muted`, `--mint`, `--teal`, `--forest`, `--panel`, `--bg`…) được alias sang token mới để inline style còn sót trong JS vẫn đọc được.

## 4. Trước → sau

### Studio (editor.kimminso.com)

- **Landing**: bỏ hero tối + badge "AI". Thay bằng masthead báo, tiêu đề serif nêu đúng việc ("Từ ảnh, clip và một câu mô tả đến bản dựng 1080×1920"), cột phải là 3 bước bắt đầu, dải số liệu (khung hình, số kit, bàn giao, dữ liệu). Thêm danh sách dự án gần đây dạng bảng có gate A/B/C.
- **Kit picker**: 8 kit chia 4 nhóm (thương mại, giải thích & giáo dục, hype & chân dung, ngôn ngữ). Mỗi kit là card biên tập có preview typographic 9:16, số thứ tự, nhãn thời lượng; chọn bằng radio, viền mực khi active. Không emoji, không ảnh.
- **Form bắt đầu**: dropzone nét đứt, link Drive, ô yêu cầu, độ dài/giọng, nút "Bắt đầu" đen. Giữ nguyên toàn bộ luồng upload và quickstart.
- **Trang dự án**: tiêu đề serif, gate A/B/C dạng chip mono, cột trái 4 bước (Nguyên liệu → Nội dung → Dựng phim → Xuất bản), nội dung bên phải, nhật ký sticky bên phải có placeholder khi rỗng.
- **Advanced workspace**: cùng bảng màu; project card có nhãn kit, gate, trạng thái; pipeline/gates/scene/file dùng đường kẻ thay cho card bo tròn; console log nền mực.

### Flow (flow.kimminso.com)

- **Landing mới** (`?home=1`): hero "Storyboard trước. Clip sau. Master cuối.", 4 số liệu (dự án, clip, master, credit), banner auth-gate ngay dưới hero, lưới 6 bước có mô tả, bảng dự án có 6 pip tiến độ.
- **Trang dự án**: breadcrumb + tiêu đề + badge (format, runtime, aspect, model, budget); stepper 6 bước Brief → Storyboard → Hero → Batch → QC → Master với số 01–06, trạng thái done/active/warn; bước tiếp theo có nút "Đi tới"; banner auth-gate một lần cho cả trang (bỏ bản lặp trong tab Generate); tabs giữ nguyên 6 khu vực.
- **Credit/estimate**: hàng số liệu gọn (ước tính, budget, ảnh/clip, model) dùng serif cho số, mono cho nhãn; cảnh báo budget dùng màu gạch.
- **Storyboard/still**: preview 9:16 viền 1px, prompt mono, badge "chưa có ảnh/ảnh ✓".

## 5. Ảnh chụp

Chụp bằng Playwright CLI + Chrome hệ thống, viewport 1440×900:

- `.agents/reviews/ui-after-editor-home.png` — landing Studio.
- `.agents/reviews/ui-after-editor-wizard.png` — khu chọn 8 kit (neo `#choose`).
- `.agents/reviews/ui-after-flow-home.png` — landing Flow.

Ảnh kiểm tra thêm (không bắt buộc, không lưu): trang dự án Studio, advanced workspace, trang Flow 6 bước, tab Generate, tab Storyboard, mobile 390×844 cho cả hai app.

## 6. Chức năng giữ nguyên

- Studio: `#start-form`, `#dropzone`, `#file-input`, `#file-list`, `#drive-link`, `#add-drive`, `#drive-list`, `#prompt`, `#length`, `#tone`, `#start-note`, `#start-btn`, `#kit-style`, `#kit-note`, `#steps`, `#panel`, `#log-lines`, `#work-title`, `#work-meta`, `#advanced-link`, `#new-project`, toàn bộ `data-action` của app.js.
- Flow: `#btn-login`, `#auth-pill`, `#btn-refresh`, `#btn-new`, `#btn-refresh-side`, `#project-list`, `#flow-root`, `#content`, `#log-*`, `#modal*`, `#toast`; event delegation `[data-project]`, `[data-tab]`, `[data-step-tab]`, `[data-action]`; các action save/approve/run/copy/upload giữ nguyên tên.
- Không sửa `sokinl-ai/app/**` và `sokinl-ai-flow/app/**`. Không đụng `~/.claude/skills/**`.

## 7. Kiểm thử local

- Studio `PORT=4395`: `/login` 200 (khi bật passcode), `/?token=…` 302 → `/` 200, `/advanced.html` 200, `/api/kits` trả đúng 8 kit: farm, tech, comic, option-compare, explainer, product-promo, profile-intro, english-learning.
- Flow `PORT=4396`: `/`, `/?home=1`, `/?project=boy-buffalo-1993`, các hash `#brief` `#storyboard` `#generate` đều 200; `/api/projects` 200.
- `node --check` pass cho `sokinl-ai-flow/app/server.mjs`, `sokinl-ai/web/app.js`, `sokinl-ai/web/simple.js`, `sokinl-ai-flow/web/app.js`.
- Mobile 390×844: không tràn ngang; masthead Studio xuống dòng, stepper Flow cuộn ngang.

## 8. Việc còn lại

- Ảnh ref trong dự án demo đang 404 vì file nguồn không còn trên đĩa — lỗi dữ liệu, không phải CSS; nên thêm fallback chữ nhật ký thay vì alt text vỡ.
- `EDITOR_URL` trong Flow vẫn hardcode `http://127.0.0.1:4317`; khi chạy thật trên domain cần trỏ sang editor công khai.
- Chưa chạy thử upload file và job render thật trong trình duyệt; mới kiểm tra render tĩnh + API smoke. Cần một lượt bấm tay trước khi phát hành.
- Bản preview kit dùng chữ thuần; nếu muốn ảnh mẫu thật thì phải chụp từ chính video đã render để đúng bản quyền.
