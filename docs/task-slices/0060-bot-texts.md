# Slice 8, task 8.6, part 8 — done

# The bot's replies point to the web app pages

The bot's replies still told the person to call the API. They now give the
address of the web app page to open. "Account settings" comes next.

## What changed

- The replies that asked the person to call the API (`POST`/`DELETE
  /api/telegram/link/`, `POST /api/medications/`, "in the API") give the
  address of a web app page instead: the Telegram page to link or unlink, and
  when a link is not valid; the medications page to add a medication, change
  its state or see the full list
- The how-to-link reply says to tap Unlink first when the page shows Telegram
  linked; the not-valid reply says a linked chat can send /list
- The help calls the account "Medication Log account"
- After logging in, the web app opens the page the person asked for, not the
  home page: when a page is opened with no token, and when the API refuses the
  token on loading or on saving
- How long a bot link has left stays as it is
- Seen failing against a deliberate break:
  - The page asked for not sent to the login, on opening, loading and saving
  - The login always opening the home page
  - The page asked for read again after the login cleans its history
  - Each reply put back to its old text, or sent to the API again
  - The help calling the account "Medication Log API account"
  - A period glued to the Telegram page address
  - Another address for the web app
  - The unlink-first line and the /list line left out
- `pytest`, `ruff`, `mypy` and, in `frontend`, lint, format, typecheck and
  tests pass
- Two code reviews before the pull request; their fixes are in it
- Pull request merged with every CI check passing; Cloudflare built it

## Checked on a phone, in production

- The addresses in the bot's replies open the web app; after logging in, the
  page named in the reply opens
- Each address opens a new tab, and each new tab asks for the login: the token
  lives in one tab (ADR 0024)

## Checked in production with `curl`

- The interface's page and `/telegram` answer `200`; the delivered code carries
  the page to return to after logging in
- The API's health check answers `200`; the webhook refuses a request without
  its secret with `403`

**What this locks in for the rest of the slice:** a page reached with no
token, or with a refused one, opens again after logging in, so "Account
settings" gets it too. The web app's address is written in `bot.py`; a new
address means changing it there.
