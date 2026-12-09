# ds-viet-writing

Skill viết tiếng Việt: văn học/thơ, kịch bản/điện ảnh, nội dung dài.

## Dùng

Agent gọi skill `ds-viet-writing` khi cần:

- viết hay hơn / sửa câu chữ
- viết kịch bản, scene, beat sheet
- luyện thơ, chấm thơ
- phân tích phim (拉片)
- chọn repo/skill viết

## Cấu trúc

```
SKILL.md                     # luật + quy trình + rubric tóm tắt
references/
  repo-catalog.md            # repo phân tích / sản xuất + license + cạm bẫy
  corpus-vi.md               # corpus Việt + cách xây style bank
  rubrics.md                 # rubric thơ / kịch bản / nội dung dài
  cliches-vi.txt             # cụm mòn
  abstract-vi.txt            # từ cảm xúc trừu tượng
  stopwords-vi.txt           # stopwords
scripts/
  viet_style_check.py        # chấm máy: cliché, abstract, câu dài, lặp, format
examples/
  bad-poem.txt
  bad-scene.txt
  rewrite-example.md
```

## Test nhanh

```bash
cd ~/.claude/skills/ds-viet-writing
python3 scripts/viet_style_check.py --mode poetry --file examples/bad-poem.txt
python3 scripts/viet_style_check.py --mode screenplay --file examples/bad-scene.txt
```

## Nguyên tắc

- Repo không thay craft.
- Repo sản xuất chỉ lấy xương; rewrite 100%.
- Không repo nào xử lý giọng Việt; corpus + rubric + đọc to.
- Không copy tác phẩm còn bản quyền.
