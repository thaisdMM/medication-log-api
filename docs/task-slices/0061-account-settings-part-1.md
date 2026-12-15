# Slice 8, task 8.6, part 9 — done

# Log out on every device from an account settings page

The first of two pull requests of "Account settings". Deleting the account
comes next.

## What changed

- New "Account settings" page at `/account-settings`, with the app's name, its
  title and "Back to your medications"; no greeting and no "Log out"
- "Log out on every device" asks for a confirmation ("Yes, log out" /
  "Cancel"). Once confirmed, it calls `POST /api/auth/logoutall/`, forgets the
  tab's token and opens the login, which says "You were logged out on every
  device."
- The page says the Telegram link stays: the API ends every token and keeps
  the link
- When the API cannot be reached, the page stays open with the error, keeps
  the token and lets the person confirm again. When the API refuses the token,
  the login opens without the notice
- The home page leads to it: on a computer, a white card under the Telegram
  card with "Open settings"; on a phone, an "Account settings" link at the end
  of the page. The right column is one box with both cards, so the grid keeps
  two rows and the medications section is unchanged
- The login notice is one field naming its text, in a commit of its own
- New `Card` (white card named by its title) and `account.ts` (the call to the
  API)
- Seen failing against a deliberate break:
  - The address changed, the page open to all, and the page not reopened
    after the login
  - The back button sent to another page
  - The Telegram sentence left out
  - The API called before the confirmation, and cancel doing nothing
  - The wrong address or method on the API
  - The token kept after success, and the login opened without the notice
  - An API failure treated as success
  - A refused token not sent to the login, and treated as success
  - The button kept blocked after a failure
  - "Log out" in the page's top bar
  - The phone link and the card sent to the home page
  - The card without its title as name
  - The phone link placed before the medications
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- Two code reviews before the pull request; their fixes are in it
- Pull request merged with every CI check passing; Cloudflare built it

## Checked on screen

- Measured in Chrome against a stand-in for the API, at phone and computer
  widths and with text up to twice the size: the card sits under the Telegram
  card on a computer, the link at the end on a phone, and nothing crosses the
  edge of the screen
- Checked by hand in Chrome at 336 px wide: the home page, and the account
  settings page with the confirmation open

## Checked in production with `curl`

- The interface's page, `/account-settings` and `/telegram` answer `200`
- The delivered code carries the page's texts ("Log out on every device",
  "Yes, log out", "Your Telegram link stays", "You were logged out on every
  device.", "Open settings") and the call to `/api/auth/logoutall/`
- `POST /api/auth/logoutall/` without a token answers `401`

**What this locks in for the rest of the slice:** deleting the account goes on
this page, in its own `Card`, with its call in `account.ts`; the card's text on
the home page then names both actions.
