# Progress — plan kids-story "Bé Sò và Cánh Cửa Dưới Gốc Ổi"

## Trạng thái

- Task 1 ✅ 2 project + `script.json` P1 (16 cảnh, 1250 từ, 240s) — verify PASS
- Task 2 ✅ `script.json` P2 (16 cảnh, 1266 từ, 240s, câu dẫn 10 từ) — verify PASS, 4 điệp khúc đúng
- Task 3 ✅ `storyboard.json` P1 (59 trang ≤26 từ, `s03-open` cinematic) — verify PASS
- Task 4 ✅ `storyboard.json` P2 (61 trang, 3 cinematic, 2 `impressive`) — verify PASS
- Task 5 ✅ dry-run 34 prompt (`data/art.dryrun.json`, 17 ảnh/phần) — **đang chờ anh Long duyệt cổng 2**
- Task 6–10 ⏳ chưa chạy (bị chặn bởi cổng 2)

## Ruling đã ghi (không đảo)

1. Câu dẫn ≤12 từ áp cho câu tóm tắt đầu tiên, không phải cả cảnh 14s.
2. Số trang = greedy `ceil(từ/26)` cắt ở ranh giới cụm → 59 + 61 = 120 trang.
3. `motion.clip` gán ở Task 9 (sau khi sinh clip), không gán ở Task 4.
4. Mỗi phần 17 ảnh (16 cảnh + character-sheet), không phải 16.
5. Cho phép 2 character-sheet riêng; lệch thì chép sheet P1 sang P2 và sinh lại ảnh P2.

## Lệnh verify nhanh

```bash
python3 -c "import json;[print(d, json.load(open(f'truyen-so-canh-cua-duoi-goc-oi-{d}/data/script.json'))['title']) for d in ('p1','p2')]"
ls truyen-so-canh-cua-duoi-goc-oi-p1/data/art.dryrun.json
git log --oneline -3
```

## Commit

- `203a52f` script 2 phần · `7529ba5` storyboard + dry-run
