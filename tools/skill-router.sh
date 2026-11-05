#!/usr/bin/env bash
# skill-router — tra skill theo ý định + tự động bơm Power Bundle cho DSH & Worker
# Dùng:
#   bash tools/skill-router.sh "motion easing" [số kết quả]
#   bash tools/skill-router.sh --for-task <task.md|project_dir|câu_mô_tả>
#   bash tools/skill-router.sh --list     # liệt kê mọi skill + 1 dòng mô tả
#   bash tools/skill-router.sh --stats    # số skill & chi phí token catalog/turn
set -uo pipefail
python3 - "$@" <<'PY'
import os, re, sys, glob, math

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else os.getcwd()
WORKSPACE_ROOT = os.path.abspath(os.path.join(os.getcwd()))
if not os.path.exists(os.path.join(WORKSPACE_ROOT, 'AGENTS.md')):
    # fallback từ vị trí script
    WORKSPACE_ROOT = os.path.abspath('/Users/luongthanhvanlong/VScode/Content Creater')

# Tự động suy ra real user home từ đường dẫn workspace (/Users/<user>/...) để không bị lệch khi chạy trong sandbox/worker
m_user = re.match(r'^(/Users/[^/]+)', WORKSPACE_ROOT)
REAL_HOME = m_user.group(1) if m_user else os.path.expanduser('~')

HOME_CANDIDATES = []
for h in (REAL_HOME, os.path.expanduser('~')):
    if h and h not in HOME_CANDIDATES and os.path.isdir(h):
        HOME_CANDIDATES.append(h)

ROOTS = []
for h in HOME_CANDIDATES:
    ROOTS += [
        ('hot', os.path.join(h, '.agents/skills')),
        ('hot', os.path.join(h, '.claude/skills')),
        ('lib', os.path.join(h, '.agents/skill-library')),
        ('arc', os.path.join(h, '.agents/skill-archive')),
    ]

SYN = {
    'motion': ['animat', 'animation', 'choreograph', 'tween', 'timeline', 'gsap', 'spring', 'keyframe', 'chuyển động'],
    'chuyển': ['motion', 'animation', 'gsap', 'animate'],
    'động': ['motion', 'animation', 'gsap', 'kinetic'],
    'easing': ['ease', 'curve', 'bezier', 'timing', 'spring', 'nhịp'],
    'nhịp': ['beat', 'rhythm', 'timing', 'easing', 'motion-design', 'pacing'],
    'gsap': ['timeline', 'tween', 'splittext', 'drawsvg', 'flip', 'motionpath', 'scrolltrigger'],
    '3d': ['three', 'threejs', 'webgl', 'shader', 'glb', 'gltf', 'blender', 'scene', 'mascot'],
    'webgl': ['three', 'threejs', '3d', 'shader', 'canvas'],
    'threejs': ['three', 'webgl', '3d', 'scene', 'camera', 'lighting'],
    'video': ['kit', 'render', 'tvc', 'reels', 'shorts', 'tiktok', 'footage', 'remotion', 'hyperframes', 'mp4'],
    'kit': ['sokinl', 'agentvid', 'video', 'template', 'playbook'],
    'ui': ['html', 'css', 'layout', 'design', 'impeccable', 'apple', 'mobile', 'prototype', 'component', 'giao diện'],
    'giao': ['ui', 'layout', 'design', 'impeccable', 'interface'],
    'diện': ['ui', 'layout', 'design', 'impeccable', 'interface'],
    'layout': ['ui', 'css', 'grid', 'break-ui', 'impeccable', 'responsive'],
    'thumbnail': ['poster', 'cover', 'og-image', 'ảnh bìa'],
    'caption': ['subtitle', 'srt', 'karaoke', 'phụ đề', 'words'],
    'chu': ['text', 'caption', 'typography', 'splittext'],
    'chữ': ['text', 'caption', 'typography', 'kinetic', 'splittext'],
    'hook': ['opening', '3 giây', 'quy-luat-content-viet', 'scroll', 'attention', 'mở đầu'],
    'kịch': ['script', 'story', 'hook', 'quy-luat-content-viet', 'ds-viet-writing', 'brief'],
    'bản': ['script', 'storyboard', 'writing', 'plan'],
    'viết': ['writing', 'article', 'copywriting', 'content', 'brand-voice', 'ds-viet-writing', 'quy-luat-content-viet'],
    'content': ['article', 'writing', 'crosspost', 'brand-voice', 'quy-luat-content-viet'],
    'review': ['audit', 'check', 'critique', 'impeccable', 'review-animations', 'improve-animations'],
    'qc': ['verify', 'check', 'audit', 'test', 'gate'],
    'plan': ['brainstorming', 'writing-plans', 'executing-plans', 'superpowers'],
    'debug': ['systematic-debugging', 'diagnosing-superpowers', 'fix', 'lỗi'],
    'lỗi': ['debug', 'systematic-debugging', 'diagnosing-superpowers', 'break-ui'],
}

