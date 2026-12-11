# Slice 8, task 8.5, part 1 — done

# Medications: the list and adding a medication

The first of two pull requests; editing and deleting a medication are
recorded in part 2.

## What changed

- The home page lists the account's medications under "Your medications",
  in the order the API sends them. Each item shows the name, the
  concentration with its unit, the form and the state. With no medications,
  it says "No medications yet"; the "Add a medication" button is always
  under the list
- The home page loads the account and the medications together, so one
  failure shows one message and one "Try again"
- A new page at `/medications/new`, only with a token: name, concentration,
  unit, form and state. Saving creates the medication and opens the list;
  "Cancel" opens the list
- A field's error from the API shows under the field; the duplicate error
  shows at the top of the form. When the API refuses the token while
  saving, the login opens
- An empty concentration is sent as `null`, an empty unit or form as `""`.
  "other" shows as "other unit" and "other form"
- New shared pieces: `SelectField`, a choice field with the same label, box
  and error list as `TextField`; `ButtonLink`, a link that looks like
  `Button`; the test helpers that answer each API address with its own
  response, in `test-utils.ts`
- Each new test seen failing against a deliberate break:
  - Medications never asked for — the list call was not made
  - List shown reversed — the order differed from the API's
  - Unit dropped — the concentration showed without its unit
  - Unit label ignored — "other" showed instead of "other unit"
  - Unit always added — a concentration without a unit showed a unit label
  - Form label ignored — "other" showed instead of "other form"
  - Form never shown — the form did not show, with or without a
    concentration
  - State not shown — the "In use" label was missing
  - State always in use — a suspended medication showed "In use"
  - Empty list says nothing — no "No medications yet"
  - Add link to the wrong page — the new medication page did not open
  - Medications error swallowed — no message when the list could not be
    loaded
  - Wrong create path — the medication went to another address
  - Empty concentration sent as text — an empty text went instead of no
    value
  - State choice ignored — "in_use" went whatever the person chose
  - No navigation after saving — the form stayed on screen
  - Each field left out of the form's fields (name, concentration, unit,
    form, state) — its error showed at the top instead of under it
  - Form errors dropped — the duplicate error did not show
  - List opened on failure — the form closed after a refused save
  - Save errors dropped — nothing showed when the server could not be
    reached
  - Earlier errors kept — the old message stayed while the form was sent
    again
  - Button never blocked — the button stayed active while the medication was
    on its way
  - Refused token stays on the form — the login did not open
  - Cancel to the wrong page — the list did not open
  - New medication address changed — `/medications/new` did not open the
    page
  - New medication page open to all — a person without a token saw the form
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- Pull request merged with every CI check passing; Cloudflare built it

## Checked on screen

- Locally, against the local API: signing up, field errors, adding
  medications with and without a concentration, unit and form, a suspended
  one, the duplicate refused whatever the letter case, "Cancel", logging
  out, and `/medications/new` opening the login without a token

## Checked in production with `curl`

- The interface's page and `/medications/new` answer `200`
- The delivered code carries the list and form texts, the
  `/medications/new` address and `/api/medications/`
- `/api/medications/` without a token answers `401`; its preflight with the
  interface's address as `Origin` answers `200`, the origin allowed back
