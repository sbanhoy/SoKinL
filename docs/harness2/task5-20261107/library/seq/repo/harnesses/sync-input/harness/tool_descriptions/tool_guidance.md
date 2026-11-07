- bash: run the qc command exactly as written. It is not read-only -- it rewrites
  `.agents/config/cc-routing.json` and the profile files that file points at, so
  run it against a throwaway copy (`rm -rf /tmp/w && cp -r . /tmp/w && cd /tmp/w`
  and then the qc command there) and leave this copy's config as you found it.
- python3: the copy uses Python 3.12; no third-party packages.
- git: the copy is not a git repository -- `git diff` and `git status` fail here.
  Check your patch by re-reading the file you edited instead.
- grep/rg: find the code that produces the failing output before editing.