SK = {}
for kind, root in ROOTS:
    if not os.path.isdir(root):
        continue
    for f in glob.glob(os.path.join(root, '*', 'SKILL.md')):
        t = open(f, encoding='utf-8', errors='ignore').read()
        m = re.search(r'^name:\s*(.+)$', t, re.M)
        name = (m.group(1) if m else os.path.basename(os.path.dirname(f))).strip().strip('"\'')
        # Ẩn skill cá nhân khoá 1 cửa theo AGENTS.md §14.3
        if name == 'ds-gu-anh-long':
            continue
        m = re.search(r'^description:\s*(.+?)(?=\n[a-z-]+:|\n---)', t, re.S | re.M)
        desc = re.sub(r'\s+', ' ', m.group(1)).strip() if m else ''
        k_eff = 'pb' if re.match(r'^(agentvid-motion-|sokinl-kit-|explainer-)', name) else kind
        cur = SK.get(name)
        rank = {'hot': 0, 'pb': 1, 'lib': 2, 'arc': 3}
        if cur is None or rank[k_eff] < rank[cur[2]] or (rank[k_eff] == rank[cur[2]] and len(desc) > len(cur[1])):
            SK[name] = (os.path.dirname(f), desc, k_eff)

# Fallback đọc từ .agents/catalog/SKILLS-TIERS.tsv nếu chạy trong môi trường bị chặn đọc ngoài workspace
tsv_path = os.path.join(WORKSPACE_ROOT, '.agents/catalog/SKILLS-TIERS.tsv')
if len(SK) <= 2 and os.path.isfile(tsv_path):
    for line in open(tsv_path, encoding='utf-8', errors='ignore'):
        if line.startswith('#') or not line.strip():
            continue
        parts = line.rstrip('\n').split('\t')
        if len(parts) >= 4:
            tier, name, paths, note = parts[0], parts[1], parts[2], parts[3]
            if name == 'ds-gu-anh-long':
                continue
            first_path = paths.split(';')[0]
            k_eff = {'HOT': 'hot', 'PLAYBOOK': 'pb', 'LIBRARY': 'lib', 'ARCHIVE': 'arc'}.get(tier, 'hot')
            if name not in SK:
                SK[name] = (first_path, note, k_eff)

