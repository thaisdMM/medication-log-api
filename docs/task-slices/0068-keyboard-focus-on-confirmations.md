# Slice 8, task 8.6, part 16 — done

# Keep the keyboard's place when a confirmation opens and closes

Opening or closing a confirmation took the pressed button off the screen, and
who uses the keyboard lost the place on the page.

## What changed

- Opening a confirmation moves the focus to its question: deleting a
  medication, unlinking Telegram, logging out on every device and deleting the
  account
- Cancelling moves the focus back to the button that opened it
- A failure moves the focus to the confirm button; a wrong password moves it to
  the password
- After a medication is deleted, the focus goes to "Your medications"; after
  Telegram is unlinked, to "Telegram"
- The focus stays where it is when the person moved it while waiting
- The question and the two titles have the same outline as the buttons
- Seen failing against a deliberate break:
  - The question not focused
  - The confirm button focused when the confirmation opens
  - The focus not given back on cancel
  - The focus given back before the button is on the screen again
  - The focus not given back after a failure
  - A wrong password leading to the confirm button
  - A wrong password leaving the focus on a button that kept it
  - No answer leading to the password
  - The title of the list not focused
  - The title of the Telegram page not focused
  - The titles not able to receive the focus
  - The focus taken from where the person is
- Checked in Chrome: holding Enter on "Delete" sends nothing, the mouse shows
  no outline on the question or the title, and the page does not jump to the
  title after a deletion. Not checked in Firefox
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- Code reviewed before the pull request; the fixes are in it
- Pull request merged with every CI check passing; Cloudflare built it

## Checked on screen

Checked by hand against the local API, with the keyboard:

- Deleting a medication: the question, then "Yes, delete", then "Your
  medications"
- Cancelling "Delete account" and "Log out on every device" goes back to the
  button that opened each one
- Deleting the account with a blank or a wrong password shows the error and
  leads to the password
- Deleting the account and logging out on every device open the login page

Checked by hand in production: after "Yes, unlink", the focus goes to the
"Telegram" title, and the next Tab to "Generate a link".

## Checked in production with `curl`

- The interface's page and `/account-settings` answer `200`
- The API's `/healthz/` answers `200`
- The code delivered by the interface has the new focus handling

**What this locks in for the rest of the slice:** a new action that asks for a
confirmation uses `useConfirmation` and `ConfirmationQuestion`, so the focus is
never lost.
