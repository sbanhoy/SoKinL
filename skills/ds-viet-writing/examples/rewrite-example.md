# Ví dụ sửa — từ cliché sang hình

## Bản gốc

> Ký ức ùa về trong tôi.
> Nắng vàng ươm trải khắp cánh đồng bát ngát.
> Tôi rất buồn và nhớ tuổi thơ vô cùng.
> Những ký ức đẹp ùa về, lòng tôi bâng khuâng khó tả.
> Tôi cảm thấy cô đơn đến lạ, nước mắt lăn dài.

## Máy chấm

```bash
python scripts/viet_style_check.py --mode poetry --file examples/bad-poem.txt
```

- 7 cụm mòn/cliché.
- Mật độ từ cảm xúc trừu tượng: 4.26/100 từ.
- 0 hình ảnh cụ thể; toàn kể cảm xúc.

## Bản sửa (lục bát)

> Mưa ngang mái rạ chiều nay
> Mẹ phơi nếp trước hiên gầy nắng phai
> Con trâu đứng dưới gốc đa
> Nghe mùi rơm cháy bay qua ngõ nhà

## 3 thay đổi

1. **Đổi tứ**: từ “tôi nhớ tuổi thơ” → “một chiều mưa, mẹ phơi nếp, con trâu dưới gốc đa”.
2. **Đổi cảm xúc thành hình**: bỏ “buồn”, “nhớ”, “cô đơn”; thay bằng mưa, nếp, nắng phai, mùi rơm.
3. **Cắt 60% chữ**: 5 câu tản mạn → 4 dòng, mỗi dòng một hình.

## Tự kiểm

- Có hình cụ thể: mưa, mái rạ, nếp, nắng, gốc đa, mùi rơm.
- Có nhịp 6/8.
- Không dùng từ cảm xúc trực tiếp.
- Còn 1 chỗ có thể sửa: “ngõ nhà” hơi êm; thử “ngõ xa” hoặc “cuối nhà”.

## Bài tập tiếp

Viết 2 câu lục bát về **một đồ vật** trong nhà, không dùng từ “nhớ”, “buồn”, “tuổi thơ”. Đọc to, rồi chạy lại máy chấm.
