# Slice 8, task 8.6, part 13 — done

# Show when a page is loading and when an action worked

Part 2 of the loading and notices improvement, which it closes.

## What changed

- Everything that loads shows a spinning sign next to its text: the
  medication list, the Telegram page, the page to edit a medication, the
  Telegram card, "Starting the server…" and "Checking your link…"
- The Telegram page and the page to edit a medication say "Loading…" while
  they wait, where they showed nothing before
- The Telegram card says only "Loading…", without a button, until the answer
  arrives. This replaces the earlier choice of showing the explanation while
  waiting, which looked like an answer and could then change
- The Telegram card keeps the same height in every state, now also on
  computers
- The login shows its notices in a light green box with a check mark
- The title of the login, sign-up and server start pages no longer leaves
  narrow screens when the browser text is enlarged
- Seen failing against a deliberate break:
  - The loading text never shown, one place at a time
  - The loading text kept after the answer, and after the failure
  - The card showing the explanation while it waits
  - The card still waiting after a failure
  - The notice not shown
  - The check mark not hidden from screen readers
- Measured in Chrome at widths from 320px to 1280px, with normal, 150% and
  200% browser text: the card has the same height in every state and no page
  scrolls sideways. The sign stays still when the person asks for less motion
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- Code reviewed before the pull request; the fixes are in it
- Pull request merged with every CI check passing; Cloudflare built it

## Checked on screen

Checked by hand against the local API:

- The loading texts of the medication list, the Telegram card, the Telegram
  page and, with a slow network, the page to edit a medication
- "Log out on every device" and "Delete account" each opened the login with
  its notice in the green box
- The card of a linked account, with a simulated answer

## Checked in production with `curl`

- The interface's page, `/login` and `/telegram` answer `200`
- The API's `/healthz/` answers `200`
- The delivered code holds the loading text, the spinning sign and the green
  box

**What this locks in for the rest of the slice:** a page, or a part of one,
that loads uses `LoadingMessage`; a button that waits changes only its text.
