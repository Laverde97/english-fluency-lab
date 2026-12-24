# Security

## Report a problem

Please don't open a public issue. Use [private vulnerability reporting](https://github.com/Laverde97/english-fluency-lab/security/advisories/new) on GitHub. Say what you found, how to reproduce it and what it affects. Never include another person's data.

This is a project of one person. You can expect a first answer within about two weeks, and credit in the notes of the fix if you want it.

## Supported versions

Only the version published at <https://laverde97.github.io/english-fluency-lab/> receives fixes.

## What to know

- The website is static. It has no server, no database in use and no accounts.
- Progress and recordings stay in the learner's browser. Anyone who uses the same browser can see them.
- All sites under `laverde97.github.io` share one browser origin, so a script on another site of that address could read this storage. That matters if you report cross-site scripting.
- Optional accounts exist in the code and are switched off. Their database rules are tested locally, but no security review has approved them for real use.
- The repository must contain no secrets. `tools/check-outgoing.mjs` checks every commit before publication.
