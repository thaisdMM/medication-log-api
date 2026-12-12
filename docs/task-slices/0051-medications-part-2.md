# Slice 8, task 8.5, part 2 — done

# Medications: editing and deleting a medication

The second of two pull requests; the list and adding a medication are
recorded in part 1.

## What changed

- Each medication on the list has the buttons "Edit" and "Delete"
- A new page at `/medications/<id>/edit`, only with a token: the same form
  used to add a medication, filled in with what is saved. Saving sends every
  field and opens the list
- A medication that does not exist or belongs to another account shows the
  API's message and a link back to the list
- "Delete" asks for a confirmation inside the medication's card. Once
  deleted, the medication leaves the list; so does one that no longer exists
- The second click of a double click on "Delete" does not confirm the
  deletion
- "Cancel" is blocked while a medication is being saved, when adding one
  too. An answer that arrives after the person left the form or the list
  does not take them away from the page they opened
- New shared pieces: `useLoaded` and `LoadError`, the loading of a page with
  its error and "Try again"; `DeleteConfirmation`; `useIsStillShown`;
  `SectionTitle`
- Each new test seen failing against a deliberate break:
  - Edit link to the wrong medication — another medication's page opened
  - Each saved value left out of the form (name, concentration, unit, form,
    state) — its field did not show what was saved
  - Old medication kept — the form still showed the first medication after
    the address changed
  - Wrong method to save — the change was not sent as a full update
  - Erased concentration sent as text — an empty text went instead of no
    value
  - No navigation after editing — the form stayed on screen
  - Late save opens the list — the page the person had opened was closed
  - Late refused token opens the login, after a save or a deletion — the
    page the person had opened was closed
  - Address text used as it is — a hand-made address asked the API for the
    account instead of a medication
  - Form's "Cancel" never blocked — it stayed active while the medication
    was on its way
  - Form's "Cancel" does nothing — the list did not open
  - API's message dropped — a general message showed for a medication that
    does not exist
  - Back link to the wrong page — the list did not open
  - Try again always offered — the button showed for a medication that does
    not exist
  - Try again does nothing — neither the edit page nor the home page loaded
    again
  - Refused token ignored while loading — the login did not open from the
    edit page or the home page
  - Edit address changed — `/medications/<id>/edit` did not open the page
  - Edit page open to all — a person without a token did not go to the
    login
  - Question without the name — the confirmation did not name the
    medication
  - Deleted without confirmation — the API was called on the first click
  - Double click confirms — the second click deleted the medication
  - Cancel does nothing — the confirmation stayed open
  - Cancel deletes — the API was called
  - Wrong method to delete — the API was not told to delete
  - Deleted one stays — the medication was still on the list
  - Gone one stays — a medication that no longer exists was still on the
    list
  - Every failure taken as gone — the medication left the list without
    being deleted
  - All taken off — the other medications left the list too
  - Last deletion says nothing — no "No medications yet"
  - Taken off on failure — the medication left the list without being
    deleted
  - Deletion error dropped — no message when the API could not be reached
  - API's message replaced — a general message showed when the API failed
    to delete
  - Earlier error kept — the old message stayed while the deletion was sent
    again
  - Buttons never blocked — "Yes, delete" and "Cancel" stayed active while
    the deletion was on its way
  - Refused token ignored while deleting — the login did not open
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- Pull request merged with every CI check passing; Cloudflare built it

## Checked on screen

- Locally, against the local API: the form filled in with the saved values,
  a change saved, a change refused by the API and then corrected, the
  duplicate refused, a double click on "Delete" that only asks, a deletion
  confirmed, the list as it was left after logging out and in again, and the
  edit address of a deleted medication

## Checked in production with `curl`

- The interface's page, `/medications/new` and `/medications/1/edit` answer
  `200`
- The delivered code carries the edit and delete texts and the
  `/medications/:id/edit` address
- `/api/medications/1/` without a token answers `401` to `GET`, `PUT` and
  `DELETE`; the preflight of `PUT` and of `DELETE` with the interface's
  address as `Origin` answers `200`, the origin allowed back
