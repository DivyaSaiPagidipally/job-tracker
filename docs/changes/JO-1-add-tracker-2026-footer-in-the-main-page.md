## Summary

Add tracker@2026 footer to main page

## What changed

Added a `<footer>` reading `tracker@2026` to the signed-out home page (`app/page.tsx`), below the main content. Added `app/page.test.mjs`, a Node test that renders the real page with Kinde and Next navigation stubbed, and added it to the `npm test` script in `package.json`.

## Decisions

The footer sits outside `<main>` so it reads as page chrome, not content. The page has no UI test harness, so the test uses `react-dom/server` and the existing TypeScript transpile approach from `server/routers/applications.test.mjs`, with no new dependencies. The footer is rendered only on the signed-out page; authenticated visitors are redirected to `/dashboard` before rendering, so they do not see it. This matches the ticket's "main page" wording, which I read as the `/` landing page.

## How each criterion is met

1. Footer "tracker@2026" on the main page: covered by `main page renders a tracker@2026 footer for signed-out visitors` and `main page keeps the tracker@2026 footer outside the main content` in `app/page.test.mjs`. The redirect test `authenticated visitors are redirected to the dashboard without a footer` confirms the existing behavior is unchanged.

## How to verify

1. `npm test`: expect 8 passing tests (5 router, 3 page).
2. Optionally `npm run dev` and open `http://localhost:3000` while signed out; the footer appears at the bottom of the page.

## Tests

- Red: before the change, `node --test app/page.test.mjs` failed both footer tests (the redirect test passed). 
- Green: `npm test` → tests 8, pass 8, fail 0.
- `npx eslint app/page.tsx app/page.test.mjs`: passed with no output.
- `npx tsc --noEmit`: 2 errors, both pre-existing and in files this change does not touch: `lib/test-db.ts(5,73)` implicit any and `prisma.config.ts(4,30)` missing `prisma/config`. Same as before the change.
- `npm run lint` was not re-run for the whole repo; JT-1 recorded it failing before this change on unrelated generated and existing files.

## Docs updated

`README.md`: the test section now notes that `npm test` also covers the home page footer.

## Open questions

None. The pre-existing repo-wide lint and typecheck failures are outside this ticket's scope.
