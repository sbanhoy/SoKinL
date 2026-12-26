import json,re,glob,statistics as st,collections
R1=json.load(open('/tmp/mel-gian/ra.json'));R2=json.load(open('/tmp/mel-gian/ra2.json'))
T={}
def dat(k,**v):T[k]=v
bo=collections.Counter()
for r in R2:
    k=(r['key'][:3],r['chu'])
    if 'bo' in r:bo[r['bo']]+=1;continue
    m,v=r['do'].get('m'),r['do'].get('v');n=len(r['chu'].replace(' ',''))
    if n<4:bo['dưới 4 ký tự']+=1;continue
    hop=m and v and abs(m['gian']-v['gian'])<=.021
    b=m if m and m['diem']>=.72 else m if hop and m['diem']>=.5 and v['diem']>=.4 else v if v and v['diem']>=.5 else None
    if b:dat(k,ho=b['ho'],net=b['net'],gian=b['gian'],diem=b['diem'],hai=bool(hop),co=b['co'])
    else:bo['khớp yếu']+=1
for r in R1:
    k=(r['key'][:3],r['chu'])
    if r.get('diem',0)>=.78 and k not in T and len(r['chu'].replace(' ',''))>=4:dat(k,ho=r['ho'],net=r['net'],gian=r['gian'],diem=r['diem'],hai=False,co=0)
MOC={}
for f in glob.glob('assets/reusable/hieu-ung/premium/melissaorta/kieu/*.md'):
    for m in re.findall(r'^\*\*(\d{3})-',open(f).read(),re.M):MOC.setdefault(m,[]).append(f.split('/')[-1][:-3])
CU=collections.defaultdict(list)
for l in open('/tmp/mel-gian/dem.log'):
    if l.startswith('GIAN'):
        x=json.loads(l[5:]);CU[x['ten']]+=x['chu']
if __name__=='__main__':
    g=[t['gian'] for t in T.values()];print('tin được',len(g),'dòng',len({k[0] for k in T}),'mốc',len({q for k in T for q in MOC.get(k[0],[])}),'kiểu; bỏ',bo)
    print('trung vị',st.median(g),'âm',sum(x<-.005 for x in g)/len(g),'<=-.04',sum(x<=-.04 for x in g)/len(g),'<=-.06',sum(x<=-.06 for x in g)/len(g),'>=0',sum(x>=-.005 for x in g)/len(g))
    K=collections.defaultdict(list)
    for (mo,c),t in sorted(T.items()):
        for q in MOC.get(mo,['?']):K[q].append(f"{mo} {c}={t['ho']}{t['net'] or ''} {t['gian']:+.2f} ({t['diem']:.2f}{'*' if t['hai'] else ''})")
    for q in sorted(K):
        print('##',q);print('  G:',' ; '.join(K[q]));print('  M:',' ; '.join(k.replace('Mo','',1).replace('|normal','')+' «'+v[:14]+'»' for k,v in CU.get(q,[])))
    print('KHÔNG ĐO:',sorted(set(sum(MOC.values(),[]))-set(K)))
    with open('work/2026-12-24-chu-melissaorta/ma-89/gian-chu.tsv','w') as f:
        f.write('kieu\tmoc\tchu_goc\tfont_khop\tgian_goc_em\tdo_khop\thai_kenh_dong_y\n')
        for (mo,c),t in sorted(T.items()):
            for q in MOC.get(mo,['?']):f.write(f"{q}\t{mo}\t{c}\t{t['ho']}{t['net'] or ''}\t{t['gian']:+.2f}\t{t['diem']}\t{'co' if t['hai'] else ''}\n")
