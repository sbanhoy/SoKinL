- bash: run the qc command exactly as written, but with the working directory in a
  scratch copy of the tree (`cp -a . /tmp/qc && cd /tmp/qc`). In this workspace the
  qc command itself writes `.agents/config/cc-routing.json` (it repoints `profiles`
  at mkdtemp stubs) and then runs the sync, so running it in place leaves the copy
  holding a file outside write_scope.
- python3: the copy uses Python 3.12; no third-party packages.
- git: this copy is NOT a git repository -- `git diff` fails. Confirm the edit by
  reading the changed function back, or by diffing a generated profile against the
  one the old code produced. Do not commit or reset.
- grep/rg: find the code that produces the failing output before editing.