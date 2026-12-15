import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { LoginPage } from "../auth/LoginPage.tsx";
import { readToken, saveToken } from "../auth/tokenStorage.ts";
import { resources } from "../i18n/resources.ts";
import {
  type Answer,
  answerByAddress,
  apiAnswer,
  networkDown,
  noContent,
} from "../test-utils.ts";
import { AccountSettingsPage } from "./AccountSettingsPage.tsx";

const texts = resources.en.translation;
const fetchMock = vi.fn<typeof fetch>();
const LOGOUT_ALL_URL = "https://api.test/api/auth/logoutall/";

function answerLogOutEverywhereWith(answer: Answer) {
  answerByAddress(fetchMock, { [LOGOUT_ALL_URL]: answer });
}

function openAccountSettings() {
  render(
    <MemoryRouter initialEntries={["/account-settings"]}>
      <Routes>
        <Route path="/account-settings" element={<AccountSettingsPage />} />
        <Route path="/" element={<p>The home page</p>} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

async function click(button: string) {
  await userEvent.click(await screen.findByRole("button", { name: button }));
}

async function confirmLogOutEverywhere() {
  openAccountSettings();
  await click(texts.logOutEverywhere);
  await click(texts.confirmLogOutEverywhere);
}

beforeEach(() => {
  answerLogOutEverywhereWith(noContent);
  vi.stubGlobal("fetch", fetchMock);
  saveToken("abc123");
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

test("goes back to the medications", async () => {
  openAccountSettings();

  await userEvent.click(
    screen.getByRole("link", { name: texts.backToMedications }),
  );

  expect(screen.getByText("The home page")).toBeInTheDocument();
});

test("shows no log out button on the account settings page", () => {
  openAccountSettings();

  expect(
    screen.queryByRole("button", { name: texts.logOut }),
  ).not.toBeInTheDocument();
});

test("explains what logging out on every device does, Telegram included", () => {
  openAccountSettings();

  expect(screen.getByText(texts.logOutEverywhereInfo)).toBeInTheDocument();
});

test("asks for a confirmation before logging out on every device", async () => {
  openAccountSettings();

  await click(texts.logOutEverywhere);

  expect(screen.getByText(texts.logOutEverywhereQuestion)).toBeInTheDocument();
});

test("logs out nothing before the person confirms", async () => {
  openAccountSettings();

  await click(texts.logOutEverywhere);

  expect(fetchMock).not.toHaveBeenCalled();
});

test("closes the confirmation when the person cancels", async () => {
  openAccountSettings();
  await click(texts.logOutEverywhere);

  await click(texts.cancel);

  expect(
    screen.queryByText(texts.logOutEverywhereQuestion),
  ).not.toBeInTheDocument();
});

test("tells the API to log out every device when the person confirms", async () => {
  await confirmLogOutEverywhere();

  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe(LOGOUT_ALL_URL);
  expect(init?.method).toBe("POST");
});

test("forgets the token of this tab after logging out on every device", async () => {
  await confirmLogOutEverywhere();
  await screen.findByRole("button", { name: texts.logIn });

  expect(readToken()).toBeNull();
});

test("tells on the login that every device was logged out", async () => {
  await confirmLogOutEverywhere();

  expect(await screen.findByRole("status")).toHaveTextContent(
    texts.loggedOutEverywhere,
  );
});

test("shows a message when the API cannot be reached", async () => {
  answerLogOutEverywhereWith(networkDown);

  await confirmLogOutEverywhere();

  expect(await screen.findByRole("alert")).toHaveTextContent(
    texts.unexpectedError,
  );
});

test("keeps the token when the API cannot be reached", async () => {
  answerLogOutEverywhereWith(networkDown);

  await confirmLogOutEverywhere();
  await screen.findByRole("alert");

  expect(readToken()).toBe("abc123");
});

test("logs out on every device when the person tries again after a failure", async () => {
  answerLogOutEverywhereWith(networkDown);
  await confirmLogOutEverywhere();
  await screen.findByRole("alert");
  answerLogOutEverywhereWith(noContent);

  await click(texts.confirmLogOutEverywhere);

  expect(await screen.findByRole("status")).toHaveTextContent(
    texts.loggedOutEverywhere,
  );
});

test("shows no notice on the login when the API refuses the token", async () => {
  answerLogOutEverywhereWith(apiAnswer(401, { detail: "Invalid token." }));

  await confirmLogOutEverywhere();
  await screen.findByRole("button", { name: texts.logIn });

  expect(screen.queryByRole("status")).not.toBeInTheDocument();
});

test("goes to the login when the API refuses the token", async () => {
  answerLogOutEverywhereWith(apiAnswer(401, { detail: "Invalid token." }));

  await confirmLogOutEverywhere();

  expect(
    await screen.findByRole("button", { name: texts.logIn }),
  ).toBeInTheDocument();
});
