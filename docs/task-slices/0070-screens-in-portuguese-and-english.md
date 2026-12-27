# Slice 8, task 8.6, part 18 — done

# Offer the screens in Portuguese and English

The interface existed only in English.

## What changed

- The screens open in the browser's language: Portuguese of any country opens
  in Brazilian Portuguese, any other language opens in English
- "Português" and "English" appear on the login and sign-up pages and in the
  first card of the account settings, with the current one marked
- The change is immediate, keeps what was typed, is saved in that browser and
  wins over the browser's language
- Dates, the language declared to screen readers and the error texts of the
  screen follow the change
- Each request made through the API client sends the language of the screen in
  `Accept-Language`; the API still answers in English
- Seen failing against a deliberate break:
  - Regional forms of Portuguese not recognised
  - Another language opening in Portuguese
  - The saved language ignored, not validated or not saved
  - The texts, the mark or the declared language not following the change
  - The buttons without their own language
  - The form rebuilt on the change
  - The buttons missing from one of the three pages
  - The buttons present while the server starts
  - An error text kept in the earlier language
  - Account deletion showing the wrong error text
  - The request without the language, or always in English
  - The date always in English
  - A text missing in Portuguese, caught by the type check
- Measured in Chrome with simulated API answers, from 320 to 1280 pixels wide
  and with text up to twice the size: the buttons in Portuguese keep their size
  while waiting, and no page measured scrolls sideways. At 320 pixels with
  text at twice the size, "Português" still breaks in the account settings card
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- Code reviewed before the pull request; the fixes are in it
- Pull request merged with every CI check passing; Cloudflare built it

## Checked on screen

Checked by hand against the local API:

- Changing the language, creating an account, logging in and logging out
- Adding a medication
- The error text of the screen without a connection
- The account settings and deleting the account

Checked by hand after the merge:

- The chosen language stays after reloading the page, and after saving and
  cancelling
- Changing the language in the account settings, in both directions
- Logging out on every device, with its confirmation in Portuguese on the login
  page
- The Telegram page in Portuguese, with a link generated: the instructions, the
  time the link is valid until and the buttons

## Checked in production with `curl`

- The interface's page, `/login` and `/account-settings` answer `200`
- The API's `/healthz/` answers `200`
- The code delivered by the interface has the texts in Portuguese and the
  `Accept-Language` header

**What this locks in for the rest of the slice:** every text of the interface
has the same key in both languages, in `resources.ts`; the bot repeats names of
buttons and pages, so a name changed on the screen also changes in the bot.
