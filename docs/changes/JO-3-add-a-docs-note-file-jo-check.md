## Summary

Add docs/notes/check-jo.md note

## What changed

Created `docs/notes/check-jo.md` containing the single line `Check JO.`.

## Decisions

Documentation-only change with no behavioral impact, so no automated test was added. The file ends with a trailing newline.

## How each criterion is met

- docs/notes/check-jo.md exists with the line `Check JO.`: verified with `grep -qx 'Check JO.' docs/notes/check-jo.md` (exit 0) and `cat -A` showing exactly one line.

## How to verify

Run `cat docs/notes/check-jo.md`. It should print `Check JO.`.

## Tests

- No tests added (static docs file).
- `npm test`: 5 passed, 0 failed.
- I did not run lint or typecheck again. No code changed, and both already fail on existing code (see JT-1).

## Docs updated

- Added `docs/notes/check-jo.md`.

## Open questions

None.
