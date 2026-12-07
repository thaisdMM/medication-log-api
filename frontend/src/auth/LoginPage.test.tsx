import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { resources } from "../i18n/resources.ts";
import { jsonResponse } from "../test-utils.ts";
import { LoginPage } from "./LoginPage.tsx";
import { readToken, saveToken } from "./tokenStorage.ts";

const texts = resources.en.translation;
const fetchMock = vi.fn<typeof fetch>();
const credentialsError = "Unable to log in with the provided credentials.";

function openLoginPage() {
  render(
    <MemoryRouter initialEntries={["/login"]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<p>The home page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function logIn() {
  openLoginPage();
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(texts.email), "ana@example.com");
  await user.type(screen.getByLabelText(texts.password), "secret-words");
  await user.click(screen.getByRole("button", { name: texts.logIn }));
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockResolvedValue(
    jsonResponse(200, { token: "abc123", expiry: "2026-12-07T22:00:00Z" }),
  );
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

test("sends the email and password to the login", async () => {
  await logIn();

  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe("https://api.test/api/auth/login/");
  expect(init?.method).toBe("POST");
  expect(JSON.parse(String(init?.body))).toEqual({
    email: "ana@example.com",
    password: "secret-words",
  });
});

test("keeps the token the API answers with", async () => {
  await logIn();

  expect(readToken()).toBe("abc123");
});

test("opens the home page after logging in", async () => {
  await logIn();

  expect(await screen.findByText("The home page")).toBeInTheDocument();
});

test("shows a field's error under that field", async () => {
  const message = "Enter a valid email address.";
  fetchMock.mockResolvedValue(jsonResponse(400, { email: [message] }));

  await logIn();

  expect(screen.getByLabelText(texts.email)).toHaveAccessibleDescription(
    message,
  );
});

test("shows the wrong credentials error at the top of the form", async () => {
  fetchMock.mockResolvedValue(
    jsonResponse(400, { non_field_errors: [credentialsError] }),
  );

  await logIn();

  expect(screen.getByRole("alert")).toHaveTextContent(credentialsError);
});

test("shows at the top the error of a field the form does not show", async () => {
  fetchMock.mockResolvedValue(
    jsonResponse(400, { name: ["This field is required."] }),
  );

  await logIn();

  expect(screen.getByRole("alert")).toHaveTextContent(
    "This field is required.",
  );
});

test("shows a repeated message once", async () => {
  const required = "This field is required.";
  fetchMock.mockResolvedValue(
    jsonResponse(400, { name: [required], phone: [required] }),
  );

  await logIn();

  expect(screen.getAllByText(required)).toHaveLength(1);
});

test("keeps no token when the credentials are wrong", async () => {
  fetchMock.mockResolvedValue(
    jsonResponse(400, { non_field_errors: [credentialsError] }),
  );

  await logIn();

  expect(readToken()).toBeNull();
});

test("shows the message the API sends with its error", async () => {
  fetchMock.mockResolvedValue(
    jsonResponse(500, { detail: "A server error occurred." }),
  );

  await logIn();

  expect(screen.getByRole("alert")).toHaveTextContent(
    "A server error occurred.",
  );
});

test("clears the earlier errors when the login is sent again", async () => {
  fetchMock
    .mockResolvedValueOnce(
      jsonResponse(400, { non_field_errors: [credentialsError] }),
    )
    .mockReturnValue(new Promise<Response>(() => undefined));
  await logIn();

  await userEvent.click(screen.getByRole("button", { name: texts.logIn }));

  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test.each([
  [
    "the server cannot be reached",
    () => Promise.reject(new TypeError("Failed to fetch")),
  ],
  [
    "the API refuses without saying why",
    () => Promise.resolve(jsonResponse(400, {})),
  ],
  [
    "a refusal other than a bad request carries field errors",
    () => Promise.resolve(jsonResponse(403, { email: ["Not allowed."] })),
  ],
  [
    "the API's errors are not lists of messages",
    () => Promise.resolve(jsonResponse(400, { email: "Invalid." })),
  ],
  [
    "the server fails",
    () => Promise.resolve(new Response("Bad Gateway", { status: 502 })),
  ],
])("shows a message to try again when %s", async (_case, answer) => {
  fetchMock.mockImplementation(answer);

  await logIn();

  expect(screen.getByRole("alert")).toHaveTextContent(texts.unexpectedError);
});

test("blocks the button while the login is on its way", async () => {
  fetchMock.mockReturnValue(new Promise<Response>(() => undefined));

  await logIn();

  expect(screen.getByRole("button", { name: texts.logIn })).toBeDisabled();
});

test("sends a person who is signed in to the home page", () => {
  saveToken("abc123");

  openLoginPage();

  expect(screen.getByText("The home page")).toBeInTheDocument();
});
