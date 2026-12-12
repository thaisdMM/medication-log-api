# Slice 8, task 8.5, part 3 — done

# The token of a new login is kept when an earlier token is refused

A bug fix in the API client, in its own pull request after the two that
delivered medications.

## What changed

- The bug: any `401` cleared the saved token, even when the saved token was
  already another one. A person who confirmed a deletion, logged out and
  logged in again could lose the new login when the late `401` arrived
- `apiRequest` in `client.ts` now clears the saved token only if it is still
  the one sent with the refused request
- A regression test in `client.test.ts`, seen failing against the code
  before the fix
- Seen failing against a deliberate break:
  - Any saved token cleared, as before the fix — the token of the new login
    was lost
  - Refused token kept — the token the API had refused was still saved
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- Pull request merged with every CI check passing; Cloudflare built it

## Checked on screen

- Locally, against the local API: a deletion sent with a wrong token, the
  valid token saved again before the answer arrived, and the valid token
  still saved after the `401`

## Checked in production with `curl`

- The interface's page answers `200`
- The delivered code carries the comparison between the saved token and the
  one sent
