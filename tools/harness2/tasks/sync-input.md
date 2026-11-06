# Task `sync-input`

write_scope=.agents/bin/cc-dsh-sync
write_scope=tools/
qc=python3 -c "import json,pathlib,subprocess,tempfile; c=json.loads(pathlib.Path('.agents/config/cc-routing.json').read_text()); t=pathlib.Path(tempfile.mkdtemp()); prof=[t/'desktop.yml',t/'web.yml']; body='- id: agent-default-model\n    provider: commandcode\n    model: cu\n      commandcode:\n        models:\n      commandcode-claude:\n        models:\n'; [p.write_text(body) for p in prof]; c['profiles']=[str(p) for p in prof]; pathlib.Path('.agents/config/cc-routing.json').write_text(json.dumps(c)); subprocess.run(['bash','.agents/bin/cc-dsh-sync'],check=True,capture_output=True); out=prof[0].read_text(); assert 'input:' in out, 'input bi roi'; assert 'agent-default-model' in out and 'model: '+c['default'] in out, 'default sai'"
git_ref: d4cdc68^
timeout_min=10

## Mục tiêu

`cc-dsh-sync` rebuild block `models` của profile DSH. Bản lỗi làm rơi khoá
`input` của model có vision (ví dụ `deepseek/deepseek-v4.1-flash` phải còn
`input: ["text", "image"]`), nên chat mất khả năng đọc ảnh. Sửa script để mọi
model khai `input` trong `.agents/config/cc-routing.json` đều được phát ra YAML,
và `agent-default-model` vẫn trỏ đúng `routing.default`.

## File gốc

- `.agents/bin/cc-dsh-sync`
