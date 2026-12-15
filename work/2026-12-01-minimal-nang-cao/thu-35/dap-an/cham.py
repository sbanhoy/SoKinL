"""So canh.json cua DSH voi dap-an-opus.json: khop theo thoi gian (giao >= 50% canh dap an)."""
import json,sys
da=json.load(open(sys.argv[1]))['canh']; ds=json.load(open(sys.argv[2]))
dung=0;dong=[]
for c in da:
    L=c['ket_thuc']-c['bat_dau']; best=None;bo=0
    for d in ds:
        o=min(c['ket_thuc'],d['ket_thuc'])-max(c['bat_dau'],d['bat_dau'])
        if o>bo: bo,best=o,d
    ok_t=best is not None and bo>=0.5*L and (best['ket_thuc']-best['bat_dau'])<=2*L+0.3
    ok_l=ok_t and best['loai']==c['loai']
    dung+=ok_l
    if not ok_l:
        dong.append(f"c{c['canh']} {c['bat_dau']:.2f}-{c['ket_thuc']:.2f} {c['loai']} -> DSH "+(f"c{best['canh']} {best['bat_dau']:.2f}-{best['ket_thuc']:.2f} {best['loai']} pv={best.get('phan_van')} opus_soi={best.get('can_opus_soi')}" if best else "khong co")+("" if ok_t else " [lech thoi gian]"))
print(f"dung {dung}/{len(da)} canh dap an; DSH {len(ds)} canh")
print("\n".join(dong))
