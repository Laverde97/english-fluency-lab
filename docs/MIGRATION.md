# From Latent Frontiers to an independent site

**The migration is complete.** Since 2026-12-24, English Fluency Lab is an independent project, and its earlier address redirects here.

Until December 2026 the course was a section of the author's academic website. This repository starts from its public version, tag `efl-v1.0.0-beta.1` of `Laverde97/latent-frontiers` (commit `ac30d81`). That repository keeps the earlier history.

| | Earlier address | This site |
|---|---|---|
| Address | `laverde97.github.io/latent-frontiers/english/` | `laverde97.github.io/english-fluency-lab/` |
| Pages | Quarto | Plain HTML |
| Content | `english/data/` | `data/`, identical |
| Application | `english/app/` | `app/`, with the changes listed below |

**Proof that the content is the same.** Git gives equal folders the same identifier. Both commands print `dfa810f8757fcbba197b85246b0722c375f25a88`:

```bash
git rev-parse efl-v1.0.0-beta.1:english/data     # in latent-frontiers
git rev-parse v1.0.0-beta.1:data                 # here
```

## Learners' progress

Browsers store data by origin, and both addresses have the same one: `https://laverde97.github.io`. So progress, profiles, vocabulary, history and recordings are already available here, in the same browser and device. **Nothing is imported or copied into a second place, so nothing can be counted twice.**

- **A tab still open in the earlier application** behaves like a second tab of this site: attempts are merged by unique id. When it is reloaded, it opens the same screen here.
- **Deleting progress** deletes it for both applications, because the data are the same.

### Safeguards

1. **Safety copy.** Before its first use, this site keeps one raw copy of every profile in `efl-premigration`. It is never overwritten. If the browser has no space, the course says so and continues.
2. **Download and restore**, in Settings. Restoring first saves the current progress; if that isn't possible, nothing changes.
3. **List of profiles.** It is read again before each change. If an old tab drops a profile from the list, the profile is recovered with its progress, under a provisional name.
4. **Frozen format.** The earlier application sets aside any progress with a version above 3 and starts from zero. So `STATE_VERSION` must stay at 3 while that application's files are online, and for as long as old tabs may be open or the redirect may be undone. A test enforces it.

### Limits

- Progress doesn't travel between browsers or devices. Export it in Settings and import the file.
- Private windows and browsers that clear site data lose it, as before.
- Two tabs that change the list of profiles in the same instant can still collide. The recovery above repairs it at the next visit, but not the name.

## What changed in the application

- `core/safeguard.js` is new, and `core/profiles.js` reads the list before writing.
- The language has its own key, `efl-lang`. The first time, it takes the choice made on the academic website.
- `core/store.js` confirms an import, a reset or a restore under the shared lock. Before, a tab that was writing at the same moment could bring the old progress back.
- Colours and typefaces come from `assets/base.css`.
- The link to report a mistake opens this repository.
- Lessons, scoring, review and recommendations have not changed.

## Way back

| Situation | What to do |
|---|---|
| This site fails | Revert the redirect in `latent-frontiers` (see below). The earlier application comes back with the same progress |
| A new version has a fault | Revert the commit on `main`; the site is published again in minutes |
| A learner wants the earlier progress | Settings → Copy of your earlier progress |

## Redirect from the earlier address

Approved by the author and published on 2026-12-24.

| Earlier address | Now opens |
|---|---|
| `/latent-frontiers/english/` | `/english-fluency-lab/` |
| `/latent-frontiers/english/?view=lesson&id=w05-l1` | `/english-fluency-lab/?view=lesson&id=w05-l1` |
| `/latent-frontiers/english/licencias.html` | `/english-fluency-lab/licences.html` |

- **Links keep their parameters and anchor.** Lesson, scene and screen identifiers are the same in both applications.
- **No loops.** This site never sends anyone to the earlier address, and the redirect replaces the entry in the browser's history, so the back button works.
- **Without JavaScript** the earlier address opens the home page of this site. The course itself needs JavaScript.
- **The old files stay for a time:** `english/app/` and `english/data/` are still served there, for tabs that were open and for the way back.

**To undo it**, revert the merge of the redirect's pull request in `latent-frontiers`. Its website is published again in a few minutes, and nobody's progress changes. The earlier application still has the fault in imports and resets that is corrected here.

**Before removing the old files**, wait until open tabs are no longer likely, and keep the redirect pages.
