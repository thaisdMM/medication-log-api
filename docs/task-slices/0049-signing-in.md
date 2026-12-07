# Slice 8, task 8.4 — in progress

# Signing in

Four pull requests: the API client, the waiting screen, then logging in
and out, then signing up. The first two are merged.

## The API client

- `frontend/src/config.ts`: the API address from `VITE_API_URL`. Without
  it, the page stops with a message naming the variable
- `frontend/.env.example`: the local API address for `npm run dev`;
  `frontend/.env.production`: the production API address, read by every
  Cloudflare build
- `frontend/src/auth/tokenStorage.ts`: reads, saves and clears the token in
  the session storage
- `frontend/src/api/client.ts`, `apiRequest`:
  - calls a path on the API address with the saved token in the
    `Authorization` header and the body as JSON, and returns the answer's
    body
  - an error answer rejects with `ApiError`, its status and its body as
    the API sent it
  - the body is read as JSON only when the answer declares it, so an HTML
    error page rejects with its status and no body
  - a `401` to a call that carried a token clears the token
- `.env.example`: the local interface's address as an allowed CORS origin
- `package.json`: `"packageManager": "npm@11.19.1"`, so the Cloudflare
  build uses this npm instead of its image's default
- `frontend/src/config.test.ts`, `frontend/src/auth/tokenStorage.test.ts`
  and `frontend/src/api/client.test.ts`, new: the address read and the
  page stopped without it; the token kept in the session storage, read
  back and cleared; the path, the token header, no header without a token,
  the JSON body, the body returned, nothing returned for no content, the
  HTML error, the error body, the refused token cleared. `fetch` is a
  Vitest mock
- Each new test seen failing against a deliberate break:
  - Token saved in the local storage — the token was found outside the
    session storage
  - Token never read — the saved token was not read back
  - Token never cleared — the token was still there after clearing
  - Fixed API address — the address from the environment was ignored
  - Missing address accepted — the page did not stop
  - Path dropped — the call went to the API root
  - Token not sent — the authorization header was missing
  - Header sent without a token — an authorization header went with no
    token saved
  - Body not turned into JSON — the body sent was not JSON
  - JSON content type not declared — the body went without its content type
  - Answer body dropped — the call returned nothing
  - Every answer read as JSON — the empty answer and the HTML error page
    made the call fail
  - Error answer returned as a success — the call did not reject
  - Refused token kept — the token stayed after the API refused it
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- Pull request merged with every CI check passing; Cloudflare built it.
  Nothing on screen changed yet

## The waiting screen

- `frontend/src/server/waitForServer.ts`: asks `/healthz/` again three
  seconds after each failed answer, for up to ninety seconds. Each check
  is cut at that limit by its own timer. Only a success answer counts
- `frontend/src/server/ServerWakeUp.tsx`:
  - "Starting the server…" while waiting, and the page once the API
    answers
  - after the limit, "The server did not answer." and a "Try again" button
    that starts the wait again
  - leaving the screen cancels the wait
- `frontend/src/i18n/`: the screen's texts in an English translation file,
  through `i18next` and `react-i18next`, with typed keys
- `frontend/src/main.tsx`: the page opens behind the waiting screen
- `frontend/src/server/ServerWakeUp.test.tsx`, new: the health check
  called; the waiting message without the page; a new check after the
  pause; an error answer keeps the screen waiting; the page once the API
  answers; giving up at ninety seconds and not before; giving up on time
  while a check hangs; "Try again". The clock is Vitest's fake timers;
  `@testing-library/user-event` clicks the button
- Each new test seen failing against a deliberate break:
  - Wrong health check path — the call went elsewhere
  - Waiting message removed — the message was not shown
  - Pause doubled — the second check did not come after the pause
  - Error answer counted as up — the page was shown while the API answered
    with an error
  - Page never shown — the screen gave up although the API answered
  - Limit at sixty seconds — the screen gave up before ninety seconds
  - Limit at a hundred and twenty seconds — the screen still waited at
    ninety seconds
  - No time limit on each check — the screen kept waiting past the limit
    while a check hung
  - "Try again" does nothing — the page did not come back after the API
    answered
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`
  and `npm run build` pass
- Pull request merged with every CI check passing; Cloudflare built it
- Production, from outside, with `curl`:
  - the interface's page — carries the waiting screen and the production
    API address
  - `/healthz/` with the interface's address as `Origin` — `200`, its
    origin allowed back

**Found while testing:** `AbortSignal.timeout` in jsdom runs on a clock the
fake timers do not reach, so each check's limit uses its own timer. Under
the fake clock the `user-event` click never finished, so the "Try again"
test switches back to real timers before the click.

**Deviations from the task text:** the first pull request was split in
two, the API client and the waiting screen, to keep each one small.
`react-router` is installed with the login, its first use.

**What this locks in for the rest of the task:** every call goes through
`apiRequest`, so the login and sign-up forms get the token header, the
error bodies as sent and the refused token cleared without more code. The
page already waits for the API before any form is shown.
