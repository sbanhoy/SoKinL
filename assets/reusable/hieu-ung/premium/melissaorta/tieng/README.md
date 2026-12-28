# Tiếng của 89 bộ Melissa

**Anh Long duyệt cả bảng 28/12/2026.** Mỗi bộ chữ đi kèm tiếng của chính nó (bộ đôi hiệu ứng + tiếng). Đổi tiếng của bộ nào thì hỏi anh trước. Sáu bộ cố ý im: 26, 49, 56, 57, 85, 86.

| Tệp | Việc |
|---|---|
| `BANG-TIENG.tsv` | bộ nào, tiếng nào, kêu lúc nào, vì sao. Nguồn duy nhất, mục «Tiếng» trong `../kieu/*.md` chép từ đây |
| `tieng.json` | 15 tiếng A–O: tên Việt, tên tiếng Anh, mức to, bản thu gốc CC0 |
| `A-…wav` tới `O-…wav` | 15 tiếng đã xử lý, đúng bản anh nghe thử |
| `gan.py` | ghép tiếng vào video đã dựng, không dựng lại hình, không đụng giọng |
| `kiem.py` | dò lại từng tiếng trong tệp đã ghép: lệch quá 1 khung, bộ im có tiếng, vỡ tiếng thì báo hỏng |

## Chạy (từ gốc workspace)
```bash
K=assets/reusable/hieu-ung/premium/melissaorta/tieng; P=.venv-mlx/bin/python
node skills/tieng-dong/do-cham/cham-ke-hoach.mjs <ke-hoach.json> <public> <su-kien.json>   # đo mốc trên đúng lời của video; TD_REMOTION=<thư mục remotion> nếu mã nằm chỗ khác
$P $K/gan.py <video.mp4> <su-kien.json> <ra.mp4>
$P $K/kiem.py <ra.mp4> <su-kien.json>
```

## Mốc
`mo` chữ đầu hiện · `hien` từ chính hiện · `nhanh` từ chính lao nhanh nhất · `cham` từ chính chạm chỗ · `dau`, `cuoi`, `nhip` nhịp chạm đầu, cuối, giữa · `chop3` ba nhịp của đợt chớp đầu · `ra` từ chính biến mất · `tan` chữ cuối cùng biến mất · `moi` từng mẩu hiện · `dot`, `dot1..3` đầu mỗi đợt chữ · `hienTo` mỗi từ to hiện · `keo` tích dày rồi thưa · `bd` khung bắt đầu của component · `tin` khung kế hoạch cho biết (37 đèn bật, 53 trả cảnh thật, 62 cắt cảnh).
Gió (A, B, C, D) đặt ĐỈNH vào mốc; K đặt điểm CUỐI vào mốc; các tiếng còn lại đặt ĐẦU vào mốc.

## Nhớ
- Mốc đã soi bằng mắt trên 98 cảnh mẫu. Video mới, lời khác thì phải soi lại lưới khung: bộ kiểm chỉ biết tiếng có rơi đúng khung đã ghi, không biết khung đó đúng hay sai.
- Chuyển cảnh và cú máy chưa được duyệt tiếng, `gan.py` bỏ qua và in ra.
- `tieng.json` ghi trang gốc và giấy phép của từng bản thu.
