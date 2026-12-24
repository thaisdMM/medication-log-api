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
const LINK_URL = "https://api.test/api/telegram/link/";
const notLinked = apiAnswer(404, { detail: "No Telegram link." });
const linked = apiAnswer(200, { linked_at: "2026-12-15T10:00:00Z" });
const IGNORE_HIDDEN_CONTENTS = '[aria-hidden="true"] *';

type OtherAnswers = { logout?: Answer; link?: Answer };

function answerAccountAndListWith(
  listAnswer: Answer,
  { logout = noContent, link = notLinked }: OtherAnswers = {},
) {
  answerByAddress(fetchMock, {
    [ME_URL]: apiAnswer(200, anaAccount),
    [LIST_URL]: listAnswer,
    [LOGOUT_URL]: logout,
    [LINK_URL]: link,
  });
}

function answerAccountAndList(
  medications: unknown[],
  otherAnswers?: OtherAnswers,
) {
  answerAccountAndListWith(apiAnswer(200, medications), otherAnswers);
}

function answerTelegramWith(link: Answer) {
  answerAccountAndList([dipirona], { link });
}

function answerWithoutTheName() {
  answerByAddress(fetchMock, {
    [ME_URL]: networkDown,
    [LIST_URL]: apiAnswer(200, [dipirona]),
    [LOGOUT_URL]: noContent,
    [LINK_URL]: notLinked,
  });
}

function callsTo(url: string) {
  return fetchMock.mock.calls.filter(([calledUrl]) => calledUrl === url);
}

const logoutAnswers = [
  { answer: "answers", setUp: () => undefined },
  {
    answer: "cannot be reached",
    setUp: () => answerAccountAndList([], { logout: networkDown }),
  },
  {
    answer: "does not answer",
    setUp: () => answerAccountAndList([], { logout: neverAnswers }),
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
        <Route
          path="/account-settings"
          element={<p>The account settings page</p>}
        />
      </Routes>
    </MemoryRouter>,
  );
}

function topBar() {
  return within(screen.getByRole("banner"));
}

function telegramCard() {
  return within(screen.getByRole("region", { name: texts.telegram }));
}

function shownInCard(text: string) {
  return telegramCard().queryByText(text, { ignore: IGNORE_HIDDEN_CONTENTS });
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

test("asks the API whether Telegram is linked", async () => {
  openHomePage();
  await telegramCard().findByRole("link", { name: texts.linkTelegram });

  expect(callsTo(LINK_URL)).toHaveLength(1);
});

test("says Telegram is linked when it is", async () => {
  answerTelegramWith(linked);
  openHomePage();
  await telegramCard().findByRole("link", { name: texts.manageTelegram });

  expect(shownInCard(texts.telegramLinked)).toBeInTheDocument();
});

test("leaves the explanation out when Telegram is linked", async () => {
  answerTelegramWith(linked);
  openHomePage();
  await telegramCard().findByRole("link", { name: texts.manageTelegram });

  expect(shownInCard(texts.telegramCardPurpose)).not.toBeInTheDocument();
});

const telegramUnknown = [
  ["cannot be reached", networkDown],
  ["fails", apiAnswer(500, { detail: "A server error occurred." })],
] as const;

test.each([...telegramUnknown, ["is missing", notLinked] as const])(
  "explains Telegram when the link %s",
  async (_case, answer) => {
    answerTelegramWith(answer);
    openHomePage();
    await telegramCard().findByRole("link");

    expect(shownInCard(texts.telegramCardPurpose)).toBeInTheDocument();
  },
);

test.each(telegramUnknown)(
  "offers only to open the Telegram page when the link %s",
  async (_case, answer) => {
    answerTelegramWith(answer);
    openHomePage();
    await telegramCard().findByRole("link");

    expect(
      telegramCard()
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual([texts.openTelegramPage]);
  },
);

test("shows no error for Telegram when the link cannot be loaded", async () => {
  answerTelegramWith(networkDown);
  openHomePage();
  await telegramCard().findByRole("link");

  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("says the Telegram card is loading while the link is being asked", () => {
  answerTelegramWith(neverAnswers);

  openHomePage();

  expect(telegramCard().getByRole("status")).toHaveTextContent(texts.loading);
});

test("leaves the explanation out while the link is being asked", () => {
  answerTelegramWith(neverAnswers);

  openHomePage();

  expect(shownInCard(texts.telegramCardPurpose)).not.toBeInTheDocument();
});

test("offers nothing to open in the Telegram card while the link is being asked", () => {
  answerTelegramWith(neverAnswers);

  openHomePage();

  expect(telegramCard().queryByRole("link")).not.toBeInTheDocument();
});

test.each([
  ["arrives", linked],
  ["cannot be loaded", networkDown],
])(
  "stops saying the Telegram card is loading when the link %s",
  async (_case, answer) => {
    answerTelegramWith(answer);

    openHomePage();
    await telegramCard().findByRole("link");

    expect(telegramCard().queryByRole("status")).not.toBeInTheDocument();
  },
);

test("puts the Telegram card before the medications", async () => {
  openHomePage();

  const title = await screen.findByRole("heading", {
    name: texts.yourMedications,
  });

  expect(
    screen
      .getByRole("region", { name: texts.telegram })
      .compareDocumentPosition(title),
  ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
});

function accountSettingsCard() {
  return within(screen.getByRole("region", { name: texts.accountSettings }));
}

test.each([
  ["the link for phones", () => screen, texts.accountSettings],
  ["the card for computers", accountSettingsCard, texts.openSettings],
])(
  "opens the account settings page from %s",
  async (_case, place, linkName) => {
    openHomePage();

    await userEvent.click(place().getByRole("link", { name: linkName }));

    expect(screen.getByText("The account settings page")).toBeInTheDocument();
  },
);

test("puts the link to the account settings after the medications", async () => {
  openHomePage();

  const list = await screen.findByRole("list");

  expect(
    list.compareDocumentPosition(
      screen.getByRole("link", { name: texts.accountSettings }),
    ),
  ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
});

test.each([
  ["not linked", notLinked, texts.linkTelegram],
  ["linked", linked, texts.manageTelegram],
  ["unknown", networkDown, texts.openTelegramPage],
])(
  "opens the Telegram page from the card when Telegram is %s",
  async (_case, answer, linkName) => {
    answerTelegramWith(answer);
    openHomePage();
    await screen.findByText(dipirona.name);

    await userEvent.click(
      await telegramCard().findByRole("link", { name: linkName }),
    );

    expect(screen.getByText("The Telegram page")).toBeInTheDocument();
  },
);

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
    [LINK_URL]: notLinked,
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
    [LINK_URL]: neverAnswers,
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
  ["name", ME_URL],
  ["medications", LIST_URL],
  ["Telegram link", LINK_URL],
])(
  "goes to the login when the API refuses the token on loading the %s",
  async (_piece, refusedUrl) => {
    answerByAddress(fetchMock, {
      [ME_URL]: neverAnswers,
      [LIST_URL]: neverAnswers,
      [LINK_URL]: neverAnswers,
      [refusedUrl]: apiAnswer(401, { detail: "Invalid token." }),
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
