# Architecture

## In short

English Fluency Lab is a static website. The browser loads JavaScript modules and JSON files directly; there is no framework, bundler or server. `tools/build-site.mjs` only copies the public files to `_site/` and writes the sitemap.

```mermaid
flowchart LR
  S[content/*.txt] -->|build-content| D[data/*.json]
  D --> C[core: rules and state]
  C <--> L[(Browser storage)]
  C --> V[ui: screens]
  A[audio: voices, recorder] --> V
  P[VOA, TED and YouTube players] -.->|when the learner asks| V
```

## Folders

| Folder | Content |
|---|---|
| `app/main.js` | Start, routes, shared context |
| `app/i18n.js` | Interface texts, Spanish and English |
| `app/core/` | Pure logic, tested without a browser: state, spaced review, scoring, daily plan, recommendations, merging, validation of content |
| `app/audio/` | Browser voices, recorder, stored recordings, speech recognition |
| `app/ui/` | Components and screens |
| `app/account/` | Optional accounts. Switched off: `config.js` has no address or key |
| `app/vendor/` | supabase-js, with its licence. Loaded only if accounts are configured |
| `assets/` | Identity, base styles, language button |
| `content/` | Sources of the course ([format](../content/FORMAT.md)) |
| `data/` | What the site reads. Generated, except the files listed in the format guide |
| `supabase/` | Database migration for future accounts. Never applied by any script here |

## Decisions

- **Addresses use the query string**, for example `?view=lesson&id=w05-l1`. The earlier address redirects here with the same parameters, so these names must not change.
- **Relative paths** from each module, so the site works under any folder.
- **The same validation** runs in the browser and in the tests (`app/core/content.js`).
- **Text is inserted as text**, never as HTML, and a test enforces it.
- **Third-party players load on demand.** Before the learner presses the button, nothing is requested.

## Learner's progress

One document per profile in `localStorage`, version 3.

| Key | Content |
|---|---|
| `efl-progress`, `efl-progress:<profile>` | Progress of the default profile and of the others |
| `efl-profiles` | List of profiles and the active one |
| `efl-epoch:<key>` | Changes when progress is replaced, so that open tabs adopt it |
| `efl-premigration` | The safety copy made before the first use of this site |
| `efl-progress-backup:<profile>:<date>` | What there was before a restore |
| `efl-lang` | Language of the interface |

Recordings are kept only if the learner chooses so, in the IndexedDB database `efl-recordings`.

**Several tabs.** Each write reads the stored document, merges and writes inside a Web Lock. Every attempt has a unique id and every page load its own counter, so a merge never loses or repeats an attempt.

**Frozen format.** See [MIGRATION.md](MIGRATION.md).

## Evidence

Each result carries its source: `auto` (corrected by the program), `asr` (speech recognition, which only transcribes), `self` (self-assessment) or `pending`. Screens never add them together.

## Accounts, for the future

The code includes sign-in by email, synchronisation and row-level security, tested against a local PostgreSQL and a simulated service. To activate them, the project needs a security and privacy review, and the new address in the list of allowed redirects ([setup](SUPABASE_SETUP.md)).

More detail, in Spanish: [DESIGN_NOTES.es.md](DESIGN_NOTES.es.md).