# Bổ sung danh mục skill chuẩn đã cài (01/11 - 02/11) nếu TSV cũ chưa cập nhật
KNOWN_INSTALLED = {
    'motion-design': ('hot', 'LottieFiles Motion Design Director: chốt nhịp, choreography, Disney 12 principles, timing & easing tables trước khi code video/animation.'),
    'design-dna': ('hot', 'Tách Design DNA từ ảnh/screenshot/URL thành JSON 3 tầng (tokens, style, effects WebGL/3D/shader) và đo màu deterministic.'),
    'threejs-webgl': ('hot', 'Dựng cảnh 3D WebGL/WebGPU bằng Three.js (camera, lighting, PBR materials, GLB loader, post-processing, seek-safe render).'),
    'gsap-core': ('hot', 'GSAP Core: tweens (to/from/fromTo), easing chuẩn, stagger, autoAlpha, seek-safe properties cho video engine.'),
    'gsap-timeline': ('hot', 'GSAP Timeline: sequencing, labels, position parameter ("hook+=0.2"), nested timelines, paused seek-safe master timeline.'),
    'gsap-plugins': ('hot', 'GSAP Plugins: SplitText (karaoke/mask reveal từng từ), DrawSVGPlugin (vẽ nét/tuyến), Flip (shared element chuyển cảnh), MotionPath, CustomEase.'),
    'gsap-utils': ('hot', 'GSAP Utils: clamp, mapRange, interpolate, snap, wrap, distribute, seeded random thay thế helper tự viết.'),
    'gsap-performance': ('hot', 'GSAP Performance: tối ưu compositor layer, chỉ animate transform/opacity, kiểm soát will-change, chống rớt frame.'),
    'gsap-scrolltrigger': ('lib', 'GSAP ScrollTrigger cho trang web cuộn (chỉ dùng khi làm landing page cuộn).'),
    'gsap-react': ('lib', 'GSAP useGSAP hook cho React (chỉ dùng khi dự án có React).'),
    'gsap-frameworks': ('lib', 'Tích hợp GSAP với Vue/Svelte/Angular/Next.js.'),
    'impeccable': ('hot', 'Chuẩn thiết kế UI Impeccable (24 lệnh critique, polish, bolder, typeset, layout, animate + 251 rules chống AI slop).'),
    'mobile-native': ('hot', 'Thiết kế web/app chuẩn mobile-native: safe area, 100dvh, touch target, chống dính hover.'),
    'prototype': ('hot', 'Dựng nhanh 2-3 phương án giao diện/scene để so sánh trước khi chốt.'),
    'pick-ui-library': ('hot', 'Chọn thư viện UI/component chuẩn thay vì tự viết lại từ đầu.'),
    'ask-sonner': ('lib', 'Thiết kế thông báo toast bằng Sonner cho ứng dụng React.'),
    'brainstorming': ('hot', 'Superpowers Brainstorming: phân tích yêu cầu, thiết kế giải pháp và bắt lỗi biên trước khi code/build.'),
    'writing-plans': ('hot', 'Superpowers Writing Plans: chia nhỏ kế hoạch thi công có tiêu chí kiểm chứng rõ ràng.'),
    'executing-plans': ('hot', 'Superpowers Executing Plans: thực thi từng bước theo plan và cập nhật .progress.md.'),
    'subagent-driven-development': ('hot', 'Chia task phức tạp cho các subagent độc lập kèm kiểm tra chéo.'),
    'test-driven-development': ('hot', 'TDD: viết kịch bản kiểm thử / gate trước khi viết code triển khai.'),
    'systematic-debugging': ('hot', 'Chẩn đoán lỗi có hệ thống: tái lập, khoanh vùng gốc rễ, không đoán mò.'),
    'verification-before-completion': ('hot', 'Bắt buộc chạy lệnh verify/QC thực tế trước khi báo hoàn thành.'),
    'diagnosing-superpowers': ('hot', 'Chẩn đoán phiên làm việc của agent khi lệch quy trình hoặc bỏ quên skill.'),
    'writing-skills': ('hot', 'Thiết kế và đóng gói skill mới chuẩn cấu trúc SKILL.md.'),
    'using-superpowers': ('hot', 'Bộ nạp quy trình cốt lõi Superpowers ở đầu mỗi phiên.'),
}
for k_name, (k_kind, k_desc) in KNOWN_INSTALLED.items():
    if k_name not in SK or len(SK[k_name][1]) < 45:
        p_cand = os.path.join(REAL_HOME, '.agents/skills', k_name)
        SK[k_name] = (p_cand, k_desc, k_kind)

