import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { readToken, saveToken } from "../auth/tokenStorage.ts";
import i18n from "../i18n/index.ts";
import { resources } from "../i18n/resources.ts";
import {
  type Answer,
  answerByAddress,
  apiAnswer,
  networkDown,
  neverAnswers,
} from "../test-utils.ts";
import { HomePage } from "./HomePage.tsx";

const texts = resources.en.translation;
const fetchMock = vi.fn<typeof fetch>();
const anaAccount = { id: 7, name: "Ana" };
const loggedInAsAna = i18n.t("loggedInAs", { name: anaAccount.name });
const dipirona = {
  id: 1,
  name: "Dipirona",
  concentration_value: "500",
  concentration_unit: "mg",
  form: "tablet",
  state: "in_use",
};
const vitaminD = {
  id: 2,
  name: "Vitamin D",
  concentration_value: null,
  concentration_unit: "",
  form: "",
  state: "suspended",
};
const ME_URL = "https://api.test/api/users/me/";
const LIST_URL = "https://api.test/api/medications/";
const LOGOUT_URL = "https://api.test/api/auth/logout/";

const noContent: Answer = () =>
  Promise.resolve(new Response(null, { status: 204 }));

function answerAccountAndList(
  medications: unknown[],
  logoutAnswer: Answer = noContent,
) {
  answerByAddress(fetchMock, {
    [ME_URL]: apiAnswer(200, anaAccount),
    [LIST_URL]: apiAnswer(200, medications),
    [LOGOUT_URL]: logoutAnswer,
  });
}

function callsTo(url: string) {
  return fetchMock.mock.calls.filter(([calledUrl]) => calledUrl === url);
}

const logoutAnswers = [
  { answer: "answers", setUp: () => undefined },
  {
    answer: "cannot be reached",
    setUp: () => answerAccountAndList([], networkDown),
  },
  {
    answer: "does not answer",
    setUp: () => answerAccountAndList([], neverAnswers),
  },
];

function openHomePage() {
  render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<p>The login page</p>} />
        <Route path="/medications/new" element={<p>The new medication</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function clickLogOut() {
  await userEvent.click(screen.getByRole("button", { name: texts.logOut }));
}

async function medicationItem(name: string) {
  const item = (await screen.findByText(name)).closest("li");
  if (item === null) {
    throw new Error(`${name} is not inside a list item.`);
  }
  return within(item);
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  answerAccountAndList([dipirona, vitaminD]);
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

  expect(callsTo(ME_URL)).toHaveLength(1);
});

test("shows the name of the account that is logged in", async () => {
  openHomePage();

  expect(await screen.findByText(loggedInAsAna)).toBeInTheDocument();
});

test("asks the API for the medications of the account", async () => {
  openHomePage();
  await screen.findByText(dipirona.name);

  expect(callsTo(LIST_URL)).toHaveLength(1);
});

test("shows the medications in the order the API sends them", async () => {
  openHomePage();
  await screen.findByText(dipirona.name);

  const names = screen
    .getAllByRole("listitem")
    .map((item) => item.querySelector("strong")?.textContent);
  expect(names).toEqual([dipirona.name, vitaminD.name]);
});

test("shows the concentration of a medication with its unit", async () => {
  openHomePage();

  const item = await medicationItem(dipirona.name);

  expect(item.getByText(/500 mg/)).toBeInTheDocument();
});

test("shows the form of a medication", async () => {
  openHomePage();

  const item = await medicationItem(dipirona.name);

  expect(item.getByText(/tablet/)).toBeInTheDocument();
});

test.each([
  ["in use", dipirona.name, texts.states.in_use],
  ["suspended", vitaminD.name, texts.states.suspended],
])("shows the state of a medication %s", async (_state, name, label) => {
  openHomePage();

  const item = await medicationItem(name);

  expect(item.getByText(label)).toBeInTheDocument();
});

test.each([
  [
    "the concentration without a unit",
    { concentration_value: "2.5", concentration_unit: "", form: "" },
    "2.5",
  ],
  [
    "the form without a concentration",
    { concentration_value: null, concentration_unit: "", form: "drop" },
    "drop",
  ],
  [
    "the other unit",
    { concentration_value: "10", concentration_unit: "other", form: "" },
    `10 ${texts.units.other}`,
  ],
  [
    "the other form",
    { concentration_value: null, concentration_unit: "", form: "other" },
    texts.forms.other,
  ],
])("shows %s", async (_case, fields, details) => {
  answerAccountAndList([{ ...dipirona, ...fields }]);
  openHomePage();

  const item = await medicationItem(dipirona.name);

  expect(item.getByText(details)).toBeInTheDocument();
});

test("says there are no medications yet when the list is empty", async () => {
  answerAccountAndList([]);

  openHomePage();

  expect(await screen.findByText(texts.noMedicationsYet)).toBeInTheDocument();
});

test("opens the new medication page from the home page", async () => {
  openHomePage();

  await userEvent.click(
    await screen.findByRole("link", { name: texts.addMedication }),
  );

  expect(screen.getByText("The new medication")).toBeInTheDocument();
});

test("loads the name again when the person tries again", async () => {
  fetchMock.mockImplementationOnce(networkDown);
  openHomePage();

  await userEvent.click(
    await screen.findByRole("button", { name: texts.tryAgain }),
  );

  expect(await screen.findByText(loggedInAsAna)).toBeInTheDocument();
});

test("goes back to the login when the API refuses the token", async () => {
  fetchMock.mockImplementation(apiAnswer(401, { detail: "Invalid token." }));

  openHomePage();

  expect(await screen.findByText("The login page")).toBeInTheDocument();
});

test("shows a message to try again when the name cannot be loaded", async () => {
  answerByAddress(fetchMock, {
    [ME_URL]: networkDown,
    [LIST_URL]: apiAnswer(200, []),
  });

  openHomePage();

  expect(await screen.findByRole("alert")).toHaveTextContent(
    texts.unexpectedError,
  );
});

test("shows a message to try again when the medications cannot be loaded", async () => {
  answerByAddress(fetchMock, {
    [ME_URL]: apiAnswer(200, anaAccount),
    [LIST_URL]: networkDown,
  });

  openHomePage();

  expect(await screen.findByRole("alert")).toHaveTextContent(
    texts.unexpectedError,
  );
});

test("shows the message the API sends when the name cannot be loaded", async () => {
  answerByAddress(fetchMock, {
    [ME_URL]: apiAnswer(500, { detail: "A server error occurred." }),
    [LIST_URL]: apiAnswer(200, []),
  });

  openHomePage();

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "A server error occurred.",
  );
});

test("tells the API to end the session on logging out", async () => {
  openHomePage();
  await clickLogOut();

  expect(callsTo(LOGOUT_URL)[0][1]?.method).toBe("POST");
});

test("sends the token with the logout call", async () => {
  openHomePage();
  await clickLogOut();

  expect(
    new Headers(callsTo(LOGOUT_URL)[0][1]?.headers).get("Authorization"),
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
