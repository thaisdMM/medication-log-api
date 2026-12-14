# Slice 8, task 8.6, part 2 — done

# My account: linking Telegram with a button and a QR code

The second of two pull requests on linking Telegram on screen; the account
page and unlinking are recorded in part 1.

## What changed

- "Generate a link" on the account page shows the link as a button that opens
  the bot in another tab and as a QR code, with until when it is valid
- "I've opened the link, check again" asks the API whether the account is
  linked. When it is not yet, the link stays and a new one is offered
- When the link expires, it leaves the screen and the page checks by itself,
  once: it shows the account is linked, or says the link has expired and
  offers a new one
- The link's lifetime is counted on the device's own clock, from when the
  link arrives, so a clock that is wrong does not hide it or keep it too long.
  The lifetime is written in the interface as well as in the API
- An answer that arrives after a later request was sent is ignored
- New dependency: `qrcode.react`, which draws the QR code in the browser
- Each new test seen failing against a deliberate break:
  - Link created on opening — the API was called before the person asked
  - Missing link taken as an error — no link was offered
  - Unlinked one stays, and gone link taken as an error — no link was
    offered after unlinking
  - Button to the wrong address — the bot opened without the code
  - Bot in the same tab — the account page would close
  - QR code without the code — it did not match the link generated
  - Validity left out — the page did not show until when the link is valid
  - Generation error dropped — no message showed
  - API's message replaced — a general message showed when the bot was not
    configured
  - Buttons never blocked — they stayed active while the link was generated
    and while it was checked
  - Refused token ignored — the login did not open
  - Late refused token opens the login — the page the person had opened was
    closed
  - Link found but not shown — the account did not show as linked
  - Not linked yet says nothing — no message showed
  - Link lost on a check — it left the screen when the account was not
    linked yet, and when the check failed
  - Earlier message kept — it stayed while the link was checked again
  - Link expires early — it left the screen before its time
  - Expired link kept — the button and the QR code stayed
  - One long timer instead of the clock — an expired link stayed after the
    computer woke up
  - Time taken from the API — the link left at once with the clock ahead and
    stayed too long with the clock behind
  - Checks over and over — more than one check was sent after the link
    expired
  - No check at the end — a link already used showed as expired
  - Expiry says nothing — no message showed
  - Expiry not announced — a screen reader would not read it
  - Static text announced — a screen reader would read it as news
  - New link not shown — the earlier state stayed
  - Failed check taken as expired — the page said the link had expired
  - Try again at the end does nothing — the link was not checked again
  - No new link when not linked yet — the button was missing
  - Replaced link kept — it stayed on screen, a failure left no way to try
    again, and the new link was lost when the earlier one expired
  - New link with the earlier one's lifetime — it left the screen too soon
  - Late answer taken — it stopped the last check, said a new link was not
    linked yet, or showed an error
  - Timer kept after leaving — the API was called from another page
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- Pull request merged with every CI check passing; Cloudflare built it

## Checked on screen

- Locally, against the local API, with a command standing in for the bot: the
  link generated, the account linked, the account unlinked, and the messages
  when the API cannot be reached and when the bot is not configured
- In production, with the real bot, on a new account:
  - the QR code scanned with a phone, and the bot answering that the account
    is linked
  - `/list` with no medication in use, then with the ones added on screen; a
    suspended one left out; a deleted one gone
  - the help text for `/help` and for a mistyped command
  - the account unlinked on screen, and the bot answering that the chat is
    not linked
  - the account linked again with a new QR code, and `/list` working again
  - a link left open on screen, found replaced by the expired state when
    looked at two minutes after its time

## Checked in production with `curl`

- `/account` answers `200`
- The delivered code carries the texts of the link, the QR code and the
  expired link
- `/api/telegram/link/` without a token answers `401` to `POST`; its
  preflight with the interface's address as `Origin` answers `200`, the
  origin allowed back

**Deviation from the plan:** the first pull request with this change was
merged into the branch of part 1 instead of `main`; the same change was opened
again against `main`.
