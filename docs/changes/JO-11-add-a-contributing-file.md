# JO-11: Add a CONTRIBUTING file

## Summary
Add CONTRIBUTING.md with pull request instructions

## What changed
- New `CONTRIBUTING.md` at the repo root, with a title and one line explaining how to open a pull request.

## Decisions
- The line follows the AGENTS.md git convention (one branch per feature, e.g. `feature/add-application`). It targets `main`, the only remote branch (`origin/main`).
- It asks for `npm test` to pass, because that is the project's only check that currently passes (lint and typecheck already fail on existing code).

## How each criterion is met
1. CONTRIBUTING.md exists with one line on how to open a pull request: the file exists and has one instruction line. This is a docs-only change with no behavior, so no unit test was added. It was checked with `test -f CONTRIBUTING.md && grep -ci "pull request" CONTRIBUTING.md`, which printed `1`.

## How to verify
- Open `CONTRIBUTING.md` and read the pull request line.
- Run `npm test`: all tests still pass.

## Tests
- No tests added, because nothing in the app's behavior changed.
- `npm test`: 5 passed, 0 failed.
- Lint and typecheck were not run. No code changed, and both already fail on existing code.

## Docs updated
- `CONTRIBUTING.md` (new).

## Open questions
- None.
