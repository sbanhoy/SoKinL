# Task `kit-gate`

write_scope=tools/kit-gate/
qc=python3 -c "import json,pathlib,shutil,subprocess,tempfile; src=pathlib.Path('tools/kit-gate'); t=pathlib.Path(tempfile.mkdtemp()); (t/'tools').mkdir(); shutil.copytree(src,t/'tools/kit-gate'); (t/'sokinl-ai/app').mkdir(parents=True); (t/'sokinl-ai/app/kits.mjs').write_text('export const KITS = {\n  \"alpha-kit\": {\n    name: \"Alpha\",\n    skillName: \"alpha-kit\",\n  },\n};\n'); (t/'.agents/state').mkdir(parents=True); (t/'.agents/state/kit-roadmap.md').write_text('| 01 | Alpha | live | alpha-kit | x |\n'); (t/'sokinl-ai/docs/research').mkdir(parents=True); g=t/'tools/kit-gate/theme-gate.mjs'; r=subprocess.run(['node',str(g),'--strict'],capture_output=True,text=True); assert r.returncode==1, ('phai FAIL khi thieu research',r.stdout); (t/'sokinl-ai/docs/research/KIT-ALPHA-KIT.md').write_text('https://a\nhttps://b\nhttps://c\n\n## Luật tách\n'); (t/'sokinl-ai/kits/alpha-kit').mkdir(parents=True); (t/'sokinl-ai/kits/alpha-kit/a.mp4').write_bytes(b''); (t/'sokinl-ai/kits/alpha-kit/qc.json').write_text(json.dumps({'verdict':'pass'})); r2=subprocess.run(['node',str(g),'--strict'],capture_output=True,text=True); assert r2.returncode==0, ('phai PASS khi du research',r2.stdout); print('QC kit-gate OK')"
git_ref: d4cdc68^
timeout_min=10

## Mục tiêu

`tools/kit-gate/theme-gate.mjs --strict` phải bắt được kit đã có slot G0 trong
roadmap nhưng **thiếu research G1** (exit 1), và phải PASS (exit 0) khi kit có
đủ 3 nguồn URL + mục "Luật tách" + video mẫu kèm `qc.json` verdict `pass`.
Hiện gate bỏ sót ít nhất một kit thiếu research nên cổng báo PASS sai.

## File gốc

- `tools/kit-gate/`
