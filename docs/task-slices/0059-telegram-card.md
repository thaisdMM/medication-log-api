# Slice 8, task 8.6, part 7 — done

# The home page has a Telegram card beside the list

The fourth and last pull request of the new home page. "Account settings"
comes after the bot's texts point to the Telegram page.

## What changed

- A Telegram card replaces the "Telegram" button above the list. Not linked:
  "See your medications in use in a Telegram chat." and "Link Telegram".
  Linked: "Telegram is linked." and "Manage". Both open the Telegram page
- While the API has not said whether Telegram is linked, or when it cannot
  say, the card shows the same sentence and "Open Telegram page", with no
  error and no "Try again"; the list loads on its own
- Only this card has a light blue background
- On a computer the page is wider: the list is on the left and the card on the
  right, starting level with "Add a medication". On a phone the card comes
  first, above "Your medications"
- On a phone the card keeps the same height whether Telegram is linked, not
  linked or unknown, so the list does not move when the answer arrives. The
  three contents share one place on the page and only one is shown
- The "Telegram" title of the card shows only on a computer
- Seen failing against a deliberate break:
  - The card never asking the API, left out, and placed after the list
  - Linked showing the explanation, and offering to link
  - Not linked saying linked
  - Unknown offering to link, saying linked, and treated as not linked
  - Linked read as not linked
  - The hidden contents not hidden from the page's readers
  - The card showing an error
  - The card opening another page
  - The card without a name
  - A refused token ignored by the card
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- One code review before the pull request; its fixes are in it
- Pull request merged with every CI check passing; Cloudflare built it

## Checked on screen

- Measured in Chrome against a stand-in for the API, at phone and computer
  widths and with text up to twice the size: on a phone the card has the same
  height in every case and the list stays in place; on a computer the card
  lines up with "Add a medication"; nothing crosses the edge of the screen
- In production, on a computer and on a phone at the same time: the card said
  Telegram was linked; linking through "Open Telegram" and through the QR code
  worked, and `/list` answered in Telegram

## Checked in production with `curl`

- The interface's page and `/telegram` answer `200`
- The delivered code carries the card's texts ("See your medications in use in
  a Telegram chat.", "Telegram is linked.", "Link Telegram", "Open Telegram
  page") and the two-column layout

**What this locks in for the rest of the slice:** the right column of the home
page is where "Account settings" goes on a computer, below the Telegram card;
on a phone it is a link at the end of the page.
