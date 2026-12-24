# Quality checks

## Automatic

| Check | Command | What it covers |
|---|---|---|
| Content | `npm run validate` | Every lesson, exercise, answer key, video, exam and reference; limits on answer-length clues |
| Sources | `npm run content`, then no difference in `data/` | The published files come from the sources |
| Unit | `npm run test:unit` | State, merging, review, scoring, plan, recommendations, safety copy, texts in both languages |
| Database | `npm run test:db` | Access rules of the future accounts, on a local PostgreSQL |
| Website | `npm run build && npm run check:site` | Only public files, internal links, no draft or credential, links between documents |
| Browser | `npm run test:e2e` | Lessons, exams, videos, recording, profiles, export and import, languages, phone width, keyboard, automatic accessibility |
| Sessions | `npm run test:sessions` | The 156 sessions, step by step, at two widths |
| Two addresses | `EFL_OLD_SITE=<build of Latent Frontiers> npm run test:e2e -- two-sites` | The earlier and the new application on one origin |
| Before publishing | `node tools/check-outgoing.mjs` | Every commit: private files, credentials, personal data, licences |

Speech, microphone, recognition and videos are simulated in these tests. They only use Chromium.

## Manual, still pending

Simulations don't replace a person. Nobody has completed this list on the new website yet:

- [ ] Sound on a computer and a phone: a lesson, a dialogue and an exam recording
- [ ] Microphone: permission, recording and playback, iPhone included
- [ ] One VOA video and one TED talk, listened to from start to end
- [ ] Speech recognition with a Latin American accent
- [ ] Safari and Firefox
- [ ] A screen reader (NVDA or VoiceOver), and 200 % zoom
- [ ] Progress from the earlier address appears in the same browser
- [ ] Review of the content by a qualified teacher
