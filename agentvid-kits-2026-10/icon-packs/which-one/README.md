# Icon pack "Which One" — 9 ứng dụng học tập (dùng cho kit option-compare)

Icon **nét trắng, nền trong suốt, 512×512**, tải từ Iconify bộ `simple-icons` (license **CC0-1.0**).
Dùng cho skill **Which One** khi so sánh ứng dụng học tập: mỗi lựa chọn gắn 1 icon → học viên phân biệt
bằng mắt dù tắt âm thanh.

| File | Ứng dụng |
|---|---|
| `simple-icons-duolingo` | Duolingo |
| `simple-icons-khanacademy` | Khan Academy |
| `simple-icons-quizlet` | Quizlet |
| `simple-icons-coursera` | Coursera |
| `simple-icons-udemy` | Udemy |
| `simple-icons-youtube` | YouTube |
| `simple-icons-notion` | Notion |
| `simple-icons-canva` | Canva |
| `simple-icons-googleclassroom` | Google Classroom |

Mỗi icon có 2 định dạng: `.svg` (nhúng thẳng vào Remotion/HyperFrames, alpha chuẩn) và `.png` (cho ffmpeg overlay).
License + tác giả + link: xem `LICENSE-MANIFEST.txt` (bắt buộc credit khi xuất bản).

## Đổi màu / thêm icon

```bash
# tải lại theo màu khác (ví dụ accent brand #ffc21a)
bash tools/agentvid-icons.sh get simple-icons:duolingo simple-icons:quizlet \
    --out agentvid-kits-2026-10/icon-packs/which-one-accent --color '#ffc21a' --png

# thêm ứng dụng khác: tìm tên trước rồi tải
bash tools/agentvid-icons.sh search "learning app" --limit 12
```

## Cách dùng trong video

- **Bố cục**: 2–3 lựa chọn/hàng, icon 220–280px + nhãn chữ ngay dưới, khoảng cách đều.
- **Tương phản**: icon trắng trên nền tối (`#080d10` / `#264a40`); nếu nền sáng thì tải lại màu `#264a40`.
- **Màu nhấn**: chỉ dùng 1 màu accent (`#ffc21a`) cho lựa chọn được khuyên — không tô mỗi icon một màu.
- **Pháp lý**: file vẽ là CC0 nhưng **logo vẫn là nhãn hiệu của chủ sở hữu** → chỉ dùng để so sánh/nhận diện,
  không chỉnh sửa logo, không ngụ ý được tài trợ.
