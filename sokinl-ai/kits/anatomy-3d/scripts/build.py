# Dựng build/scene.html: trang raptor-engine gốc + Việt hoá (vi.json) + bố cục dọc (layout-vi.html).
# Pro 19/12/2026. Lỗi nếu một chuỗi cần thay không có trong trang (chống Việt hoá sót khi engine đổi).
import json, sys, pathlib
eng, proj = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
h = (eng / 'examples/raptor-engine/raptor-engine-light.html').read_text()
vi = json.loads((proj / 'vi.json').read_text())
for a, b in vi['text']:
    if a not in h: sys.exit(f'build.py: không thấy chuỗi {a!r}')
    h = h.replace(a, b)
i = h.index('const D = '); j = h.index('\n', i)
D = json.loads(h[i + 10:j].rstrip().rstrip(';'))
for k, (name, say) in vi['pieces'].items():
    old = D['pieces'][k]['name']
    h = h.replace(f'</span>{old}</button>', f'</span>{name}</button>')
    D['pieces'][k] = {'name': name, 'say': say}
i = h.index('const D = '); j = h.index('\n', i)
h = h[:i] + 'const D = ' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';' + h[j:]
h = h.replace('</body>', (proj / 'layout-vi.html').read_text() + '</body>', 1)
left = [w for w in ['>Oxygen turbopump<', 'Nozzle<', '· test stand<', '>Ignite<', '"Shut down"'] if w in h]  # chỉ chữ hiện trên hình; aria-label giữ nguyên
if left: sys.exit(f'build.py: còn chữ Anh {left}')
(proj / 'build/scene.html').write_text(h)
print('build/scene.html', len(h) // 1024, 'KB')
