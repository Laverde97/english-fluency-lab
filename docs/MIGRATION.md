# From Latent Frontiers to an independent site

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

- **Both sites open at once** behave like two tabs: attempts are merged by unique id.
- **Going back** means opening the earlier address. It reads the same data.
- **Deleting progress** in one site deletes it in both. The confirmation says so.

### Safeguards

1. **Safety copy.** Before its first use, this site keeps one raw copy of every profile in `efl-premigration`. It is never overwritten. If the browser has no space, the course says so and continues.
2. **Download and restore**, in Settings. Restoring first saves the current progress; if that isn't possible, nothing changes.
3. **List of profiles.** It is read again before each change. If an old tab drops a profile from the list, the profile is recovered with its progress, under a provisional name.
4. **Frozen format.** The earlier application sets aside any progress with a version above 3 and starts from zero. So `STATE_VERSION` must stay at 3 while that application is online, and for as long as old tabs may be open. A test enforces it.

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
| This site fails | The earlier address still works, with the same progress |
| A new version has a fault | Revert the commit on `main`; the site is published again in minutes |
| A learner wants the earlier progress | Settings → Copy of your earlier progress |

The earlier site stays unchanged until the author approves a redirect. That redirect will keep the parameters of each link, and the old application files will remain for a time.
