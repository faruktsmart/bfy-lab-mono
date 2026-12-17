#!/usr/bin/env bash
# Run once inside this folder. Needs: git, git-lfs.
set -euo pipefail
git init -b main
git lfs install --local
git lfs track "assets/*.bin"
head -c 2097152 /dev/urandom > assets/big.bin          # 2 MiB LFS file
git submodule add https://github.com/octocat/Hello-World.git vendor/hello
git add -A
git commit -m "bfy-lab-mono: two apps, CI, buildfy.json, submodule, LFS"
# second branch: change only apps/web
git checkout -b feat/web-only
sed -i.bak 's/web v1/web v2 (PR change)/' apps/web/app/page.js && rm apps/web/app/page.js.bak
git commit -am "web only: bump version text"
git checkout main
echo
echo "Done. Next:"
echo "  git remote add origin git@github.com:<owner>/bfy-lab-mono.git"
echo "  git push -u origin main feat/web-only"
echo "Then open a PR: feat/web-only -> main (after the Buildfyio project is connected)."
