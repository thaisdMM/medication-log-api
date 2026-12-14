# Slice 8, task 8.6, part 5 — done

# Telegram has a page of its own

The second pull request of the new screen organisation. The new home page
follows.

## What changed

- "My account" is gone. The home page has a "Telegram" button that opens
  `/telegram`, with everything the account page had
- `/account` opens the home page, as any unknown address does
- `InnerPage` is the frame of the Telegram page and the two medication forms:
  the app's name on top, then the page's title. The login, the sign-up and the
  waiting screen keep the centred one
- The button that returns to the home page says "Back to your medications"
- The QR code shrinks when it does not fit its card
- Seen failing against a deliberate break:
  - Home button to the wrong page — the Telegram page did not open
  - Address changed — `/telegram` did not open the page
  - Page open to all — a person without a token did not go to the login
  - Title left out — the page opened without its title
  - Content left out — the pages opened empty
  - Back buttons to the wrong page — the Telegram page and the page of a
    missing medication did not return home
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- Pull request merged with every CI check passing; Cloudflare built it

## Checked on screen

- Locally, against the local API, before the QR code change: generating the
  link, the account linked and unlinked, and `/account` opening the home page
- Measured in Chrome, at phone and computer widths and with enlarged text: the
  inner pages do not scroll sideways, and nothing crosses its card's border

## Checked in production with `curl`

- The interface's page and `/telegram` answer `200`
- The delivered code carries the new page's texts, and "My account" is gone

**What this locks in for the rest of the slice:** Telegram has an address of
its own, so the card of the new home page can open it and the bot's texts can
send a person there instead of to `POST` and `DELETE`. The page for logging out
of every device and deleting the account uses the same frame.
