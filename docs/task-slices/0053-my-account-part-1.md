# Slice 8, task 8.6, part 1 — done

# My account: the Telegram link on a page of its own

The first of two pull requests on linking Telegram on screen; generating the
link is recorded in part 2.

## What changed

- The home page has a "My account" button that opens `/account`, only with a
  token
- The account page shows since when the account is linked to the Telegram
  bot, or what linking is for when it is not
- "Unlink" asks for a confirmation. Once unlinked, the page shows the account
  is not linked; so it does when the link no longer exists
- `DeleteConfirmation` renamed to `Confirmation`, with the text of its button
  given by whoever uses it, since unlinking uses it too
- Each new test seen failing against a deliberate break:
  - Missing link taken as an error — the page did not say what linking is
    for
  - Date left out — the page did not show since when the account is linked
  - Back link to the wrong page — the list did not open
  - Loading error dropped — no message showed
  - Try again does nothing — the link did not load again
  - Refused token ignored — the login did not open
  - Question left out — the confirmation did not say what it was for
  - Unlinked without confirmation — the API was called on the first click
  - Cancel does nothing — the confirmation stayed open
  - Wrong method to unlink — the API was not told to unlink
  - Unlinked one stays — the account still showed as linked
  - Gone link taken as an error — the account still showed as linked
  - Every failure taken as unlinked — the account showed as not linked when
    the API could not be reached
  - Home link to the wrong page — the account page did not open
  - Account address changed — `/account` did not open the page
  - Account page open to all — a person without a token did not go to the
    login
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- Pull request merged with every CI check passing; Cloudflare built it

## Checked on screen

- Locally, against the local API, together with part 2: the account linked,
  the confirmation, the account unlinked, and the message when the API cannot
  be reached

## Checked in production with `curl`

- `/account` answers `200`
- The delivered code carries the account page's texts and its address
- `/api/telegram/link/` without a token answers `401` to `GET` and `DELETE`;
  the preflight of each with the interface's address as `Origin` answers
  `200`, the origin allowed back
