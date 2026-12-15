# Slice 8, task 8.6, part 6 — done

# The home page has a top bar and a list in rows

The third pull request of the new screen organisation. The Telegram card and
the two columns on a computer follow.

## What changed

- `InnerPage` is now `PageWithTopBar`, in a commit of its own, as the home page
  uses it too
- The top bar of the home page has the app's name, "Hello," with the person's
  name, and "Log out" as a white button. On a phone, the greeting and "Log out"
  have a line of their own
- "Your medications" and "Add a medication" come before the list and appear at
  once; "Loading your medications…" holds the place of the list
- The list is one panel with a row per medication. The state joins the details
  ("500 mg · tablet · In use"). "Edit" and "Delete" are on the right, or below
  the name on a phone; the delete question takes their place
- The name and the medications load separately. When only the name fails, a
  warning with a white "Try again" sits at the top of the page, away from
  "Log out", and appears only once the list has arrived. When both fail, only
  the list's error shows, and its "Try again" loads both
- Long words break instead of making the page scroll sideways, in every page
  with the top bar
- The "Telegram" button stays above the list until its card replaces it
- Seen failing against a deliberate break:
  - Account never asked, and greeting without the name or without "Hello,"
  - Greeting shown with no name, and top bar content left out
  - "Log out" outside the top bar, and "Log out" only when the name loaded
  - Title left out of the inner pages
  - State left out of the details
  - "Add a medication" after the list, only with the list, and hidden on error
  - Loading text missing, and kept after the list or the error
  - List error left out, and "Try again" doing nothing
  - The list waiting for the name
  - Name warning shown with the list's error, shown before the list arrived,
    missing, showing the API's message, retrying the list, and retrying nothing
  - List's "Try again" leaving the name out, and asking for a name that had
    loaded
  - A refused token ignored
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- Two code reviews before the pull request; their fixes are in it
- Pull request merged with every CI check passing; Cloudflare built it

## Checked on screen

- Locally, against the local API: the top bar, the list, deleting, the pages
  the buttons open, a slow connection, the name failing, the list failing and
  both failing
- Measured in Chrome against a stand-in for the API, at phone and computer
  widths and with text up to twice the size: the home page and the Telegram
  page do not scroll sideways, and nothing crosses the edge of the screen

## Checked in production with `curl`

- The interface's page and `/telegram` answer `200`
- The delivered code carries the new texts ("Loading your medications…",
  "Your name could not be loaded."), and "Logged in as" is gone

**What this locks in for the rest of the slice:** the home page uses the same
frame as the inner pages, with the greeting and "Log out" in the bar, so the
Telegram card and the two columns only change what sits below it.
