import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "./App.tsx";
import { saveToken } from "./auth/tokenStorage.ts";
import { resources } from "./i18n/resources.ts";
import {
  type Answer,
  answerByAddress,
  apiAnswer,
  dipirona,
} from "./test-utils.ts";

const texts = resources.en.translation;

function openAddress(address: string) {
  render(
    <MemoryRouter initialEntries={[address]}>
      <App />
    </MemoryRouter>,
  );
}

const fetchMock = vi.fn<typeof fetch>();

function answerApi(changed: Record<string, Answer> = {}) {
  answerByAddress(fetchMock, {
    "https://api.test/api/users/me/": apiAnswer(200, { id: 7, name: "Ana" }),
    "https://api.test/api/medications/": apiAnswer(200, []),
    "https://api.test/api/medications/1/": apiAnswer(200, dipirona),
    "https://api.test/api/telegram/link/": apiAnswer(404, {}),
    "https://api.test/api/auth/login/": apiAnswer(200, {
      token: "abc123",
      expiry: "2026-12-07T22:00:00Z",
    }),
    ...changed,
  });
}

function refusedOnceThen(answer: Answer): Answer {
  let isRefused = false;
  return () => {
    if (isRefused) {
      return answer();
    }
    isRefused = true;
    return apiAnswer(401, { detail: "Invalid token." })();
  };
}

async function logIn() {
  const user = userEvent.setup();
  await user.type(await screen.findByLabelText(texts.email), "ana@example.com");
  await user.type(screen.getByLabelText(texts.password), "secret-words");
  await user.click(screen.getByRole("button", { name: texts.logIn }));
}

beforeEach(() => {
  answerApi();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

test("sends a person without a token to the login", () => {
  openAddress("/");

  expect(screen.getByRole("button", { name: texts.logIn })).toBeInTheDocument();
});

test("sends an unknown address to the home page", () => {
  saveToken("abc123");

  openAddress("/nowhere");

  expect(
    screen.getByRole("button", { name: texts.logOut }),
  ).toBeInTheDocument();
});

test("opens the new medication page at its address", () => {
  saveToken("abc123");

  openAddress("/medications/new");

  expect(screen.getByRole("button", { name: texts.save })).toBeInTheDocument();
});

test("sends a person without a token from the new medication page to the login", () => {
  openAddress("/medications/new");

  expect(screen.getByRole("button", { name: texts.logIn })).toBeInTheDocument();
});

test("opens the edit page of a medication at its address", async () => {
  saveToken("abc123");

  openAddress("/medications/1/edit");

  expect(await screen.findByLabelText(texts.nameRequired)).toHaveValue(
    "Dipirona",
  );
});

test("sends a person without a token from the edit page to the login", () => {
  openAddress("/medications/1/edit");

  expect(screen.getByRole("button", { name: texts.logIn })).toBeInTheDocument();
});

test("opens the Telegram page at its address", () => {
  saveToken("abc123");

  openAddress("/telegram");

  expect(
    screen.getByRole("heading", { name: texts.telegram }),
  ).toBeInTheDocument();
});

test("sends a person without a token from the Telegram page to the login", () => {
  openAddress("/telegram");

  expect(screen.getByRole("button", { name: texts.logIn })).toBeInTheDocument();
});

test("opens the account settings page at its address", () => {
  saveToken("abc123");

  openAddress("/account-settings");

  expect(
    screen.getByRole("button", { name: texts.logOutEverywhere }),
  ).toBeInTheDocument();
});

test("sends a person without a token from the account settings page to the login", () => {
  openAddress("/account-settings");

  expect(screen.getByRole("button", { name: texts.logIn })).toBeInTheDocument();
});

test.each([
  {
    address: "/telegram",
    page: "the Telegram page",
    button: texts.generateLink,
  },
  {
    address: "/medications/new",
    page: "the new medication page",
    button: texts.save,
  },
  {
    address: "/account-settings",
    page: "the account settings page",
    button: texts.logOutEverywhere,
  },
] as const)(
  "opens $page after a person without a token logs in from it",
  async ({ address, button }) => {
    openAddress(address);

    await logIn();

    expect(
      await screen.findByRole("button", { name: button }),
    ).toBeInTheDocument();
  },
);

test("opens the page again after logging in when the API refused the token on loading it", async () => {
  saveToken("old-token");
  answerApi({
    "https://api.test/api/telegram/link/": refusedOnceThen(apiAnswer(404, {})),
  });
  openAddress("/telegram");

  await logIn();

  expect(
    await screen.findByRole("button", { name: texts.generateLink }),
  ).toBeInTheDocument();
});

test("opens the page again after logging in when the API refused the token on saving", async () => {
  saveToken("old-token");
  answerApi({
    "https://api.test/api/medications/": refusedOnceThen(apiAnswer(200, [])),
  });
  openAddress("/medications/new");
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(texts.nameRequired), "Dipirona");
  await user.click(screen.getByRole("button", { name: texts.save }));

  await logIn();

  expect(
    await screen.findByRole("button", { name: texts.save }),
  ).toBeInTheDocument();
});

test("opens the sign-up page at its address", () => {
  openAddress("/signup");

  expect(
    screen.getByRole("button", { name: texts.createAccount }),
  ).toBeInTheDocument();
});

test.each([
  ["saving a new medication", "/medications/new", "button", texts.save],
  ["cancelling a new medication", "/medications/new", "button", texts.cancel],
  ["saving a changed medication", "/medications/1/edit", "button", texts.save],
  ["cancelling a change", "/medications/1/edit", "button", texts.cancel],
  ["leaving the Telegram page", "/telegram", "link", texts.backToMedications],
  [
    "leaving the account settings",
    "/account-settings",
    "link",
    texts.backToMedications,
  ],
  [
    "leaving a medication that cannot be loaded",
    "/medications/2/edit",
    "link",
    texts.backToMedications,
  ],
])(
  "moves the keyboard to the title of the list after %s",
  async (_case, address, role, name) => {
    saveToken("abc123");
    answerApi({
      "https://api.test/api/medications/2/": apiAnswer(404, {
        detail: "No Medication matches the given query.",
      }),
    });
    openAddress(address);
    const user = userEvent.setup();
    if (address === "/medications/new") {
      await user.type(screen.getByLabelText(texts.nameRequired), "Dipirona");
    }

    await user.click(await screen.findByRole(role, { name }));
    await screen.findByText(texts.noMedicationsYet);

    expect(
      screen.getByRole("heading", { name: texts.yourMedications }),
    ).toHaveFocus();
  },
);

test("leaves the keyboard at the start of the page when the site is opened", async () => {
  saveToken("abc123");

  openAddress("/");
  await screen.findByText(texts.noMedicationsYet);

  expect(document.body).toHaveFocus();
});

test("leaves the keyboard at the start of the page after logging in", async () => {
  openAddress("/");

  await logIn();
  await screen.findByText(texts.noMedicationsYet);

  expect(document.body).toHaveFocus();
});
