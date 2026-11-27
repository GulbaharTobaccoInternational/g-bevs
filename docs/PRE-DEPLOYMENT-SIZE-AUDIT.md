# G-Bevs pre-deployment size audit

6 November 2026

## Size before and after

The working project folder shrank by **1,066.57 MiB (52.22%)**. Its complete proposed Git snapshot shrank by **584.62 MiB (94.71%)**. The sibling archive holds the relocated files, so the folder measurements describe the application directory.

| Measure                                         |                     Before |                      After |
| ----------------------------------------------- | -------------------------: | -------------------------: |
| Local `sippy-homepage` folder, file bytes       |               2,042.43 MiB |                 975.86 MiB |
| Local folder, allocated disk space              |               2,080.79 MiB |               1,004.93 MiB |
| Actual Git index                                | 88.71 MiB across 205 files | 12.24 MiB across 134 files |
| Complete proposed Git snapshot                  |                 617.30 MiB |                  32.68 MiB |
| Entire `.next` tree                             |                 457.60 MiB |                  19.37 MiB |
| Compiled production output                      |                  18.59 MiB |                  18.59 MiB |
| Installed dependencies                          |                 442.72 MiB |                 398.20 MiB |
| `public/assets`                                 |                  27.45 MiB |                  27.44 MiB |
| Estimated deployment source                     |                          — | 29.54 MiB across 196 files |
| Estimated runtime files, including public files |                 107.82 MiB |                 107.82 MiB |

The Git index includes the staged optimization files and archive removals. The complete snapshot also includes the preceding local website work. It was measured using a temporary index and object directory. The runtime estimate counts the union of the local production output, Next.js traced files and `public`. The figures are uncompressed and platform specific. [Before measurements](../../sippy-homepage-archive/verification-2026-11-06/before.json) · [After measurements](../../sippy-homepage-archive/verification-2026-11-06/after.json)

The largest removable groups were review images at 454.70 MiB, artwork masters at 129.88 MiB, and Next.js development and build caches at 438.36 MiB. The existing Git objects account for about 423 MiB, and the private CMS data and backups account for about 102 MiB.

## Largest 20 local files before optimization

|   MiB | File                                                                        |
| ----: | --------------------------------------------------------------------------- |
| 92.00 | `.next/dev/cache/turbopack/v16.3.8-b0fad0d4/00000119.sst`                   |
| 84.81 | `node_modules/@next/swc-darwin-arm64/next-swc.darwin-arm64.node`            |
| 63.09 | `.next/dev/cache/turbopack/v16.3.8-b0fad0d4/00000120.sst`                   |
| 44.89 | `.next/cache/turbopack/v16.3.8-b0fad0d4/00000169.sst`                       |
| 43.46 | `node_modules/ffmpeg-static/ffmpeg`                                         |
| 30.67 | `.next/cache/turbopack/v16.3.8-b0fad0d4/00000170.sst`                       |
| 17.39 | `node_modules/@img/sharp-libvips-darwin-arm64/lib/libvips-cpp.8.18.7.dylib` |
| 16.00 | `.data/postgres-before-reconstruction/pg_wal/000000010000000000000001`      |
| 16.00 | `.data/postgres/pg_wal/000000010000000000000002`                            |
| 16.00 | `.data/postgres/pg_wal/000000010000000000000003`                            |
| 12.49 | `.next/cache/turbopack/v16.3.8-b0fad0d4/00000005.sst`                       |
| 10.10 | `node_modules/@esbuild/darwin-arm64/bin/esbuild`                            |
| 10.10 | `node_modules/esbuild/bin/esbuild`                                          |
| 10.01 | `node_modules/@electric-sql/pglite/dist/pglite.wasm`                        |
|  9.04 | `.git/objects/51/ae6a9865b37c3ff27cc6d45ecdd470d599df61`                    |
|  9.04 | `source-assets/landscape.png`                                               |
|  8.69 | `node_modules/typescript/lib/typescript.js`                                 |
|  6.11 | `.next/dev/cache/turbopack/v16.3.8-b0fad0d4/00000017.sst`                   |
|  5.96 | `node_modules/@electric-sql/pglite/dist/pglite.data`                        |
|  5.93 | `node_modules/typescript/lib/_tsc.js`                                       |

The before measurements also list the largest 20 Git candidates, tracked files and public assets. `source-assets/landscape.png` was the largest source candidate at 9.04 MiB. The largest public asset was the lower Sippy splash at 0.71 MiB.

## Files relocated or excluded

