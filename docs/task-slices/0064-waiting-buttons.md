# Slice 8, task 8.6, part 12 — done

# Say what a button is doing while its request is on its way

Part 1 of the loading and notices improvement.

## What changed

- While a request is on its way, its button says what is happening instead of
  only turning grey: "Saving…", "Deleting…", "Unlinking…", "Logging out…",
  "Logging in…", "Creating your account…", "Generating…" and
  "Checking your link…"
- The button stays blocked and keeps its size: `Button` keeps the space of
  both labels and shows one; screen readers read only the one shown
- Two buttons side by side are slightly wider and stack sooner, so a one-word
  waiting label is not broken mid-word on narrow phones
- `Confirmation` takes the label shown while confirming
- Seen failing against a deliberate break:
  - The waiting button not blocked
  - The waiting label never shown
  - The hidden label not hidden from screen readers
  - The waiting label taken off one screen at a time (nine screens)
  - The sign-up stopping its wait before the login that follows it
  - The replaced link kept on screen while a new one is generated
- Button sizes measured in Chrome at widths from 320px to 1280px, with normal,
  150% and 200% browser text: no button changes size while waiting
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- Code reviewed before the pull request; the fix is in it
- Pull request merged with every CI check passing; Cloudflare built it

## Checked on screen

Checked by hand against the local API, with a slow network:

- The waiting labels shown while generating a link, saving and deleting

Checked by hand after the merge:

- Creating a new account, logging in and deleting the account each showed
  its waiting label and finished as before

## Checked in production with `curl`

- The API's `/healthz/` answers `200`
- The delivered code holds the new waiting labels
