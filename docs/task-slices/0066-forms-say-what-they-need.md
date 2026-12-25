# Slice 8, task 8.6, part 14 — done

# Say what a form needs before it is sent

The forms improvement, in one pull request.

## What changed

- The form to add or edit a medication says "Name (required)". "Save" is
  blocked while the name is empty or has only spaces
- The sign-up form says "(required)" in the name, email and password, always
  shows the four password rules, and shows an example inside the password
  field
- The sign-up button is not blocked for empty fields, since the browser can
  fill them in by itself
- A screen reader reads the errors of the password first, then the rules
- The login and "Delete account" forms keep their labels, with no rules and no
  example
- `README.md`: "Next" no longer lists the loading messages and the forms
- Seen failing against a deliberate break:
  - "Save" never blocked, and always blocked
  - "Save" free at the start when adding, and blocked at the start when
    editing
  - A name with only spaces accepted
  - What the person types not noticed
  - The rules or the errors not tied to the field
  - The rules read before the error
  - One rule missing
  - The example not shown
  - The sign-up button blocked
- Measured in Chrome at widths from 320px to 1280px, with normal, 150% and
  200% browser text: no form scrolls sideways. On phone widths with enlarged
  text, the end of the password example is cut; the rules are shown whole
- Checked in Chrome: the Enter key sends nothing while the name is blank
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- Code reviewed before the pull request; the fixes are in it
- Pull request merged with every CI check passing; Cloudflare built it

## Checked on screen

Checked by hand against the local API:

- Adding and editing a medication, with "Save" blocked while the name is blank
- Signing up with empty fields, with a password the API refuses and with a
  valid one
- The login and "Delete account" forms, which did not change

## Checked in production with `curl`

- The interface's page, `/signup`, `/login` and `/medications/new` answer
  `200`
- The API's `/healthz/` answers `200`
- The delivered code holds the "(required)" labels, the password rules and the
  example

**What this locks in for the rest of the slice:** the password rules on the
screen repeat the validators in `src/config/settings.py`, so a change to one
changes the other. A label with "(required)" is a whole text in
`resources.ts`, not a word added to the label.
