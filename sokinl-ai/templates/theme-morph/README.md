# Template v0 — studio "show, don't tell" + theme morph

Mở thẳng: `open index.html` (hoặc `?theme=edu|farm|compare|promo&s=home|empty|media`).

- `s=home` — màn đầu: 4 khung 9:16 là hình, chữ chỉ là nhãn; một ô "hoặc nói một câu".
- `s=empty` — người chưa chuẩn bị: 3 lối thoát (ý mẫu / một câu / bản mẫu).
- `s=media` — bước nguyên liệu: 3 ô lớn, ô nào cũng "bỏ qua" được.

## Nguyên tắc đang cài trong template
1. **Thấy trước, đọc sau** — mỗi lựa chọn là một khung hình động (hiện là minh hoạ CSS; thay bằng video mẫu 6 giây khi render).
2. **Chữ tối thiểu** — mỗi màn 1 câu hỏi + nhãn 3–6 từ; không thuật ngữ (kit/gate/stamp đã bỏ khỏi luồng thường).
3. **Một việc, một nút** — mỗi màn 1 nút chính; ô nhập nào cũng có "bỏ qua".
4. **Riêng tư hiện hình** — pill "Chỉ trên máy này" ở header, chữ nhỏ "ảnh không rời khỏi máy" ở chân màn.
5. **Theme biến đổi theo loại video** — 4 da (edu · farm · compare · promo) đổi màu, font, bo góc, texture; bấm chấm màu ở header để xem.

## Render ảnh
```bash
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CH" --headless=new --disable-gpu --force-device-scale-factor=2 --window-size=1440,900 \
  --screenshot=shots/x.png "file://$PWD/index.html?theme=farm&s=home"
```

## Còn giả
- Khung 9:16 là minh hoạ CSS, chưa phải video thật → cần 8 clip mẫu 5–8s (render 1 lần, tái dùng).
- `giọng Ngọc Huyền` trong màn nguyên liệu là chip tĩnh.
- Chưa có bước Dựng / Xuất bản; chưa có trạng thái "đang viết kịch bản".
