# Contributing

Thank you for your interest. You can write in Spanish or English.

## The help we need most

**Review by qualified English teachers.** No part of the course has been reviewed yet. One week, one exam or one level already helps: open a [teacher review](https://github.com/Laverde97/english-fluency-lab/issues/new?template=teacher-review.yml). Reviews are recorded with the reviewer's name only if they agree.

**Mistakes in the content.** [Report them](https://github.com/Laverde97/english-fluency-lab/issues/new?template=content-error.yml) with the lesson and the question.

**Real devices.** Tell us if the sound, the microphone or a video fails, with your device and browser.

## Changes to the code or the content

Open an issue first if the change is large. Then:

1. Fork the repository, create a branch and run `npm ci`.
2. Make one change per pull request.
3. For content, edit `content/` and run `npm run content`. The format is in [content/FORMAT.md](content/FORMAT.md).
4. Run `npm test`, and the browser tests for the part you changed: `npm run test:e2e -- lessons`.
5. Explain what changes for the learner.

## Rules that protect learners

- **Never change the id** of a lesson, step, word, scene or exam. Saved progress refers to them.
- **Don't change the format of the progress** (`STATE_VERSION`). [MIGRATION.md](docs/MIGRATION.md) explains why it is frozen.
- Keep automatic, self-assessed and self-reported results apart.
- Don't add trackers, advertising or requests to other servers.
- Text for learners must work without colour or sound alone, with the keyboard, and at 320 px width.

## Content

- Write original material. Never paste transcripts, subtitles or text from a publisher.
- Accept valid American and British variants.
- Spanish support should sound natural in Latin America.
- Don't claim a level, a certification or a result that hasn't been demonstrated.
- Say in the pull request if you used AI tools, and what you checked yourself.

## Licences of your contribution

Contributions to the software are offered under the [MIT License](LICENSE), and contributions to the content under [CC BY-NC-SA 4.0](LICENSE-CONTENT.txt).
