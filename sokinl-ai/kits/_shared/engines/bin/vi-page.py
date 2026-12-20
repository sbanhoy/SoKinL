# Việt hoá một trang HTML dựng sẵn: thay đúng từng chuỗi trong vi.json, chèn bố cục dọc, kiểm còn sót chữ Anh.
# Pro 19/12/2026. Dùng: python3 vi-page.py <trang-gốc.html> <vi.json> <layout.html> <ra.html>
# vi.json: {"text": [[cũ, mới], ...], "left": [chuỗi Anh không được còn]}. Thiếu chuỗi cũ là lỗi (engine đổi thì báo).
import json, sys, pathlib
src, vij, lay, out = map(pathlib.Path, sys.argv[1:5])
h = src.read_text(); vi = json.loads(vij.read_text())
for a, b in vi['text']:
    n = h.count(a)
    if n == 0: sys.exit(f'vi-page: không thấy chuỗi {a[:60]!r}')
    h = h.replace(a, b)
h = h.replace('</body>', lay.read_text() + '</body>', 1)
left = [w for w in vi.get('left', []) if w in h]
if left: sys.exit(f'vi-page: còn chữ Anh {left}')
out.write_text(h); print(out, len(h) // 1024, 'KB')
