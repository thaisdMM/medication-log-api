# Slice 8, task 8.6, part 17 — done

# Keep the keyboard's place when the person returns to the list

Saving or cancelling a medication opened the list with nothing focused, and
the next Tab went to "Log out".

## What changed

- Returning to the list through a button or link of the site moves the focus to
  "Your medications", and the next Tab goes to "Add a medication"
- This holds for "Save" and "Cancel" when adding or editing a medication, and
  for the "Back to your medications" links of the Telegram page, the account
  settings and a medication that cannot be loaded
- Opening the site, logging in, reloading and the browser's Back button still
  leave nothing focused
- Cancelling a deletion still moves the focus back to "Delete", because the
  person never left the list
- Seen failing against a deliberate break:
  - The title not focused on the return
  - The title focused when the site is opened
  - The title focused after logging in
  - The form replacing the page in the browser's history
  - The links replacing the page in the browser's history
- Checked in Chrome with simulated API answers: reloading and the browser's
  Back button leave nothing focused, the focus stays on the title when the
  medications arrive, and the mouse shows no outline on it. Not checked in
  Firefox
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- Code reviewed before the pull request; the fix is in it
- Pull request merged with every CI check passing; Cloudflare built it

## Checked on screen

Checked by hand against the local API, with the keyboard:

- Saving and cancelling, for a new medication and for an existing one, lead to
  "Your medications"
- "Back to your medications", from the Telegram page and from the account
  settings, leads to the same title
- Deleting a medication leads to the title; cancelling leads back to "Delete"
- After reloading the page, the first Tab goes to "Log out"

## Checked in production with `curl`

- The interface's page, `/medications/new` and `/telegram` answer `200`
- The API's `/healthz/` answers `200`
- The code delivered by the interface has the new focus handling

**What this locks in for the rest of the slice:** a button or link that returns
to the list adds a page to the browser's history, without `replace`, so the
title receives the focus.
