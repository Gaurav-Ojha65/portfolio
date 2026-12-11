# Portfolio release isolation record

Verified December 9 and rechecked December 10, 2026 (India time). The only authorized write destination was the Portfolio checkout and its named GitHub branch.

## Filesystem and Git

- Native realpath, current directory and Git root agreed on `C:\Users\gaura\OneDrive\Desktop\Portfolio`. Both the absolute Git metadata path and common directory resolve to its own `.git`. The root and metadata are ordinary directories. OneDrive ancestors have Windows reparse attributes, but the resolved checkout is Portfolio. A recursive pre-write inventory found zero reparse entries under the checkout. The index contained no symlink or gitlink entries. Git listed one worktree, no superproject, no submodules and no alternate object database.
- Baseline was clean on `design/visual-first` at `9dd36d8545856069bee32ab8eb046f85e16f198d`. The release branch was created at that object. Fetch and push both resolve to `https://github.com/Gaurav-Ojha65/portfolio.git`. Only sample hooks were present. The local recovery branch `recovery/computational-core-a0cb264` points at `a0cb26482ccdf6665cd074571382c3d419086e84`.
- Reviewed package scripts, Vite config, hosting manifest, Netlify config and test destinations before writes. Build targets `dist`, tests use a loopback Vite server, temporary files, npm cache and bulk screenshots under `.cache`. A small set of release captures is in `docs/preview/v4-1-release`. Node modules were already available. Child process settings scoped temp/cache paths to this checkout. No persistent environment, credential or infrastructure change was made.
- Public project pages link to pinned GitHub source and selected project URLs. The audit read public source files. No protected application, production API, database, Render, Vercel or Neon resource was operated. No protected repository was staged, committed or pushed.

## Remote heads

Portfolio remote before branch publication (all SHA values are Git object IDs):

```text
485857a70ea0f152a5a8ce1a13745bf544adb9af design/cinematic-core
09109644d2f3eec035adefc9a12c2be3edd79ebc design/cinematic-enhancement
919de329851f64f6bd65c5f01f4a1c56b5b294a7 design/cinematic-hero
a2d0e62bfb16ce3df420ca4cff1c5945b2865d02 design/cinematic-laboratory
792b7518a3b7f1d3eabfbf49966b5044132bbdab design/engineering-museum
59e29b5b7700a938693e17d0830d709748bf569c design/living-intelligence
5faf19823840aa2f5db21f9af12f1d58073d74b0 design/photographic-relief-portfolio
9dd36d8545856069bee32ab8eb046f85e16f198d design/visual-first
04593a484dfee2df5a425568f8983563b8e83ac4 main
7f811cdd77890c0fa44d2a95736b796178b29653 release/final-review
```

CivicResolveAI remote before and after implementation, from read-only `git ls-remote --heads`. All eight name/object pairs matched. Git’s OpenSSL backend verified the final TLS connection after a Windows trust-store error.

```text
63e1fd73ca6d452635cda849185659bb6136b8f1 deploy/free-render-vercel-neon
5af5a9c13135ce5d84ddf34c23dfc88e11b4d502 docs/premium-github-showcase
f771192120635598e5b1643d65b78eec7b83faed feat/civicassist-ai
67d185ca788d2711be4f157750c4db308d72bee3 feat/civicresolve-dashboard-redesign
1590ac7f2d1bc5355de0a2a34fd5da1ffb9f8d2d feat/product-experience-redesign
1d745d35aa1332fea68f5e4e42655c401a007440 fix/demo-seeder-persistence
0a8a1dc5a87c2c2f208df6e3405b311160b837fc main
e283283b3fb1ccff62938f378ce08428cff06558 sprint1/engineering-audit-stabilization
```

## Protected workspace comparison

`GrievanceGPT` is a parent directory, not itself a checkout. Used read-only Git commands against the named nested checkouts, with optional locks and fsmonitor disabled. Did not inspect private files, backups, credentials or the contents of local modifications.

| Checkout | Before | After implementation |
|---|---|---|
| CivicResolveAI | `deploy/free-render-vercel-neon` at `63e1fd7`. LoginPage.tsx modified; run_platform.py and run_supervisor.py untracked. | **Different local state.** `feat/civicresolve-v2-placement` at `0a8a1dc`. Git reported a modified .gitignore and untracked V2 documentation, NLP experiment/test files and the two run scripts. No change to this checkout was made by the review. The actor responsible for the difference is unknown. |
| CivicResolveAI-civicassist | Clean, `feat/civicassist-ai` at `f771192120635598e5b1643d65b78eec7b83faed`. | Same branch, HEAD and clean status. |

These observations cover Git names, commits and reported local status. They are not file hashes of the protected tree, an infrastructure audit or proof about concurrent activity by other people or services.

## Portfolio changes

- Runtime: `src/Achievements.tsx`, `src/SpatialFigure.tsx`, `src/StackScene3D.tsx`, `src/core/coreSceneWebGL.ts`, `src/lab/labSceneWebGL.ts`, `src/PortfolioErrorBoundary.tsx`, `src/lazySafe.ts`, `src/main.tsx`.
- Distribution and checks: `public/licenses/three.txt`, `vite.config.ts`, `tests/content.mjs`, `tests/portfolio.mjs`, `tests/seo.mjs`.
- Review evidence: `HANDOVER.md`, this record, `docs/V4_1_FINAL_RELEASE_AUDIT.md`, and paired before/after captures under `docs/preview/v4-1-release/` for the desktop and mobile hero, projects, Core loss and Lab loss. The release commit’s file list is the exact manifest.
