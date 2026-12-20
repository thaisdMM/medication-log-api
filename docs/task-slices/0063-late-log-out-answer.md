# Slice 8, task 8.6, part 11 — done

# Keep another account's login when a log out answers late

A fix carried from the account settings page.

## What changed

- A late answer to "Log out on every device" no longer ends the login of
  another account opened in the same tab: the token in use when the request
  was sent is compared with the current one
- A person who already logged out when the answer comes stays on the page they
  are on
- A person who only left the page still gets the login with the notice
- "Delete account" already compared the token. Both actions now share one hook,
  which sends the request, forgets the token and opens the login with a notice
- `onConfirmed` is optional in `Confirmation`. Texts, appearance and the API
  are unchanged
- Regression tests seen failing for "Log out on every device" against the code
  before the fix, with no deliberate break:
  - The token of another account lost
  - Another account, and a person who already logged out, taken to the login
- Seen failing against a deliberate break, for both actions:
  - The token not compared
  - A missing token treated as the same token
  - A late answer ignored after the person left the page
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- Code reviewed before the pull request; the fixes are in it
- Pull request merged with every CI check passing; Cloudflare built it

## Checked on screen

Checked by hand against the local API:

- With the answer to "Log out on every device" held back, another account
  logged in meanwhile stayed logged in, also after reloading the page
- "Log out on every device" and "Delete account" each opened the login with
  its notice
- Deleting a medication still works

## Checked in production with `curl`

- The interface's page, `/login` and `/account-settings` answer `200`
- The delivered code compares the token before forgetting it, for both actions
- `POST /api/auth/logoutall/` without a token answers `401`

## Checked by hand in production

- Unlinking Telegram still works: the page offers a new link, and `/list`
  stops working in the chat
- Linking again with a new link works, and `/list` answers again
