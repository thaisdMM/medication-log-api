import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { saveToken } from "../auth/tokenStorage.ts";
import i18n from "../i18n/index.ts";
import { resources } from "../i18n/resources.ts";
import {
  type Answer,
  apiAnswer,
  networkDown,
  noContent,
} from "../test-utils.ts";
import { AccountPage } from "./AccountPage.tsx";

const texts = resources.en.translation;
const fetchMock = vi.fn<typeof fetch>();
const LINK_URL = "https://api.test/api/telegram/link/";
const LINKED_AT = new Date(2026, 11, 14, 14, 5);

const linkedSince = i18n.t("linkedSince", { date: LINKED_AT });
const notLinked = apiAnswer(404, {
  detail: "No Telegram link for this account.",
});
const linked = apiAnswer(200, { linked_at: LINKED_AT.toISOString() });
const refusedToken = apiAnswer(401, { detail: "Invalid token." });

const answers: Record<string, Answer> = {};

function callsWith(method: string) {
  return fetchMock.mock.calls.filter(([, init]) => init?.method === method);
}

function openAccountPage() {
  render(
    <MemoryRouter initialEntries={["/account"]}>
      <Routes>
        <Route path="/account" element={<AccountPage />} />
        <Route path="/" element={<p>The home page</p>} />
        <Route path="/login" element={<p>The login page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function click(button: string) {
  await userEvent.click(await screen.findByRole("button", { name: button }));
}

async function openLinkedAndConfirmUnlink() {
  answers.GET = linked;
  openAccountPage();
  await click(texts.unlink);
  await click(texts.confirmUnlink);
}

beforeEach(() => {
  answers.GET = notLinked;
  answers.DELETE = noContent;
  fetchMock.mockImplementation((url, init) => {
    if (url !== LINK_URL) {
      throw new Error(`The test set no answer for ${String(url)}.`);
    }
    return answers[String(init?.method)]();
  });
  vi.stubGlobal("fetch", fetchMock);
  saveToken("abc123");
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

test("says what linking Telegram is for when the account is not linked", async () => {
  openAccountPage();

  expect(await screen.findByText(texts.telegramPurpose)).toBeInTheDocument();
});

test("shows since when the account is linked", async () => {
  answers.GET = linked;

  openAccountPage();

  expect(
    await screen.findByText("Linked since December 14, 2026"),
  ).toBeInTheDocument();
});

test("goes back to the list", async () => {
  openAccountPage();

  await userEvent.click(screen.getByRole("link", { name: texts.backToList }));

  expect(screen.getByText("The home page")).toBeInTheDocument();
});

test("shows a message when the link cannot be loaded", async () => {
  answers.GET = networkDown;

  openAccountPage();

  expect(await screen.findByRole("alert")).toHaveTextContent(
    texts.unexpectedError,
  );
});

test("loads the link again when the person tries again", async () => {
  answers.GET = networkDown;
  openAccountPage();
  await screen.findByRole("alert");
  answers.GET = linked;

  await click(texts.tryAgain);

  expect(await screen.findByText(linkedSince)).toBeInTheDocument();
});

test("goes to the login when the API refuses the token on opening", async () => {
  answers.GET = refusedToken;

  openAccountPage();

  expect(await screen.findByText("The login page")).toBeInTheDocument();
});

test("asks for a confirmation before unlinking", async () => {
  answers.GET = linked;
  openAccountPage();

  await click(texts.unlink);

  expect(screen.getByText(texts.unlinkQuestion)).toBeInTheDocument();
});

test("unlinks nothing before the person confirms", async () => {
  answers.GET = linked;
  openAccountPage();

  await click(texts.unlink);

  expect(callsWith("DELETE")).toHaveLength(0);
});

test("closes the confirmation when the person cancels", async () => {
  answers.GET = linked;
  openAccountPage();
  await click(texts.unlink);

  await click(texts.cancel);

  expect(screen.queryByText(texts.unlinkQuestion)).not.toBeInTheDocument();
});

test("tells the API to unlink when the person confirms", async () => {
  await openLinkedAndConfirmUnlink();

  expect(callsWith("DELETE")).toHaveLength(1);
});

test.each([
  ["the account is unlinked", noContent],
  ["the account was not linked any more", notLinked],
])("says what linking Telegram is for when %s", async (_case, answer) => {
  answers.DELETE = answer;

  await openLinkedAndConfirmUnlink();

  expect(await screen.findByText(texts.telegramPurpose)).toBeInTheDocument();
});

test("still shows the account is linked when it is not unlinked", async () => {
  answers.DELETE = networkDown;

  await openLinkedAndConfirmUnlink();
  await screen.findByRole("alert");

  expect(screen.getByText(linkedSince)).toBeInTheDocument();
});
