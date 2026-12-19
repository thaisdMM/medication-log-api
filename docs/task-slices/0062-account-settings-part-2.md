# Slice 8, task 8.6, part 10 — done

# Delete the account from the account settings page

The second of two pull requests of "Account settings". It closes the page.

## What changed

- The "Account settings" page has a "Delete account" card. It says that
  deleting removes the account, the medications and the Telegram link, and
  that this cannot be undone
- "Delete account" opens a form that asks for the password ("Yes, delete" /
  "Cancel"). Once confirmed, it calls `POST /api/users/me/delete/`, forgets
  the tab's token and opens the login, which says "Your account was deleted."
- A wrong or empty password shows the API's message under the field and keeps
  the person logged in
- When no answer comes, the page says that the account may already be deleted
  and how to check. When the API answers with a failure, the page shows its
  message, or a general one when it sends none
- While the deletion is on its way, "Yes, delete", "Cancel" and "Back to your
  medications" are blocked
- A late answer does not touch the login of another account: the token in use
  when the deletion was sent is compared with the current one
- The account settings card on the home page names both actions
- The API is unchanged: it already deletes the Telegram link and the link
  codes with the account
- Seen failing against a deliberate break:
  - The explanation or the question left out
  - The API called before the confirmation, the second click of a double click
    accepted, and cancel doing nothing
  - The wrong address or method on the API, and the password not sent
  - The token kept after success, and the login opened without the notice
  - The password error shown away from the field
  - The token forgotten on any error
  - An API failure not shown, and the messages for a missing answer and a
    general failure swapped
  - The buttons kept blocked after a failure
  - "Yes, delete", "Cancel" and the way back not blocked while sending
  - A refused token not sent to the login, and treated as success
  - A late answer ending the login of another account, opening the login over
    it, and ignored after the person left the page
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- Code reviewed before the pull request; the fixes are in it
- Pull request merged with every CI check passing; Cloudflare built it

## Checked on screen

- Measured in Chrome against a stand-in for the API, at phone and computer
  widths and with text up to twice the size: nothing crosses the edge of the
  screen with the form closed, open, showing an error or sending
- Checked by hand against the local API, at a phone width too:
  - An empty password and a wrong one, each with its message
  - A double click on the button
  - The API stopped: the page said the account may already be deleted
  - The API running again and the right password: the account was deleted and
    the login showed the notice

## Checked in production with `curl`

- The interface's page, `/account-settings` and `/login` answer `200`
- The delivered code carries the page's texts ("Delete account", "Yes,
  delete", "Your account was deleted.", "Your account may already be deleted")
  and the call to `/api/users/me/delete/`
- `POST /api/users/me/delete/` without a token answers `401`, and the API
  accepts this call from the interface's address

## Checked by hand in production

On a computer and on a phone:

- No password, a wrong one, and the internet turned off: each showed its
  message
- The right password: the page said that the account was deleted
- After that, the Telegram chat was no longer linked: `/list` and `/help` no
  longer worked

**Carried into later tasks:**

* "Log out on every device" does not compare the token when its answer comes
  late; the fix also joins the code that forgets the token and opens the login,
  repeated in both cards