def prescribe_for_text(text, target_label=''):
    tl = text.lower()
    bundles = []
    tools_cmd = []
    gates_cmd = []

    is_video = any(w in tl for w in ['video', 'kit', 'render', 'mp4', '9:16', '16:9', 'scene', 'storyboard', 'hyperframes', 'timeline', 'out/master', 'motion', 'tvc', 'shorts', 'reels'])
    is_motion = is_video or any(w in tl for w in ['gsap', 'animate', 'animation', 'easing', 'transition', 'splittext', 'drawsvg', 'flip', 'chuyển động', 'nhịp'])
    is_3d = any(w in tl for w in ['3d', 'three', 'webgl', 'glb', 'gltf', 'blender', 'mascot-3d', 'turntable', 'shader'])
    is_ui = any(w in tl for w in ['.html', '.css', 'ui', 'studio', 'layout', 'web/', 'giao diện', 'impeccable', 'styles/', 'theme.css'])
    is_script = any(w in tl for w in ['script.json', 'storyboard.json', 'spec.md', 'brief.md', 'hook', 'lời thoại', 'kịch bản', 'caption', 'srt', 'voice'])

    if is_video:
        bundles.extend([
            ('ds-tao-video', 'Skill mẹ điều phối pipeline video & QC tổng'),
            ('framejam', 'BẮT BUỘC đồng bộ Storyboard/Video sang FrameJam & trình duyệt Version trong Web Studio (qua framejam-bridge.mjs)'),
            ('motion-design', 'BẮT BUỘC chốt nhịp, choreography, easing & cảm xúc cảnh trước khi code/sửa scene'),
            ('quy-luat-content-viet', 'BẮT BUỘC áp cho 3 giây đầu (hook), nhịp cắt câu và tâm lý người xem Việt'),
        ])
        tools_cmd.extend([
            'node tools/tool-registry/registry.mjs plan "<mô tả bước cần chạy>"',
            'node tools/kit-gate/qc-kit.mjs <out/master-9x16.mp4> --kit <kit_id>  # đo LUFS, black/freeze & motionEnergy',
        ])
        gates_cmd.append('node tools/power-gate.mjs --check <thư_mục_dự_án>')

    if is_motion:
        bundles.extend([
            ('gsap-core', 'Chuẩn tween fromTo, autoAlpha, stagger, seek-safe'),
            ('gsap-timeline', 'Quản lý master timeline paused:true, labels & position parameter'),
            ('gsap-plugins', 'Tận dụng SplitText (chữ), DrawSVGPlugin (nét vẽ), Flip (shared element morph), MotionPath'),
            ('gsap-utils', 'Dùng clamp, mapRange, interpolate, snap, seeded random'),
            ('gsap-performance', 'Chỉ animate transform/opacity, tối ưu layer khi render frame'),
            ('find-animation-opportunities', 'Rà soát các cảnh tĩnh để bổ sung chuyển động phụ (secondary motion / sheen / micro-punch)'),
            ('review-animations', 'Chấm điểm nhịp, easing và độ mượt của chuyển động trước khi xuất'),
        ])
        gates_cmd.append('node tools/gsap-gate/check.mjs --path <thư_mục_dự_án> --strict')

    if is_3d:
        bundles.extend([
            ('threejs-webgl', 'Dựng cảnh 3D WebGL/Three.js chuẩn camera, PBR lighting & seek-safe frame render'),
            ('design-dna', 'Trích xuất hệ màu, ánh sáng và chất liệu 3D/shader từ ảnh mẫu'),
        ])
        tools_cmd.append('bash tools/blender-turntable.sh --help  # khi cần render turntable/packshot 3D từ Blender')

    if is_ui:
        bundles.extend([
            ('impeccable', 'Chuẩn thiết kế giao diện & typography, chống AI slop (251 rules)'),
            ('emil-design-eng', 'Tiêu chuẩn thiết kế chi tiết, độ tương phản và phản hồi thị giác'),
            ('break-ui', 'Kiểm thử tràn chữ tiếng Việt dài, dữ liệu xấu và vỡ khung Safe Box'),
        ])
        gates_cmd.append('bash tools/impeccable-agent.sh check <file_html_hoặc_thư_mục>')

    if is_script:
        bundles.extend([
            ('ds-viet-writing', 'Viết câu tiếng Việt gãy gọn, giàu hình ảnh, không văn mẫu AI'),
            ('quy-luat-content-viet', 'Tối ưu hook 0-3s, nhịp câu <= 5 từ/dòng caption, giữ chân người xem'),
        ])
        tools_cmd.extend([
            'python3 tools/voice-qc.py <file_voice>  # kiểm tra giọng đọc VieNeu',
            'python3 tools/srt-qc.py <file.srt>      # kiểm tra phụ đề không tràn safe-box / lẻ chữ',
        ])

    if not bundles:
        bundles.extend([
            ('brainstorming', 'Phân tích bài toán và phương án tối ưu trước khi sửa code'),
            ('verification-before-completion', 'Chạy lệnh kiểm chứng thực tế trước khi báo hoàn thành'),
        ])

    # Deduplicate giữ thứ tự
    seen = set()
    uniq_bundles = []
    for name, reason in bundles:
        if name not in seen and name in SK:
            seen.add(name)
            uniq_bundles.append((name, SK[name][0], reason))

    print(f"=== POWER BUNDLE BẮT BUỘC CHO: {target_label or 'task hiện tại'} ===")
    print("ĐỌC CÁC SKILL SAU TRƯỚC KHI THI CÔNG (tận dụng tối đa vũ khí đã cài, không làm chay):")
    for idx, (name, path, reason) in enumerate(uniq_bundles, 1):
        print(f"  {idx}. [{name}] ({path}/SKILL.md)")
        print(f"     → Vai trò: {reason}")
    if tools_cmd:
        print("\nCÔNG CỤ TRONG `tools/` CẦN PHỐI HỢP:")
        for c in dict.fromkeys(tools_cmd):
            print(f"  - {c}")
    if gates_cmd:
        print("\nCỔNG KIỂM CHỨNG BẮT BUỘC (GATE):")
        for g in dict.fromkeys(gates_cmd):
            print(f"  - {g}")

