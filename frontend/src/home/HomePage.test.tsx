import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { readToken, saveToken } from "../auth/tokenStorage.ts";
import i18n from "../i18n/index.ts";
import { resources } from "../i18n/resources.ts";
import { jsonResponse, networkDown } from "../test-utils.ts";
import { HomePage } from "./HomePage.tsx";

const texts = resources.en.translation;
const fetchMock = vi.fn<typeof fetch>();
const anaAccount = { id: 7, name: "Ana" };
const loggedInAsAna = i18n.t("loggedInAs", { name: anaAccount.name });
const logoutAnswers = [
  { answer: "answers", setUp: () => undefined },
  {
    answer: "cannot be reached",
    setUp: () => fetchMock.mockImplementation(networkDown),
  },
  {
    answer: "does not answer",
    setUp: () =>
      fetchMock.mockReturnValue(new Promise<Response>(() => undefined)),
  },
];

function openHomePage() {
  render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<p>The login page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function clickLogOut() {
  await userEvent.click(screen.getByRole("button", { name: texts.logOut }));
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  fetchMock
    .mockResolvedValueOnce(jsonResponse(200, anaAccount))
    .mockResolvedValue(new Response(null, { status: 204 }));
  saveToken("abc123");
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

test("asks the API for the account that is logged in", async () => {
  openHomePage();
  await screen.findByText(loggedInAsAna);

  expect(fetchMock.mock.calls[0][0]).toBe("https://api.test/api/users/me/");
});

test("shows the name of the account that is logged in", async () => {
  openHomePage();

  expect(await screen.findByText(loggedInAsAna)).toBeInTheDocument();
});

test("loads the name again when the person tries again", async () => {
  fetchMock.mockReset();
  fetchMock
    .mockImplementationOnce(networkDown)
    .mockResolvedValue(jsonResponse(200, anaAccount));
  openHomePage();

  await userEvent.click(
    await screen.findByRole("button", { name: texts.tryAgain }),
  );

  expect(await screen.findByText(loggedInAsAna)).toBeInTheDocument();
});

test("goes back to the login when the API refuses the token", async () => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(jsonResponse(401, { detail: "Invalid token." }));

  openHomePage();

  expect(await screen.findByText("The login page")).toBeInTheDocument();
});

test("shows a message to try again when the name cannot be loaded", async () => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(networkDown);

  openHomePage();

  expect(await screen.findByRole("alert")).toHaveTextContent(
    texts.unexpectedError,
  );
});

test("shows the message the API sends when the name cannot be loaded", async () => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(
    jsonResponse(500, { detail: "A server error occurred." }),
  );

  openHomePage();

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "A server error occurred.",
  );
});

test("tells the API to end the session on logging out", async () => {
  openHomePage();
  await clickLogOut();

  const [url, init] = fetchMock.mock.calls[1];
  expect(url).toBe("https://api.test/api/auth/logout/");
  expect(init?.method).toBe("POST");
});

test("sends the token with the logout call", async () => {
  openHomePage();
  await clickLogOut();

  expect(
    new Headers(fetchMock.mock.calls[1][1]?.headers).get("Authorization"),
  ).toBe("Token abc123");
});

test.each(logoutAnswers)(
  "forgets the token on logging out when the API $answer",
  async ({ setUp }) => {
    setUp();
    openHomePage();

    await clickLogOut();

    expect(readToken()).toBeNull();
  },
);

test.each(logoutAnswers)(
  "opens the login on logging out when the API $answer",
  async ({ setUp }) => {
    setUp();
    openHomePage();

    await clickLogOut();

    expect(await screen.findByText("The login page")).toBeInTheDocument();
  },
);
