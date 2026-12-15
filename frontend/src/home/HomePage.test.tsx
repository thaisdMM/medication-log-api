import { act, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { readToken, saveToken } from "../auth/tokenStorage.ts";
import { resources } from "../i18n/resources.ts";
import {
  type Answer,
  answerByAddress,
  apiAnswer,
  dipirona,
  medicationItem,
  networkDown,
  neverAnswers,
  noContent,
  vitaminD,
} from "../test-utils.ts";
import { HomePage } from "./HomePage.tsx";

const texts = resources.en.translation;
const fetchMock = vi.fn<typeof fetch>();
const anaAccount = { id: 7, name: "Ana" };
const ME_URL = "https://api.test/api/users/me/";
const LIST_URL = "https://api.test/api/medications/";
const LOGOUT_URL = "https://api.test/api/auth/logout/";

function answerAccountAndListWith(
  listAnswer: Answer,
  logoutAnswer: Answer = noContent,
) {
  answerByAddress(fetchMock, {
    [ME_URL]: apiAnswer(200, anaAccount),
    [LIST_URL]: listAnswer,
    [LOGOUT_URL]: logoutAnswer,
  });
}

function answerAccountAndList(medications: unknown[], logoutAnswer?: Answer) {
  answerAccountAndListWith(apiAnswer(200, medications), logoutAnswer);
}

function answerWithoutTheName() {
  answerByAddress(fetchMock, {
    [ME_URL]: networkDown,
    [LIST_URL]: apiAnswer(200, [dipirona]),
    [LOGOUT_URL]: noContent,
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
        <Route path="/telegram" element={<p>The Telegram page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

function topBar() {
  return within(screen.getByRole("banner"));
}

async function clickLogOut() {
  await userEvent.click(screen.getByRole("button", { name: texts.logOut }));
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
  await topBar().findByText(anaAccount.name);

  expect(callsTo(ME_URL)).toHaveLength(1);
});

test("greets the person by name at the top of the page", async () => {
  openHomePage();

  await topBar().findByText(anaAccount.name);

  expect(screen.getByRole("banner")).toHaveTextContent(
    `${texts.hello} ${anaAccount.name}`,
  );
});

test("has the button to log out at the top of the page", () => {
  openHomePage();

  expect(
    topBar().getByRole("button", { name: texts.logOut }),
  ).toBeInTheDocument();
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

  expect(item.getByText(new RegExp(label))).toBeInTheDocument();
});

test.each([
  [
    "the concentration without a unit",
    { concentration_value: "2.5", concentration_unit: "", form: "" },
    `2.5 · ${texts.states.in_use}`,
  ],
  [
    "the form without a concentration",
    { concentration_value: null, concentration_unit: "", form: "drop" },
    `${texts.forms.drop} · ${texts.states.in_use}`,
  ],
  [
    "the other unit",
    { concentration_value: "10", concentration_unit: "other", form: "" },
    `10 ${texts.units.other} · ${texts.states.in_use}`,
  ],
  [
    "the other form",
    { concentration_value: null, concentration_unit: "", form: "other" },
    `${texts.forms.other} · ${texts.states.in_use}`,
  ],
  [
    "only the state when there is nothing else",
    { concentration_value: null, concentration_unit: "", form: "" },
    texts.states.in_use,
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

test("offers to add a medication before the list", async () => {
  openHomePage();

  const list = await screen.findByRole("list");

  expect(
    screen
      .getByRole("link", { name: texts.addMedication })
      .compareDocumentPosition(list),
  ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
});

test.each([
  ["are loading", neverAnswers],
  ["cannot be loaded", networkDown],
])(
  "offers to add a medication when the medications %s",
  async (_case, answer) => {
    answerAccountAndListWith(answer);

    openHomePage();
    await topBar().findByText(anaAccount.name);

    expect(
      screen.getByRole("link", { name: texts.addMedication }),
    ).toBeInTheDocument();
  },
);

test("says the medications are loading", () => {
  answerAccountAndListWith(neverAnswers);

  openHomePage();

  expect(screen.getByText(texts.loadingMedications)).toBeInTheDocument();
});

test("stops saying the medications are loading when they arrive", async () => {
  openHomePage();
  await screen.findByText(dipirona.name);

  expect(screen.queryByText(texts.loadingMedications)).not.toBeInTheDocument();
});

test("stops saying the medications are loading when they cannot be loaded", async () => {
  answerAccountAndListWith(networkDown);

  openHomePage();
  await screen.findByRole("alert");

  expect(screen.queryByText(texts.loadingMedications)).not.toBeInTheDocument();
});

test("opens the new medication page from the home page", async () => {
  openHomePage();

  await userEvent.click(
    await screen.findByRole("link", { name: texts.addMedication }),
  );

  expect(screen.getByText("The new medication")).toBeInTheDocument();
});

test("opens the Telegram page from the home page", async () => {
  openHomePage();

  await userEvent.click(screen.getByRole("link", { name: texts.telegram }));

  expect(screen.getByText("The Telegram page")).toBeInTheDocument();
});

test("shows the medications when the name cannot be loaded", async () => {
  answerWithoutTheName();

  openHomePage();

  expect(await screen.findByText(dipirona.name)).toBeInTheDocument();
});

test("says the name could not be loaded when only the name fails", async () => {
  answerWithoutTheName();

  openHomePage();

  expect(await screen.findByRole("alert")).toHaveTextContent(
    texts.nameNotLoaded,
  );
});

test("loads the name again when the person tries again after only the name failed", async () => {
  answerWithoutTheName();
  openHomePage();
  await screen.findByRole("alert");
  answerAccountAndList([dipirona]);

  await userEvent.click(screen.getByRole("button", { name: texts.tryAgain }));

  expect(await topBar().findByText(anaAccount.name)).toBeInTheDocument();
});

test("does not ask for the medications again when only the name is tried again", async () => {
  answerWithoutTheName();
  openHomePage();
  await screen.findByText(dipirona.name);
  await screen.findByRole("alert");
  answerAccountAndList([dipirona]);

  await userEvent.click(screen.getByRole("button", { name: texts.tryAgain }));
  await topBar().findByText(anaAccount.name);

  expect(callsTo(LIST_URL)).toHaveLength(1);
});

test("shows only the error of the medications when the name fails too", async () => {
  fetchMock.mockImplementation(networkDown);

  openHomePage();
  await screen.findByText(texts.unexpectedError);

  expect(screen.queryByText(texts.nameNotLoaded)).not.toBeInTheDocument();
});

test("says the name could not be loaded even when the API sends its own message", async () => {
  answerByAddress(fetchMock, {
    [ME_URL]: apiAnswer(500, { detail: "A server error occurred." }),
    [LIST_URL]: apiAnswer(200, [dipirona]),
  });

  openHomePage();

  expect(await screen.findByRole("alert")).toHaveTextContent(
    texts.nameNotLoaded,
  );
});

test("waits for the medications before saying the name could not be loaded", async () => {
  let failName = () => {};
  answerByAddress(fetchMock, {
    [ME_URL]: () =>
      new Promise((_resolve, reject) => {
        failName = () => reject(new TypeError("Failed to fetch"));
      }),
    [LIST_URL]: neverAnswers,
  });
  openHomePage();

  await act(async () => failName());

  expect(screen.queryByText(texts.nameNotLoaded)).not.toBeInTheDocument();
});

test("leaves the greeting out when the name cannot be loaded", async () => {
  answerWithoutTheName();

  openHomePage();
  await screen.findByText(dipirona.name);

  expect(screen.queryByText(new RegExp(texts.hello))).not.toBeInTheDocument();
});

test("logs out when the name cannot be loaded", async () => {
  answerWithoutTheName();
  openHomePage();
  await screen.findByText(dipirona.name);

  await clickLogOut();

  expect(screen.getByText("The login page")).toBeInTheDocument();
});

test.each([
  ["name", ME_URL, LIST_URL],
  ["medications", LIST_URL, ME_URL],
])(
  "goes to the login when the API refuses the token on loading the %s",
  async (_piece, refusedUrl, waitingUrl) => {
    answerByAddress(fetchMock, {
      [refusedUrl]: apiAnswer(401, { detail: "Invalid token." }),
      [waitingUrl]: neverAnswers,
    });

    openHomePage();

    expect(await screen.findByText("The login page")).toBeInTheDocument();
  },
);

test.each([
  [
    "a message to try again",
    "cannot be reached",
    networkDown,
    texts.unexpectedError,
  ],
  [
    "the message the API sends",
    "fails to list the medications",
    apiAnswer(500, { detail: "A server error occurred." }),
    "A server error occurred.",
  ],
])("shows %s when the API %s", async (_message, _case, answer, message) => {
  answerAccountAndListWith(answer);

  openHomePage();

  expect(await screen.findByRole("alert")).toHaveTextContent(message);
});

test("loads the medications again when the person tries again", async () => {
  answerAccountAndListWith(networkDown);
  openHomePage();
  await screen.findByRole("alert");
  answerAccountAndList([dipirona]);

  await userEvent.click(screen.getByRole("button", { name: texts.tryAgain }));

  expect(await screen.findByText(dipirona.name)).toBeInTheDocument();
});

test("greets the person after trying again when the name had failed too", async () => {
  fetchMock.mockImplementation(networkDown);
  openHomePage();
  await screen.findByRole("alert");
  answerAccountAndList([dipirona]);

  await userEvent.click(screen.getByRole("button", { name: texts.tryAgain }));

  expect(await topBar().findByText(anaAccount.name)).toBeInTheDocument();
});

test("does not ask for the name again when only the medications had failed", async () => {
  answerAccountAndListWith(networkDown);
  openHomePage();
  await screen.findByRole("alert");
  await topBar().findByText(anaAccount.name);
  answerAccountAndList([dipirona]);

  await userEvent.click(screen.getByRole("button", { name: texts.tryAgain }));
  await screen.findByText(dipirona.name);

  expect(callsTo(ME_URL)).toHaveLength(1);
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
