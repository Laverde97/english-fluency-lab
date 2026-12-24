# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [semantic versioning](https://semver.org/).

## [Unreleased]

### Changed

- The earlier address, `latent-frontiers/english/`, now redirects here and keeps the parameters of each link. Progress stays in the browser, as before.
- The pages about the project and privacy describe that redirect.

## [1.0.0-beta.1] – 2026-12-24

First version as an independent project. The course is the same as Beta 1.0 at its earlier address, `latent-frontiers/english/`: its content files are identical.

### Added

- An independent website, with its own identity, pages about the project, privacy and licences, and a page for unknown addresses.
- One safety copy of the progress made at the earlier address. It can be downloaded or restored in Settings.
- Automatic tests and publication from this repository.
- Documentation for contributors, teachers and developers.

### Changed

- The website no longer depends on Quarto or on the author's academic website.
- The language of the interface is saved separately from the one of the academic website.
- The confirmation before deleting progress says that both addresses share the data.

### Fixed

- Two open tabs could overwrite each other's list of local profiles. The list is now read again before each change, and a profile missing from the list is recovered.
- Importing, deleting or restoring progress while another tab was writing could mix the old progress back in. The replacement is now confirmed under the lock that all tabs share.
- Table headings no longer break in the middle of a word on phones.

### Course content

- 130 lessons, 26 weekly challenges, 36 official videos, a diagnostic and five exams with two forms each, from A1 to C1. Pending review by a teacher.

[1.0.0-beta.1]: https://github.com/Laverde97/english-fluency-lab/releases/tag/v1.0.0-beta.1
