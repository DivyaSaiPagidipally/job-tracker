## Summary

Add README line on starting the app locally

## What changed

Added one line under "Getting Started" in `README.md`: "To start the app locally, run `npm install` and then `npm run dev`, and open http://localhost:3000."

## Decisions

The new line goes at the top of the existing "Getting Started" section, so readers see it first. It uses `npm` because the repository has a `package-lock.json` and the `dev` script is `next dev`. The existing create-next-app text was left as it is.

## How each criterion is met

- README.md has one line saying how to start the app locally: this is line 5 of `README.md`. It is a docs-only change, so there is no automated test. I checked it with `grep -c "To start the app locally" README.md` (result: 1). I also ran `npm run dev`, which served `GET /` with status 200 on http://localhost:3000.

## How to verify

1. Open `README.md` and read the first line under "Getting Started".
2. Run `npm install && npm run dev` and open http://localhost:3000.

## Tests

- No tests were added because only docs changed.
- `npm test`: 5 passed, 0 failed.
- `npm run dev`: Next.js 16.2.2 was ready on :3000, and `curl http://localhost:3000/` returned 200.
- I did not run lint or typecheck again because no code changed. They already fail on existing code (see JT-1).

## Docs updated

- `README.md`

## Open questions

None.
