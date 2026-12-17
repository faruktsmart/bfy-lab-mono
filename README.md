# bfy-lab-mono
Buildfyio test monorepo (17 Dec 2026). Covers: PR previews + PR comment, skip unchanged apps,
DB copy per preview, multi-app previews, hosted CI, buildfy.json routing, submodule, Git LFS,
Next.js ISR + middleware + next/image.

## Setup (Faruk)
1. Unzip, `cd bfy-lab-mono`, run `./setup.sh` (needs git + git-lfs).
2. Create an empty GitHub repo `bfy-lab-mono`, then:
   `git remote add origin git@github.com:<owner>/bfy-lab-mono.git && git push -u origin main feat/web-only`
3. In Buildfyio create a project from this repo (slug `bfy-lab-mono`, root `apps/web`, Next.js).
4. Tell Claude; Claude adds the `api` app (root `apps/api`), Postgres with preview branches,
   "build every app in previews", then you open the PR `feat/web-only -> main`.

## What gets checked
- C1: preview URL per PR + PR comment + commit status; `api` skipped (only web changed)
- C2: preview gets its own Postgres copy (`/db?note=x` on preview does not change production)
- C3: both apps in preview when previewAllApps is on
- C4: CI jobs `buildfyio/web`, `buildfyio/api`; submodule `vendor/hello`, LFS `assets/big.bin` (2 MiB)
- buildfy.json: `/old-path` 308, `/api-proxy/*` rewrite, `X-Lab-Header`
- B11: `/isr` revalidates every 30 s, `/protected` redirects without cookie, `/_next/image` for `/lab.png`
