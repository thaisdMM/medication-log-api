import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "./App.tsx";
import { saveToken } from "./auth/tokenStorage.ts";
import { resources } from "./i18n/resources.ts";
import { answerByAddress, apiAnswer, dipirona } from "./test-utils.ts";

const texts = resources.en.translation;

function openAddress(address: string) {
  render(
    <MemoryRouter initialEntries={[address]}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  const fetchMock = vi.fn<typeof fetch>();
  answerByAddress(fetchMock, {
    "https://api.test/api/users/me/": apiAnswer(200, { id: 7, name: "Ana" }),
    "https://api.test/api/medications/": apiAnswer(200, []),
    "https://api.test/api/medications/1/": apiAnswer(200, dipirona),
    "https://api.test/api/telegram/link/": apiAnswer(404, {}),
  });
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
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

  expect(await screen.findByLabelText(texts.name)).toHaveValue("Dipirona");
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

test("opens the sign-up page at its address", () => {
  openAddress("/signup");

  expect(
    screen.getByRole("button", { name: texts.createAccount }),
  ).toBeInTheDocument();
});
