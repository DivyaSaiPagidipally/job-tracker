## Summary

Add "How it works" steps to the home page

## What changed

- `app/page.tsx`: under the intro paragraph and above the buttons, a `<section>` with an `<h2>` "How it works" and an `<ol>` of three steps (Add an application, Track its status, Land the job), each with a one-line muted description. Zinc palette and existing type sizes only; still a server component; auth redirect untouched.
- `app/page.test.mjs`: new tests that render the real page with Kinde and `redirect` stubbed.
- `package.json`: `npm test` now also runs `app/*.test.mjs`.
- `README.md`: test command description updated.

## Decisions

- The "Free to use. No credit card needed." note was unticked by the person and is **not** built.
- Step descriptions use the Planner's copy. Styling follows the Planner's technical notes (h2 `text-xl font-semibold`, descriptions `text-sm text-zinc-500 dark:text-zinc-400`).
- Tests use the same approach as the router tests (transpile with TypeScript, `node --test`, override only external modules) plus `react-dom/server`, which is already a dependency. No new packages.

## How each criterion is met

- "How it works" heading under the intro, above the buttons: `signed-out home page shows a How it works heading between the intro and the buttons`.
- Three numbered steps in order with descriptions: `How it works is an ordered list of exactly three steps in order, each with a description` (`<ol>` with `list-decimal`).
- Existing content and buttons unchanged: `signed-out home page keeps the Sign in and Create an account buttons`.
- Signed-in redirect still goes to `/dashboard`: `signed-in visit still redirects to /dashboard`.
- Frontend only: only `app/page.tsx` changed in app code; no router, schema or auth changes.

## How to verify

`npm test`. Manually: `npm run dev`, open `/` signed out, check the section under the intro in light/dark mode and at 375px width.

## Tests

- Added 4 tests in `app/page.test.mjs`.
- Before the implementation: 2 failed (heading, list), 2 passed (buttons, redirect) — as expected.
- After: `npm test` 9 passed, 0 failed (5 router + 4 page).
- `npx eslint app/page.tsx app/page.test.mjs`: clean.
- `npx tsc --noEmit`: fails only with the pre-existing errors in `lib/test-db.ts` and `prisma.config.ts` (also noted in JT-1); none from this change.
- Browser check not run here (no Kinde credentials available in this environment).

## Docs updated

`README.md` (test command description).

## Open questions

None.
