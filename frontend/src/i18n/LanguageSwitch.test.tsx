import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "../App.tsx";
import { saveToken } from "../auth/tokenStorage.ts";
import { PATHS } from "../paths.ts";
import { type Answer, apiAnswer, networkDown } from "../test-utils.ts";
import { readLanguage } from "./languageStorage.ts";
import { LANGUAGES, type Language, resources } from "./resources.ts";

const english = resources.en.translation;
const portuguese = resources["pt-BR"].translation;

function openLoginPage() {
  open(PATHS.login);
}

function openSignUpPage() {
  open(PATHS.signUp);
}

function openAccountSettings() {
  saveToken("abc123");
  open(PATHS.accountSettings);
}

function open(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

function button(name: string) {
  return screen.getByRole("button", { name });
}

function languageButton(language: Language) {
  const name = LANGUAGES.find(({ code }) => code === language)?.name;
  return screen.getByRole("button", { name });
}

const PAGES = [
  { page: "login", openPage: openLoginPage, text: "logIn" },
  { page: "sign-up", openPage: openSignUpPage, text: "createAccount" },
  {
    page: "account settings",
    openPage: openAccountSettings,
    text: "logOutEverywhere",
  },
] as const;

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn<typeof fetch>());
});

afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

test.each(PAGES)(
  "choosing Portuguese on the $page page changes its texts",
  async ({ openPage, text }) => {
    openPage();

    await userEvent.click(languageButton("pt-BR"));

    expect(button(portuguese[text])).toBeInTheDocument();
  },
);

test.each(PAGES)(
  "choosing Portuguese on the $page page saves the choice",
  async ({ openPage }) => {
    openPage();

    await userEvent.click(languageButton("pt-BR"));

    expect(readLanguage()).toBe("pt-BR");
  },
);

test("choosing English after Portuguese brings the English texts back", async () => {
  openLoginPage();
  await userEvent.click(languageButton("pt-BR"));

  await userEvent.click(languageButton("en"));

  expect(button(english.logIn)).toBeInTheDocument();
});

test.each([
  {
    page: "login",
    openPage: openLoginPage,
    label: english.email,
    translatedLabel: portuguese.email,
  },
  {
    page: "sign-up",
    openPage: openSignUpPage,
    label: english.nameRequired,
    translatedLabel: portuguese.nameRequired,
  },
])(
  "choosing a language keeps what was typed on the $page page",
  async ({ openPage, label, translatedLabel }) => {
    openPage();
    await userEvent.type(screen.getByLabelText(label), "ana@example.com");

    await userEvent.click(languageButton("pt-BR"));

    expect(screen.getByLabelText(translatedLabel)).toHaveValue(
      "ana@example.com",
    );
  },
);

test("marks the language the page opens in", () => {
  openLoginPage();

  expect(languageButton("en")).toBePressed();
  expect(languageButton("pt-BR")).not.toBePressed();
});

test("marks the chosen language", async () => {
  openLoginPage();

  await userEvent.click(languageButton("pt-BR"));

  expect(languageButton("pt-BR")).toBePressed();
  expect(languageButton("en")).not.toBePressed();
});

test("tells the screen reader the chosen language of the page", async () => {
  openLoginPage();

  await userEvent.click(languageButton("pt-BR"));

  expect(document.documentElement).toHaveAttribute("lang", "pt-BR");
});

test.each(LANGUAGES)(
  "tells the screen reader that $name is written in its own language",
  ({ code }) => {
    openLoginPage();

    expect(languageButton(code)).toHaveAttribute("lang", code);
  },
);

const SCREEN_ERRORS: {
  action: string;
  openPage: () => void;
  clicks: string[];
  answer: Answer;
  text: "unexpectedError" | "deletionNotConfirmed";
}[] = [
  {
    action: "logging in",
    openPage: openLoginPage,
    clicks: [english.logIn],
    answer: networkDown,
    text: "unexpectedError",
  },
  {
    action: "creating the account",
    openPage: openSignUpPage,
    clicks: [english.createAccount],
    answer: networkDown,
    text: "unexpectedError",
  },
  {
    action: "logging out on every device",
    openPage: openAccountSettings,
    clicks: [english.logOutEverywhere, english.confirmLogOutEverywhere],
    answer: networkDown,
    text: "unexpectedError",
  },
  {
    action: "deleting the account with no answer",
    openPage: openAccountSettings,
    clicks: [english.deleteAccount, english.confirmDelete],
    answer: networkDown,
    text: "deletionNotConfirmed",
  },
  {
    action: "deleting the account with a server error",
    openPage: openAccountSettings,
    clicks: [english.deleteAccount, english.confirmDelete],
    answer: apiAnswer(500, {}),
    text: "unexpectedError",
  },
];

test.each(SCREEN_ERRORS)(
  "choosing Portuguese translates the error shown after $action",
  async ({ openPage, clicks, answer, text }) => {
    vi.mocked(fetch).mockImplementation(answer);
    openPage();
    for (const name of clicks) {
      await userEvent.click(button(name));
    }
    await screen.findByText(english[text]);

    await userEvent.click(languageButton("pt-BR"));

    expect(screen.getByRole("alert")).toHaveTextContent(portuguese[text]);
  },
);
