"""Nap canh DSH (thu-35) vao vong2/so-phu.json qua so_phu.cong.
Dung: python3 thu-35/nap_so.py <video_id> [canh=loai ...]   (canh=loai: Opus da soi, ghi de nhan)
Canh can_opus_soi chua duoc Opus soi thi KHONG nap; canh khac/ngoai 13 nhom bi so_phu bo."""
import json, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'team', 'scripts', 'vong'))
import so_phu
vid = sys.argv[1]; sua = dict(a.split('=') for a in sys.argv[2:])
l1 = f'work/2026-12-01-minimal-nang-cao/thu-35/{vid}/l1'
pc = json.load(open(f'{l1}/phong_cach.json'))
if pc.get('dat') is not True: sys.exit(f'{vid}: phong_cach dat=false, khong nap')
ds = []
for c in json.load(open(f'{l1}/canh.json')):
    k = str(c['canh']); x = dict(c, to_khung=f'{l1}/to-khung/canh_{c["canh"]:02d}.jpg')
    if k in sua: x['loai'] = sua[k]
    x['dat'] = (k in sua) or not c.get('can_opus_soi')
    ds.append(x)
P = 'work/2026-12-01-minimal-nang-cao/vong2/so-phu.json'
cu = so_phu.nap(P); moi = so_phu.cong(cu, vid, ds); so_phu.ghi(moi, P)
n = lambda s: sum(len(v) for v in s['nhom'].values())
print(f'{vid}: +{n(moi)-n(cu)} canh; bo {sum(1 for x in ds if not x["dat"])} canh cho Opus soi')
