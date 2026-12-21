## Summary

Show "Version 1.0" on the home page

## What changed

- `app/page.tsx`: added a small footer below the main content reading "Version 1.0".
- `app/page.test.mjs`: new test that renders the real home page with Kinde stubbed.
- `package.json`: `npm test` now also runs `app/*.test.mjs`.
- `README.md`: notes the version footer and the new test.

## Decisions

- Hard-coded "Version 1.0" as the ticket specifies, rather than reading `package.json` (its version is `0.1.0`, which would not match).
- Muted, small footer text in the page's existing zinc palette so the landing layout stays unchanged.
- The test follows the existing pattern (transpile with TypeScript, replace only external dependencies), rendering with `react-dom/server`; no new dependencies.
- Signed-in users are still redirected to `/dashboard`, so the version is shown to signed-out visitors, who are the ones who see the home page.

## How each criterion is met

- The home page shows "Version 1.0": `home page shows the app version to signed-out visitors` in `app/page.test.mjs`. `signed-in users are still redirected to the dashboard` guards the existing redirect.

## How to verify

Run `npm test`. Or run `npm run dev`, sign out, open `/` and check for "Version 1.0" below the sign-in buttons.

## Tests

- Added 2 tests in `app/page.test.mjs`.
- Before the page change: the version test failed (text not in rendered HTML) and the redirect test passed.
- After: `npm test` passed 7 of 7 tests (2 new, 5 existing router tests).
- `npx eslint app/page.tsx app/page.test.mjs`: clean.
- `npm run lint`: 437 errors and 1369 warnings, the same pre-existing failures recorded in JT-1 (generated Prisma files and others). None are in the changed files.
- `npx tsc --noEmit`: fails only on the existing `lib/test-db.ts` and `prisma.config.ts` errors.

## Docs updated

`README.md` (test command description, App version section).

## Open questions

None.