- **Artwork and review outputs.** The sibling `sippy-homepage-archive` holds 127 artwork-master files and 2,072 review files at their original relative paths. All 2,199 moved files passed SHA-256 verification. The archive includes 11 byte-identical review groups, such as repeated mobile captures and the duplicate PDF panel. The original supplied recordings already live in a sibling source directory. The Sippy branch animation stays in `public`. [Archive manifest](../../sippy-homepage-archive/moved-files.json)
- **Git exclusions.** The 73 previously tracked archive paths are staged for removal. The ignore rules cover installed dependencies, builds, caches, test screenshots, temporary recordings and output, private environment files, CMS storage and backups. `.env.example`, the dependency lockfile, migrations, fonts and seed translations are included in the prepared Git snapshot.
- **Build caches and dependencies.** The former build tree and 19 installed packages used only by the unused `ffmpeg-static` development dependency were archived. The manifest and lockfile omit that dependency. Every retained package kept its version. The clean build regenerated its production output. A future build can recreate the compiler cache under `.next`.
- **Artwork regeneration.** The asset script checks the original source directory and then the sibling archive. Set `GBEVS_SOURCE_ASSETS` to use an alternate folder. The archive fallback was exercised in a separate fixture.
- **Vercel source.** The deployment allowlist includes code, package manifests, public files, the SQL migration and the required `docs/translations/translations.json` seed bundle. Local databases, backups, environment files, review media, source masters, tests and build caches are excluded from that source package. [Deployment file list](../../sippy-homepage-archive/verification-2026-11-06/deployment-files.json) · [Vercel ignore rules](https://vercel.com/docs/deployments/vercel-ignore)

## Image quality and CMS verification

The asset review covered Sippy, Chillup, Milano and the group landing artwork. The audit found no byte or decoded-pixel duplicates among the public images. Older derivatives such as the former wide backgrounds still appear in the CMS library, so their URLs remain available.

Twenty-nine larger or losslessly encoded WebPs were tested. The high-resolution Sippy pink splash was the only smaller candidate with matching decoded pixels. It went from **599,204 to 591,794 bytes** while retaining 3840 × 1102 dimensions and exact RGBA pixels. All 99 WebP files passed pixel, dimension and transparency comparisons. The original splash encoding is in the archive. [Before and after splash](../../sippy-homepage-archive/verification-2026-11-06/pink-splash-before-after.png)

| Verification                    | Result                                                                                                                                                                                                        |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript and production build | Passed in the optimized working project                                                                                                                                                                       |
| Deployment source build         | Clean `npm ci` and build passed using the allowlisted files                                                                                                                                                   |
| Fresh database                  | All 45 localized public pages served successfully from the isolated source build                                                                                                                              |
| Live CMS and HTTP               | All 49 smoke routes passed, including authentication, CSRF, protected previews and unpublished routes                                                                                                         |
| CMS persistence                 | The existing 84 language editions and 60 publication references matched their pre-restart content fingerprint                                                                                                 |
| CMS tests                       | 15 passed, covering publishing, rollback, image uploads, font coverage and access controls                                                                                                                    |
| Public media                    | All 102 artwork/video URLs and 17 bundled font URLs returned their expected file bytes                                                                                                                        |
| Browser comparison              | Eight pages compared before and after at 1920px and 390px across English, Dari and Pashto. Layout geometry matched and images loaded. Moving fruit, video frames and animated text can vary between captures. |
| Authenticated preview           | Pashto Guava Nectar opened in the 390px CMS preview with its original heading                                                                                                                                 |

[Desktop comparison](../../sippy-homepage-archive/verification-2026-11-06/page-comparison-1920-1.jpg) · [Phone comparison](../../sippy-homepage-archive/verification-2026-11-06/page-comparison-390-1.jpg) · [CMS preview](../../sippy-homepage-archive/verification-2026-11-06/cms-mobile-preview.png)

## Pre-push notes

Vercel CLI and project linking are unavailable in this workspace. The source estimate and clean build are local checks of the deployment allowlist. [Vercel CLI reference](https://vercel.com/docs/cli/deploy)

The existing Git history and local checkpoint are preserved. The simulated initial transfer of the prepared development snapshot and its ancestors is about **104.54 MiB packed**. The local checkpoint contains a separate, larger set of historical blobs. GitHub remote configuration is still pending.

The source package carries the CMS seed and migration. Deploying the existing local CMS state requires a separate data and media migration to persistent hosting storage. [CMS architecture](ARCHITECTURE.md)