args = sys.argv[1:]
if not args or args[0] in ('-h', '--help'):
    print('Dùng: skill-router.sh "<từ khoá>" [n] | --for-task <task.md|dir|text> | --list | --stats')
    sys.exit(0)
if args[0] == '--list':
    for k in sorted(SK):
        print(f"{k:<40} [{SK[k][2].upper():<8}] {SK[k][1][:100]}")
    print(f"\n{len(SK)} skill"); sys.exit(0)
if args[0] == '--stats':
    c = {k: sum(1 for v in SK.values() if v[2] == k) for k in ('hot', 'pb', 'lib', 'arc')}
    hotok = sum(len(v[1]) for v in SK.values() if v[2] == 'hot') / 3.6
    print(f"{len(SK)} skill · HOT {c['hot']} (≈ {hotok:,.0f} token/turn) · PLAYBOOK {c['pb']} · "
          f"LIBRARY {c['lib']} · ARCHIVE {c['arc']}")
    sys.exit(0)
if args[0] in ('--for-task', '--bundle'):
    target = ' '.join(args[1:]).strip()
    if not target:
        print("Thiếu đường dẫn task/dir hoặc mô tả.", file=sys.stderr)
        sys.exit(2)
    blob_text = target
    if os.path.isfile(target):
        blob_text += "\n" + open(target, encoding='utf-8', errors='ignore').read()
    elif os.path.isdir(target):
        for fn in ('spec.md', 'brief.md', 'PLAYBOOK.md', 'index.html', 'package.json', 'sokinl-kit.json'):
            fp = os.path.join(target, fn)
            if os.path.isfile(fp):
                blob_text += "\n" + open(fp, encoding='utf-8', errors='ignore').read()[:4000]
    prescribe_for_text(blob_text, target)
    sys.exit(0)

q = args[0]
n = int(args[1]) if len(args) > 1 and args[1].isdigit() else 8
words = [w for w in re.split(r'[\s,;/+-]+', q.lower()) if len(w) > 1]

def variants(w):
    out = [w] + SYN.get(w, [])
    return list(dict.fromkeys(out))

blob = {k: (k.lower() + ' ' + v[1].lower()) for k, v in SK.items()}
df = {w: sum(1 for b in blob.values() if any(v in b for v in variants(w))) for w in words}
idf = {w: round(1 + math.log(max(len(SK), 1) / max(df[w], 1)), 2) for w in words}

res = []
for name, (path, desc, kind) in SK.items():
    nl, dl = name.lower(), desc.lower()
    norm = min(1.0, (400.0 / max(len(desc), 400)) ** 0.5)
    nh = sum(idf[w] for w in words if any(v in nl for v in variants(w)))
    dh = sum(idf[w] for w in words if any(v in dl for v in variants(w)))
    sc = nh * 6 + dh * 2.5 * norm
    if nh and len(words) > 1:
        sc += 3
    if sc > 0:
        res.append((round(sc, 2), name, path, desc, kind))
res.sort(key=lambda r: (-r[0], r[1]))
if not res:
    print(f"Không khớp '{q}'. Thử: bash tools/skill-router.sh --list"); sys.exit(0)
for sc, name, path, desc, kind in res[:n]:
    tag = {'hot': 'HOT', 'pb': 'PLAYBOOK', 'lib': 'LIBRARY', 'arc': 'ARCHIVE'}[kind]
    print(f"[{sc:>5}] {tag:<8} {name}")
    print(f"        {path}")
    print(f"        {desc[:220]}{'…' if len(desc) > 220 else ''}")
print(f"\n({len(res)} khớp · hiện {min(n, len(res))})  → gọi skill {{ tên }} hoặc read SKILL.md")
PY
