<p align="center"><img src="assets/favicon.svg" width="72" alt=""></p>
<h1 align="center">English Fluency Lab</h1>
<p align="center"><strong>A free, interactive English course for Spanish speakers, from A1 to C1</strong><br>
<em>Listen more. Speak every day. Think in English. Communicate confidently.</em></p>

<p align="center">
<a href="https://github.com/Laverde97/english-fluency-lab/releases"><img src="https://img.shields.io/github/v/release/Laverde97/english-fluency-lab?include_prereleases&label=release&color=8a4b00" alt="Latest release"></a>
<a href="https://github.com/Laverde97/english-fluency-lab/actions/workflows/ci.yml"><img src="https://github.com/Laverde97/english-fluency-lab/actions/workflows/ci.yml/badge.svg" alt="Tests"></a>
<a href="https://github.com/Laverde97/english-fluency-lab/actions/workflows/pages.yml"><img src="https://github.com/Laverde97/english-fluency-lab/actions/workflows/pages.yml/badge.svg" alt="Website"></a>
<a href="LICENSE"><img src="https://img.shields.io/badge/software-MIT-0B6E69" alt="Software: MIT"></a>
<a href="LICENSE-CONTENT.txt"><img src="https://img.shields.io/badge/content-CC%20BY--NC--SA%204.0-0B6E69" alt="Content: CC BY-NC-SA 4.0"></a>
</p>

<h3 align="center"><a href="https://laverde97.github.io/english-fluency-lab/">Open the course →</a></h3>

![The front page of English Fluency Lab, with the path from A1 to C1](docs/images/home.png)

> [!IMPORTANT]
> **Experimental educational beta.** The content was written with the assistance of artificial intelligence, and no qualified teacher has reviewed it yet. The course is not certified, its exams have no official value, and there is no evidence yet from real students.

## Overview

English Fluency Lab runs in the browser, with no installation and no account. It orders 130 lessons in 26 weeks, gives priority to speaking and listening, and brings words and mistakes back over time. Progress stays on the learner's device.

**Why it exists.** Many Spanish speakers in Latin America study English for years and still find it hard to speak. Good courses that make learners speak from the first day, explain their mistakes in Spanish and cost nothing are scarce. This project explores how far a carefully tested, open website can go.

**Who it is for.** Spanish-speaking adults and young people who study on their own, from complete beginners to advanced learners who need English for study or work. Teachers can reuse and adapt the material under its licence.

## Main features

| | |
|---|---|
| **Structured path** | 130 lessons and 26 weekly communication challenges |
| **Today** | A plan of 15, 30 or 60 minutes: review, recent mistakes, the next lesson and speaking |
| **Cinema English** | 26 official videos for practice, from VOA Learning English and TED, and four original scenes |
| **Speaking Studio** | Recording, comparison with a model, shadowing and branching dialogues |
| **Listening Lab** | Line-by-line listening, speed control and dictation |
| **Vocabulary and pronunciation** | 1,070 items with spaced review |
| **Reading and writing** | Graded texts, and writing with rule-based feedback |
| **Assessment Center** | An adaptive diagnostic and five exams with two forms each |
| **My progress** | Results by skill, with their source always visible |
| **Two languages** | Interface in Spanish and English; Spanish support can be switched off |

<table>
<tr>
<td width="50%"><img src="docs/images/lesson.png" alt="A lesson, with its goal and steps"></td>
<td width="50%"><img src="docs/images/exams.png" alt="The Assessment Center"></td>
</tr>
<tr>
<td align="center">A lesson: one goal, short steps</td>
<td align="center">The Assessment Center</td>
</tr>
</table>

<p align="center"><img src="docs/images/phone.png" width="720" alt="The front page, a lesson and the progress screen on a phone"></p>

## The path

| Level | Weeks | Lessons | Challenges | Focus |
|---|---|---|---|---|
| A1 | 1–4 | 20 | 4 | Introductions, routines, family, places, shopping |
| A2 | 5–8 | 20 | 4 | Past and future, travel, appointments, experiences |
| B1 | 9–14 | 30 | 6 | Conversation, storytelling, work and studies, short talks |
| B2 | 15–20 | 30 | 6 | Argument, meetings, negotiation, science and technology |
| C1 | 21–26 | 30 | 6 | Nuance, lectures, critical reading, synthesis |

The levels follow the descriptors of the Common European Framework of Reference (CEFR). That alignment is a [documented judgement](docs/audit/CEFR_ALIGNMENT.md) made during development, not an accreditation. The 26 weeks order the material; they don't promise a level.

**Academic and professional English.** B1 and B2 include job interviews, meetings, presentations, negotiation and professional email. C1 adds lectures, academic presentations, critical reading, synthesis and the discussion of research.

## How it teaches

