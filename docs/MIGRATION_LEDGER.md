# Migration ledger

Source: `Laverde97/latent-frontiers`, tag `efl-v1.0.0-beta.1` (`ac30d81`). Started, published and closed on 2026-12-24. The plan and the safeguards are in [MIGRATION.md](MIGRATION.md).

| Stage | State | Evidence |
|---|---|---|
| 1. Backup | Done | Verified Git bundle and a copy of the published site, outside both repositories |
| 2. Clean copy | Done | Taken from the public tag, without the earlier history. `data/` has the same Git identifier as the original; the sources regenerate it with no difference |
| 3. Independent website | Done | 337 files, 255 internal references checked; no request to the earlier site; works under another base path |
| 4. Progress | Done | The real earlier application and this one on one origin: progress, profiles and recordings available, simultaneous work merged, copy and restore |
| 5. Documentation | Done | Relative links checked |
| 6. Local verification | Done | 320 browser, 146 unit and 18 database tests; 156 sessions and 876 steps |
| 7. Publication | Done | Website, 335 of 335 files identical to the commit; 23 screens, five exams and the shared progress checked on the real address; pre-release [v1.0.0-beta.1](https://github.com/Laverde97/english-fluency-lab/releases/tag/v1.0.0-beta.1) |
| 8. Project card and menu link on the earlier site | Done | [Pull request 23](https://github.com/Laverde97/latent-frontiers/pull/23), `a934a7d` |
| 9. Redirect from the earlier address | Done | [Pull request 24](https://github.com/Laverde97/latent-frontiers/pull/24), `f68f708`. On the real address: 204 of 204 earlier links open the same screen (every screen, 156 lessons, 30 scenes) with no loop; progress, two profiles, review history and a recording unchanged; the 323 earlier application and content files identical |

**State: complete.** English Fluency Lab is developed, tested and published only from this repository. What is still pending is outside the migration: review by a teacher, and the removal of the old files from the earlier site.

## Found and corrected on the way

| Problem | Correction |
|---|---|
| Two tabs could overwrite each other's list of profiles | The list is read before each change; missing profiles are recovered |
| An import, reset or restore was mixed with the old progress if another tab was writing (53 to 56 of 60 forced attempts) | Confirmed under the shared lock: 0 of 60, also with the earlier application |
| New palette: low contrast in a pressed audio button and in links that look like buttons | Colours corrected |

## Left out on purpose

Drafts, private pilots, transcripts, local configuration, private review files, tools that only served the earlier site, and everything else in that repository.

## Resume

```bash
git clone https://github.com/Laverde97/english-fluency-lab.git && cd english-fluency-lab
npm ci && npm test && npm run build && npm run check:site
```
