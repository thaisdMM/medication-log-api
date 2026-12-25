# Slice 8, task 8.6, part 15 — done

# The bot's help says how to delete the account

The bot's help said how to unlink the chat, but not how to delete the account.

## What changed

- The help ends with "Delete your account": the address of the account settings
  page, and a warning that the medications and the Telegram link are deleted
  too and that it cannot be undone
- A linked chat gets it for `/help` and for any message the bot does not
  recognise. A chat with no link still gets only how to link
- `README.md`: the line on `/help` mentions deleting the account
- Seen failing against a deliberate break:
  - The address left out
  - A period glued to the address
  - The address of another page
  - The medications left out of the warning
  - The Telegram link left out of the warning
  - The sentence saying it cannot be undone left out
- `pytest`, `ruff` and `mypy` pass
- Code reviewed before the pull request; the fixes are in it
- Pull request merged with every CI check passing

## Checked in Telegram, in production

- `/help` in a linked chat ends with "Delete your account"
- The address in it opens "Account settings" after logging in
- "hello" in a linked chat gets the same help
- After unlinking, `/help` gets only how to link

## Checked in production with `curl`

- The interface's `/account-settings` answers `200`
- The API's `/healthz/` answers `200`; the webhook refuses a request without
  its secret with `403`

**What this locks in for the rest of the slice:** the help names the "Delete
account" button and the address of the account settings page, so a change to
either one on the screen changes `bot.py` too.
