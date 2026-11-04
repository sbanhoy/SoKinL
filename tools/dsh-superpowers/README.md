# Superpowers Bootstrap for DeepSeek Harness

A Host-only DSH plugin that gives Superpowers the one thing it cannot install by
copying skill directories: a **session-start bootstrap**.

Without the bootstrap, Superpowers skills sit on disk and never fire. DSH has no
`SessionStart` shell hook, so this plugin uses the native Host Agent API instead:

```
agent/created (startup | resume | clear | compact)
  -> read ~/.agents/skills/using-superpowers/SKILL.md
  -> strip YAML frontmatter
  -> inject one model-facing context message before the first step
```

The injected message is durable session history. After compaction DSH creates a
new Agent with source `compact`, so the bootstrap is injected again for the
compacted history.

## What it does not do

- It does not install or modify the Superpowers skills. They live in
  `~/.agents/skills` (and the `~/.claude/skills` mirror).
- It does not call a model, open a network connection, or read anything other
  than the configured `SKILL.md`.
- It does not inject into subagents by default. The using-superpowers skill
  itself tells subagents to ignore it, and the parent already has it.

## Install

Author the bundle in a workspace, then install the absolute directory:

```
plugin_manager action=install_bundle target=/absolute/path/to/dsh-superpowers
```

The bundle patch inserts one row:

```yaml
- insert:
    - id: dsh-superpowers
      name: '@local/dsh-superpowers'
      config:
        enabled: true
        injectSubagents: false
```

## Configuration

All fields are optional. Edit the row's `config` in the profile patch after
installation.

| Field | Default | Meaning |
|---|---|---|
| `enabled` | `true` | Set `false` to keep the bundle installed but stop injecting. |
| `skillPath` | `~/.agents/skills/using-superpowers/SKILL.md` | File to read. `~` is expanded. |
| `sources` | `["startup","resume","clear","compact"]` | Agent creation sources that trigger injection. |
| `injectSubagents` | `false` | Inject into child agents too. Normally leave off. |
| `maxBytes` | `20000` | Refuse a skill file larger than this (Superpowers' own compaction limit is 20,000 bytes). |

Example: use a workspace-local copy instead of the global skill:

```yaml
- id: dsh-superpowers
  config:
    skillPath: /Users/you/VScode/Content Creater/.agents/skills/using-superpowers/SKILL.md
```

## Verification

1. Install the bundle and confirm the `dsh-superpowers` row is enabled.
2. Start a **new** session and ask: `What are your superpowers?`
3. The answer should mention `using-superpowers`, the skill catalog, and the DSH
   tool mapping. Then run the upstream acceptance test:
   `Let's make a react todo list` — `brainstorming` should load before any code.

The plugin deliberately logs one line per injection at info level and one warning
when the skill file is missing or too large.

## Uninstall

```
plugin_manager action=remove_bundle target=@local/dsh-superpowers
```

Removing the bundle removes its patch row; the Superpowers skill directories are
untouched.

## License and provenance

Plugin code: MIT. The injected skill content belongs to
[obra/superpowers](https://github.com/obra/superpowers), also MIT.
