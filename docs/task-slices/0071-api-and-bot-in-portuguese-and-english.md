# Slice 8, task 8.6, part 19 — done

# Answer in Portuguese or in English

The API's error messages and the bot's replies existed only in English.

## What changed

- The API writes its error messages in Brazilian Portuguese when the request
  asks for Portuguese of any country, and in English for any other language or
  none
- The bot replies in Portuguese when the person's Telegram is in Portuguese,
  and in English otherwise; the medication's name stays as typed
- Status codes, field names, stored values and the English texts did not
  change, and no migration was needed
- The Portuguese texts are in `src/locale/pt_BR/LC_MESSAGES/django.po`;
  `docs/conventions.md` explains how to change one and compile
- The API schema stays in English
- The Django admin also follows the browser's language, as an effect of the
  same middleware
- Seen failing before the code:
  - The API's messages in Portuguese
  - The API schema in English when its address asks for Portuguese
- Seen failing against a deliberate break:
  - The language of the request ignored
  - Regional forms of Portuguese not recognised, in the API and in the bot
  - Portuguese as the default language
  - The project's translations not found
  - A text changed in `django.po` and not compiled
  - The API schema following the language of the request
  - The bot ignoring the person's language, or not checking its type
  - The list showing the stored form, or the other unit in English
  - The list not cut to the message limit
  - The addresses missing from the Portuguese replies
- The production Docker image was built, and the bot's replies came out in
  Portuguese inside it
- `ruff check`, `ruff format --check`, `mypy`, `makemigrations --check` and
  the full test suite pass
- Code reviewed before the pull request; the fixes are in it
- Pull request merged with every CI check passing; Render deployed it

## Checked on screen

Checked by hand in Portuguese, against the local API:

- Logging in with an unknown email and with a wrong password
- Creating an account, and the errors for a repeated email, a common and
  numeric password, a password similar to the name, and a name with only spaces
- Adding a medication already recorded, and an invalid concentration
- Deleting the account without a password and with a wrong one

Checked by hand after the merge, in production:

- The bot's replies in Telegram, in Portuguese

Not checked by hand: the bot with Telegram in English, covered by automated
tests.

## Checked in production with `curl`

- A refused login answers `400` in Portuguese for `pt-BR` and `pt-PT`, and in
  English for `en`, `es` and no language
- A refused sign-up, a request without a token and an address with no route
  answer `400`, `401` and `404` in each of the two languages
- The API schema is the same in English for a browser in Portuguese and with
  `?lang=pt-br` in its address
- The webhook without its secret answers `403`
- `/healthz/` and the pages of the interface answer `200`

**What this locks in for the rest of the slice:** a message of the API or the
bot is a constant in English with its Portuguese version in `django.po`, and
`django.mo` is compiled and committed with it. The bot names buttons and pages
of the interface, so a name changed in `resources.ts` changes in the bot too.