**Method.** Each lesson has one observable goal ("I can…") and ends with a use of it in a new situation. Learners answer before they see the solution, and every mistake is explained. A Latin American accent is never penalised: the aim is to be understood.

**Adaptive learning.** Recommendations follow visible rules, not a hidden model: due reviews, unfinished work, weak skills and the next step of the path. Learners can start at any level, by hand or after the diagnostic.

**Spaced repetition.** An adapted SM-2 scheduler returns each word after growing intervals. A daily limit protects short sessions, and difficult words come first. The review load was [simulated](docs/audit/REVIEW_LOAD.md) for 26 weeks; a simulation is not evidence of learning.

**Learning analytics.** The learner sees practice time, attempts and results by skill. Automatic, self-assessed and self-reported results are never mixed. All of it is computed on the device, and nothing is sent anywhere.

**Assessment.** Exams lock each answer and cover reading, listening, grammar, vocabulary, writing and speaking. Writing and speaking are self-assessed with rubrics. If a sound or a video fails, the item is "not assessed". The pass marks are experimental and have no psychometric study behind them.

## Architecture

The site is static: plain HTML, CSS and JavaScript modules, with no framework and no bundler. Content is JSON, generated from plain-text sources and validated by the same rules in the browser and in the tests.

```
index.html, about.html…   pages
app/                      application: core (logic), audio, ui, account (switched off)
assets/                   identity, base styles and language button
content/ → data/          sources of the course → what the site reads
tests/                    unit, database and browser tests
tools/                    build, content compiler and publication checks
docs/                     documentation, audit and migration
```

More in [ARCHITECTURE.md](docs/ARCHITECTURE.md) and [PROJECT_SUMMARY.md](docs/PROJECT_SUMMARY.md), which lists every lesson.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or later. The course itself needs no packages; the tests do.

```bash
git clone https://github.com/Laverde97/english-fluency-lab.git
cd english-fluency-lab
npm start          # http://127.0.0.1:4173/english-fluency-lab/
```

## Tests

```bash
npm ci
npx playwright install chromium
npm test                                  # content, unit and database tests
npm run build && npm run check:site       # the website that would be published
npm run test:e2e                          # browser tests
```

| Check, 2026-12-24 | Result |
|---|---|
| Browser tests, six of them with the earlier version of the site open too | 320 of 320 |
| Unit tests | 146 of 146 |
| Database access rules, on a local PostgreSQL | 18 of 18 |
| The 156 sessions (lessons, challenges and reviews), step by step at two widths | 876 steps, no problems |
| Content rules | 2,979 automatically corrected exercises, no errors |

The browser tests simulate speech, the microphone and the videos, and run only in Chromium. They show that the software behaves as designed. They don't show that a person hears the audio well: that check is [manual](docs/QA_CHECKLIST.md) and still pending.

## Privacy

No account, no advertising, no analytics. Progress and recordings stay in the browser. Videos connect to their publisher only when the learner presses the button. Some browser voices and speech recognition may use online services of the browser's vendor, and the application says so. See the [privacy page](https://laverde97.github.io/english-fluency-lab/privacy.html).

## Known limitations

- No teacher or examiner has reviewed the content, the levels or the exams.
- There are no results from real students.
- Except in the videos, the voices are synthetic, and their quality depends on the device.
- Speaking and writing are self-assessed, and there is no live partner.
- Nobody has checked the sound, VOA's player or Safari on real devices yet.
- C1 vocabulary returns little in later weeks, and pronunciation practice is thin after A1.

Findings and open questions: [docs/audit/FINDINGS.md](docs/audit/FINDINGS.md).

## Roadmap

Next versions explore optional accounts with synchronised progress, and later AI-assisted conversation and new academic and professional paths. None of this exists yet: see [ROADMAP.md](ROADMAP.md).

## Contributing

Reviews by qualified English teachers are the most valuable help. You can also [report a mistake](https://github.com/Laverde97/english-fluency-lab/issues/new?template=content-error.yml) in Spanish or English. Read [CONTRIBUTING.md](CONTRIBUTING.md), the [code of conduct](CODE_OF_CONDUCT.md) and, for security problems, [SECURITY.md](SECURITY.md).

## Licences and credit

| Part | Licence |
|---|---|
| Software | [MIT](LICENSE) |
| Original educational content | [CC BY-NC-SA 4.0](LICENSE-CONTENT.txt) |
| VOA, TED and other third-party material | Its owners' terms. The project stores no copy, and they don't endorse it |

**Suggested credit:** "English Fluency Lab" by Juan Sebastián Laverde Chunza, CC BY-NC-SA 4.0. To cite the project, see [CITATION.cff](CITATION.cff).

## Author

**Juan Sebastián Laverde Chunza**, founder and developer of English Fluency Lab.
Academic website: [Latent Frontiers](https://laverde97.github.io/latent-frontiers/), where the course began.
