# English Fluency Lab: the A1–C1 course

**Status:** Beta 1.0, experimental and **pending review by a teacher**; every
screen says so. The history of each week is in [COURSE_LEDGER.md](COURSE_LEDGER.md)
and the source format in [`content/FORMAT.md`](../content/FORMAT.md).

## Open it

```bash
npm start      # http://127.0.0.1:4173/english-fluency-lab/
```

It serves the working tree, with no build. Progress stays in that browser; a
different address or port has its own, empty progress.

## What the course contains

| Level | Weeks | Core lessons | Challenges | Practice videos | Exam |
|---|---|---|---|---|---|
| A1 | 1–4 | 20 | 4 | 4 (VOA Learning English) | forms A and B |
| A2 | 5–8 | 20 | 4 | 4 (VOA Learning English) | forms A and B |
| B1 | 9–14 | 30 | 6 | 6 (TED) | forms A and B |
| B2 | 15–20 | 30 | 6 | 6 (TED) | forms A and B |
| C1 | 21–26 | 30 | 6 | 6 (TED) | forms A and B |

Each exam form also has its own video, never used in practice: 36 distinct
videos in all.

## A study session

1. **Today** answers "What should I practise today?" for 15, 30 or 60 minutes:
   today's review cards, recent mistakes, the next lesson or challenge, a real video and
   speaking.
2. The learner chooses a start level by hand or after the diagnostic. A weekly
   challenge passed first marks that week as *demonstrated*; its lessons are not
   counted as completed.
3. **My mistakes** brings back missed questions. Repairing one never changes the
   score of the lesson.
4. A real video has five phases: watch, understand, repeat, speak, remember.
   Nothing is requested from the publisher before the learner presses the button.

## Audio

- "Test audio" checks the tone, a media file, the voice and an official video,
  each with help in Spanish, a retry and a direct link.
- Speech that fails or never starts is reported on screen.
- "I can't hear it" records an item as **not assessed**: never as a mistake, and
  never as a point.

Keep three kinds of evidence apart: tests with simulated speech, events of a real
player, and a person who confirms the sound. A player that advances doesn't
prove that anybody heard it.

## Scoring

| Source | How it is produced |
|---|---|
| Automatic | objective questions |
| Mechanical | form of a text: words, required elements, capital letters |
| Self-rated | rubrics for writing and speaking, 1–4 |
| Self-reported | results of external tests, never verified |

They are always shown apart. Thresholds: 3 of 4 per diagnostic block, 60 % in
each objective part, 2.5 of 4 in the self-rating. All are experimental, and every
result is indicative: it is not a certificate or an official level.

- **Exam mode:** one locked answer per question; solutions appear when the part
  is finished. Results are stored under `center:exam:<id>@locked`. Attempts from
  the earlier mode, which allowed a second try, keep their score and their key.
- **Incomplete:** an exam with unavailable audio or video never reaches the
  level and never becomes the best result.
- **Practice mode:** retries and explanations, and no exam result.
- Missed questions link to a lesson, and the result offers the other form.

## Sources and rights

- VOA states that its Learning English material is in the public domain, except
  agency content. TED talks are shown only in TED's own player.
- No video, transcript, subtitle or quotation is stored. Questions carry an
  evidence reference to the part of the source, not a timestamp.
- Questions were checked against the exact edition through captions and picture
  ([audit/VIDEO_VERIFICATION.md](audit/VIDEO_VERIFICATION.md)). A person still
  has to confirm the sound and VOA's embedded player.
- An accent is stated only when the source documents it.
- BBC pages exclude AI agents and the British Council refuses automated access.
  Neither is used.

## Correct or review one item

1. Watch, listen to and read the item in the local server.
2. Correct its source in `content/` (or in `data/` if it is written by hand) and
   run `npm run content`.
3. If a qualified teacher reviewed it, set `review.status` to the real result,
   with the reviewer and the date.
4. Run the checks below. Never change the id of a lesson, exercise, word or video:
   learners' progress refers to it.

## Checks

```bash
npm test                       # content, unit and database tests
npm run build && npm run check:site
npm run test:e2e               # browser tests, with simulated speech and microphone
npm run test:sessions          # every session step by step (needs npm start)
node tests/simulate-reviews.mjs        # review load over 26 weeks
node tests/live-video.mjs <scene id>   # real publishers' players; uses the internet
```

What was checked, corrected and left open: [audit/FINDINGS.md](audit/FINDINGS.md).
