#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
python3 scripts/check.py
rev=d25a6eabf96751ffca56f8a8139272def7a65041
if ! test -d .quartz/.git; then
  git init -q .quartz
  git -C .quartz fetch --depth=1 https://github.com/jackyzha0/quartz.git "$rev"
  git -C .quartz checkout -q --detach FETCH_HEAD
fi
test "$(git -C .quartz rev-parse HEAD)" = "$rev"
mkdir -p preview
cd .quartz
npm ci --no-audit
git show HEAD:quartz.config.ts | sed '
s/"Quartz 4"/"Lab literature"/
/analytics: {/,/^    },/c\    analytics: null,
s|baseUrl: .*|baseUrl: "device-research-lab.github.io/Knowledge_repo_test",|
s/"googleFonts"/"local"/
s/"shortest"/"relative"/
s/"katex"/"mathjax"/
/Plugin.CustomOgImages/d
' > quartz.config.ts
git show HEAD:quartz.layout.ts | sed 's|jackyzha0/quartz|Device-Research-Lab/Knowledge_repo_test|; /Discord Community/d' > quartz.layout.ts
node quartz/bootstrap-cli.mjs build -d ../wiki -o ../preview/Knowledge_repo_test
