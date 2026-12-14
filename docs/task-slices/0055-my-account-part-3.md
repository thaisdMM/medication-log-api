# Slice 8, task 8.6, part 3 — done

# The login opens from one place when the API refuses the token

A refactor in its own pull request, after the two on linking Telegram. Nothing
changes on screen.

## What changed

- `useOpenLoginIfTokenRefused` holds the code that the confirmation, the
  medication form and the Telegram link request repeated: it opens the login
  when the API refuses the token, unless the person has already left the page,
  and tells the component to stop
- `useLoaded` keeps its own check, which follows each load and also guards the
  successful answer
- New test: going back from the login does not return to the list where the
  token was refused
- Seen failing against a deliberate break:
  - Refused page kept in the history — going back returned to the list
  - Refusal ignored — the login did not open in any of the three components
  - Login not opened — the same, in the three components
  - Late refusal opens the login — the page the person had opened was closed,
    in the three components
- Not tested: that the component stops after a refusal. The login replaces it
  either way, so the tests see no difference on screen
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- Pull request merged with every CI check passing; Cloudflare built it

## Checked in production with `curl`

- The interface's page and `/login` answer `200`
- The delivered code carries the shared hook, and the check for a refused
  token is no longer repeated in the three components
