import json,os,re,sys
H=os.path.expanduser('~/.claude'); E=H+'/plugins/cache/ecc/ecc/2.2.3'
def fm_name(p,default):
    try:
        m=re.search(r'^name:\s*["\']?([^"\'\n]+)',open(p).read(4000),re.M)
        return m.group(1).strip() if m else default
    except: return default
ECC_KEEP={'dynamic-workflow-mode','short-video-distribution','social-publisher','council','cost-tracking',
 'context-budget','verification-loop','save-session','resume-session','code-review','plan','learn-eval','skill-health','strategic-compact'}
CMD_KEEP={'verify','save-session','resume-session','code-review','plan','learn-eval','context-budget','skill-health'}
LOCAL_OFF={'ask-sonner','gsap-frameworks','gsap-react','gsap-scrolltrigger','gsap-plugins','gsap-utils','gsap-performance',
 'threejs-webgl','apple-design','pick-ui-library','security-audit','skill-stocktake','find-skills','diagnosing-superpowers',
 'using-git-worktrees','finishing-a-development-branch','receiving-code-review','requesting-code-review'}
for d in os.listdir(H+'/skills'):
    if d.startswith(('agentvid-','sokinl-kit-')): LOCAL_OFF.add(d)
ov={}
for d in sorted(os.listdir(E+'/skills')):
    n=fm_name(f'{E}/skills/{d}/SKILL.md',d)
    if n not in ECC_KEEP and d not in ECC_KEEP: ov['ecc:'+n]='off'
for f in sorted(os.listdir(E+'/commands')):
    n=f[:-3] if f.endswith('.md') else f
    if n not in ECC_KEEP: ov['ecc:'+n]='off'
cmds={f[:-3] for f in os.listdir(H+'/commands')}
for n in cmds-CMD_KEEP: ov[n]='off'
for n in LOCAL_OFF: ov[n]='off'
if '--apply' in sys.argv:
    import shutil; os.makedirs(H+'/backups',exist_ok=True)
    shutil.copy(H+'/settings.json',H+'/backups/settings.json.truoc-don-skill-20261213')
    s=json.load(open(H+'/settings.json')); s.setdefault('skillOverrides',{}).update(ov)
    json.dump(s,open(H+'/settings.json','w'),ensure_ascii=False,indent=2); print('DA GHI')
print('tat',len(ov),'| ecc',sum(k.startswith('ecc:') for k in ov),'| lenh',len(cmds-CMD_KEEP),'| skill rieng',len(LOCAL_OFF))
