import { act, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { QRCodeSVG } from "qrcode.react";
import { Link, MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { saveToken } from "../auth/tokenStorage.ts";
import i18n from "../i18n/index.ts";
import { resources } from "../i18n/resources.ts";
import {
  type Answer,
  apiAnswer,
  jsonResponse,
  losingFocus,
  networkDown,
  neverAnswers,
  noContent,
} from "../test-utils.ts";
import { TelegramPage } from "./TelegramPage.tsx";

const texts = resources.en.translation;
const fetchMock = vi.fn<typeof fetch>();
const LINK_URL = "https://api.test/api/telegram/link/";
const BOT_LINK = "https://t.me/medication_log_api_bot?start=first-code";
const NEW_BOT_LINK = "https://t.me/medication_log_api_bot?start=second-code";
const NOW = new Date(2026, 11, 14, 14, 5);
const EXPIRES_AT = new Date(2026, 11, 14, 14, 15);
const MINUTE = 60_000;

const linkedSince = i18n.t("linkedSince", { date: new Date(2026, 11, 14) });
const notLinked = apiAnswer(404, {
  detail: "No Telegram link for this account.",
});
const linked = apiAnswer(200, { linked_at: NOW.toISOString() });
const refusedToken = apiAnswer(401, { detail: "Invalid token." });

function botLinkAnswer(link: string, expiresAt = EXPIRES_AT) {
  return apiAnswer(201, { link, expires_at: expiresAt.toISOString() });
}

const newBotLinkAnswer = botLinkAnswer(
  NEW_BOT_LINK,
  new Date(EXPIRES_AT.getTime() + 10 * MINUTE),
);

const answers: Record<string, Answer> = {};

function callsWith(method: string) {
  return fetchMock.mock.calls.filter(([, init]) => init?.method === method);
}

function openTelegramPage() {
  render(
    <MemoryRouter initialEntries={["/telegram"]}>
      <Link to="/signup">Leave the page</Link>
      <Routes>
        <Route path="/telegram" element={<TelegramPage />} />
        <Route path="/" element={<p>The home page</p>} />
        <Route path="/login" element={<p>The login page</p>} />
        <Route path="/signup" element={<p>The sign-up page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function click(button: string) {
  await userEvent.click(await screen.findByRole("button", { name: button }));
}

async function openWithBotLink() {
  openTelegramPage();
  await click(texts.generateLink);
  await screen.findByRole("link", { name: texts.openTelegram });
}

async function checkAgainWithLateAnswer() {
  let answerNotLinked = () => {};
  answers.GET = () =>
    new Promise((resolve) => {
      answerNotLinked = () => resolve(jsonResponse(404, {}));
    });
  await click(texts.checkAgain);
  return () => answerNotLinked();
}

async function openNotLinkedYet() {
  await openWithBotLink();
  await click(texts.checkAgain);
  await screen.findByText(texts.notLinkedYet);
}

async function pass(milliseconds: number) {
  await act(() => vi.advanceTimersByTimeAsync(milliseconds));
}

async function openLinkedAndConfirmUnlink() {
  answers.GET = linked;
  openTelegramPage();
  await click(texts.unlink);
  await click(texts.confirmUnlink);
}

beforeEach(() => {
  vi.useFakeTimers({
    now: NOW,
    toFake: ["Date", "setInterval", "clearInterval"],
  });
  answers.GET = notLinked;
  answers.POST = botLinkAnswer(BOT_LINK);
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
  vi.useRealTimers();
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

test("offers to generate a link when the account is not linked", async () => {
  openTelegramPage();

  expect(
    await screen.findByRole("button", { name: texts.generateLink }),
  ).toBeInTheDocument();
});

test("creates no link before the person asks for one", async () => {
  openTelegramPage();
  await screen.findByRole("button", { name: texts.generateLink });

  expect(callsWith("POST")).toHaveLength(0);
});

test("shows since when the account is linked", async () => {
  answers.GET = linked;

  openTelegramPage();

  expect(
    await screen.findByText("Linked since December 14, 2026"),
  ).toBeInTheDocument();
});

test("says the page is loading", () => {
  answers.GET = neverAnswers;

  openTelegramPage();

  expect(screen.getByRole("status")).toHaveTextContent(texts.loading);
});

test("stops saying the page is loading when the link arrives", async () => {
  openTelegramPage();

  await screen.findByRole("button", { name: texts.generateLink });

  expect(screen.queryByText(texts.loading)).not.toBeInTheDocument();
});

test("stops saying the page is loading when the link cannot be loaded", async () => {
  answers.GET = networkDown;

  openTelegramPage();
  await screen.findByRole("alert");

  expect(screen.queryByText(texts.loading)).not.toBeInTheDocument();
});

test("goes back to the medications", async () => {
  openTelegramPage();

  await userEvent.click(
    screen.getByRole("link", { name: texts.backToMedications }),
  );

  expect(screen.getByText("The home page")).toBeInTheDocument();
});

test("shows a message when the link cannot be loaded", async () => {
  answers.GET = networkDown;

  openTelegramPage();

  expect(await screen.findByRole("alert")).toHaveTextContent(
    texts.unexpectedError,
  );
});

test("writes the date of the link in the language of the screen", async () => {
  await i18n.changeLanguage("pt-BR");
  answers.GET = linked;

  openTelegramPage();

  expect(await screen.findByText(/14 de dezembro de 2026/)).toBeInTheDocument();
});

test("loads the link again when the person tries again", async () => {
  answers.GET = networkDown;
  openTelegramPage();
  await screen.findByRole("alert");
  answers.GET = linked;

  await click(texts.tryAgain);

  expect(await screen.findByText(linkedSince)).toBeInTheDocument();
});

test("says the page is loading when the person tries again", async () => {
  answers.GET = networkDown;
  openTelegramPage();
  await screen.findByRole("alert");
  answers.GET = neverAnswers;

  await click(texts.tryAgain);

  expect(screen.getByRole("status")).toHaveTextContent(texts.loading);
});

test("goes to the login when the API refuses the token on opening", async () => {
  answers.GET = refusedToken;

  openTelegramPage();

  expect(await screen.findByText("The login page")).toBeInTheDocument();
});

test("opens the bot with the link generated", async () => {
  await openWithBotLink();

  expect(
    screen.getByRole("link", { name: texts.openTelegram }),
  ).toHaveAttribute("href", BOT_LINK);
});

test("opens the bot in another tab, so the page stays open", async () => {
  await openWithBotLink();

  expect(
    screen.getByRole("link", { name: texts.openTelegram }),
  ).toHaveAttribute("target", "_blank");
});

test("shows a QR code of the link generated", async () => {
  await openWithBotLink();

  const shown = screen.getByRole("img", { name: texts.qrCodeTitle });
  render(<QRCodeSVG value={BOT_LINK} marginSize={4} title="expected" />);
  const expected = screen.getByRole("img", { name: "expected" });
  expect(shown.innerHTML.replace(texts.qrCodeTitle, "expected")).toBe(
    expected.innerHTML,
  );
});

test("shows until when the link is valid", async () => {
  await openWithBotLink();

  expect(screen.getByText("Valid until 14:15")).toBeInTheDocument();
});

test.each([
  [
    "a message to try again",
    "cannot be reached",
    networkDown,
    texts.unexpectedError,
  ],
  [
    "the message the API sends",
    "has no bot configured",
    apiAnswer(503, { detail: "The Telegram bot is not configured." }),
    "The Telegram bot is not configured.",
  ],
])("shows %s when the API %s", async (_message, _case, answer, message) => {
  answers.POST = answer;
  openTelegramPage();

  await click(texts.generateLink);

  expect(await screen.findByRole("alert")).toHaveTextContent(message);
});

test("blocks the button while the link is being generated", async () => {
  answers.POST = neverAnswers;
  openTelegramPage();

  await click(texts.generateLink);

  expect(
    screen.getByRole("button", { name: texts.generatingLink }),
  ).toBeDisabled();
});

test("says the link is being generated while it is on its way", async () => {
  answers.POST = neverAnswers;
  openTelegramPage();

  await click(texts.generateLink);

  expect(
    screen.getByRole("button", { name: texts.generatingLink }),
  ).toBeInTheDocument();
});

test("goes to the login when the API refuses the token on generating a link", async () => {
  answers.POST = refusedToken;
  openTelegramPage();

  await click(texts.generateLink);

  expect(await screen.findByText("The login page")).toBeInTheDocument();
});

test("stays on the page the person opened when the API refuses the token later", async () => {
  let refuseToken = () => {};
  answers.POST = () =>
    new Promise((resolve) => {
      refuseToken = () => resolve(jsonResponse(401, {}));
    });
  openTelegramPage();
  await click(texts.generateLink);
  await userEvent.click(screen.getByRole("link", { name: "Leave the page" }));

  await act(async () => refuseToken());

  expect(screen.getByText("The sign-up page")).toBeInTheDocument();
});

test("shows the account is linked when the person checks again", async () => {
  await openWithBotLink();
  answers.GET = linked;

  await click(texts.checkAgain);

  expect(await screen.findByText(linkedSince)).toBeInTheDocument();
});

test("says the account is not linked yet when the person checks too early", async () => {
  await openWithBotLink();

  await click(texts.checkAgain);

  expect(await screen.findByText(texts.notLinkedYet)).toBeInTheDocument();
});

test.each([
  ["the account is not linked yet", notLinked, texts.notLinkedYet],
  ["the check fails", networkDown, texts.unexpectedError],
])("keeps the link on screen when %s", async (_case, answer, message) => {
  await openWithBotLink();
  answers.GET = answer;

  await click(texts.checkAgain);
  await screen.findByText(message);

  expect(
    screen.getByRole("link", { name: texts.openTelegram }),
  ).toBeInTheDocument();
});

test("clears the earlier message when the person checks again", async () => {
  await openWithBotLink();
  await click(texts.checkAgain);
  await screen.findByText(texts.notLinkedYet);
  answers.GET = neverAnswers;

  await click(texts.checkAgain);

  expect(screen.queryByText(texts.notLinkedYet)).not.toBeInTheDocument();
});

test("blocks the check while it is on its way", async () => {
  await openWithBotLink();
  answers.GET = neverAnswers;

  await click(texts.checkAgain);

  expect(
    screen.getByRole("button", { name: texts.checkingLink }),
  ).toBeDisabled();
});

test("says the link is being checked while the check is on its way", async () => {
  await openWithBotLink();
  answers.GET = neverAnswers;

  await click(texts.checkAgain);

  expect(
    screen.getByRole("button", { name: texts.checkingLink }),
  ).toBeInTheDocument();
});

test("keeps the link on screen until it expires", async () => {
  await openWithBotLink();

  await pass(10 * MINUTE - 1_000);

  expect(
    screen.getByRole("link", { name: texts.openTelegram }),
  ).toBeInTheDocument();
});

test.each([
  ["button", "link", texts.openTelegram],
  ["QR code", "img", texts.qrCodeTitle],
])(
  "takes the %s off the screen when the link expires",
  async (_piece, role, name) => {
    await openWithBotLink();
    answers.GET = neverAnswers;

    await pass(10 * MINUTE);

    expect(screen.queryByRole(role, { name })).not.toBeInTheDocument();
  },
);

test("takes an expired link off the screen when the computer wakes up", async () => {
  await openWithBotLink();
  vi.setSystemTime(new Date(EXPIRES_AT.getTime() + MINUTE));

  await pass(1_000);

  expect(
    screen.queryByRole("link", { name: texts.openTelegram }),
  ).not.toBeInTheDocument();
});

test("keeps the link for its whole lifetime when the device's clock is ahead", async () => {
  answers.POST = botLinkAnswer(BOT_LINK, new Date(NOW.getTime() - MINUTE));
  await openWithBotLink();

  await pass(10 * MINUTE - 1_000);

  expect(
    screen.getByRole("link", { name: texts.openTelegram }),
  ).toBeInTheDocument();
});

test("takes the link off at the end of its lifetime when the device's clock is behind", async () => {
  answers.POST = botLinkAnswer(BOT_LINK, new Date(NOW.getTime() + 60 * MINUTE));
  await openWithBotLink();

  await pass(10 * MINUTE);

  expect(
    screen.queryByRole("link", { name: texts.openTelegram }),
  ).not.toBeInTheDocument();
});

test("checks the link by itself only once when it expires", async () => {
  await openWithBotLink();
  const checksBefore = callsWith("GET").length;

  await pass(12 * MINUTE);

  expect(callsWith("GET")).toHaveLength(checksBefore + 1);
});

test("shows the account is linked when the link expires after being used", async () => {
  await openWithBotLink();
  answers.GET = linked;

  await pass(10 * MINUTE);

  expect(await screen.findByText(linkedSince)).toBeInTheDocument();
});

test("says the link has expired when it was not used", async () => {
  await openWithBotLink();

  await pass(10 * MINUTE);

  expect(await screen.findByText(texts.linkExpired)).toBeInTheDocument();
});

test("announces to a screen reader that the link has expired", async () => {
  await openWithBotLink();

  await pass(10 * MINUTE);

  expect(await screen.findByText(texts.linkExpired)).toHaveRole("status");
});

test("announces nothing to a screen reader when the page opens", async () => {
  openTelegramPage();
  await screen.findByText(texts.telegramPurpose);

  expect(screen.queryByRole("status")).not.toBeInTheDocument();
});

test("shows the new link generated after one expires", async () => {
  await openWithBotLink();
  await pass(10 * MINUTE);
  answers.POST = newBotLinkAnswer;

  await click(texts.generateNewLink);

  expect(
    await screen.findByRole("link", { name: texts.openTelegram }),
  ).toHaveAttribute("href", NEW_BOT_LINK);
});

test("does not say the link has expired while the check at the end fails", async () => {
  await openWithBotLink();
  answers.GET = networkDown;

  await pass(10 * MINUTE);
  await screen.findByRole("alert");

  expect(screen.queryByText(texts.linkExpired)).not.toBeInTheDocument();
});

test("checks again after the check at the end fails", async () => {
  await openWithBotLink();
  answers.GET = networkDown;
  await pass(10 * MINUTE);
  answers.GET = linked;

  await click(texts.tryAgain);

  expect(await screen.findByText(linkedSince)).toBeInTheDocument();
});

test("keeps checking an expired link when an earlier check answers late", async () => {
  await openWithBotLink();
  const answerLate = await checkAgainWithLateAnswer();
  answers.GET = neverAnswers;
  await pass(10 * MINUTE);

  await act(async () => answerLate());

  expect(screen.getByText(texts.checkingLink)).toBeInTheDocument();
});

test("says nothing about a new link when an earlier check answers late", async () => {
  await openWithBotLink();
  const answerLate = await checkAgainWithLateAnswer();
  answers.GET = notLinked;
  await pass(10 * MINUTE);
  answers.POST = newBotLinkAnswer;
  await click(texts.generateNewLink);
  await screen.findByRole("link", { name: texts.openTelegram });

  await act(async () => answerLate());

  expect(screen.queryByText(texts.notLinkedYet)).not.toBeInTheDocument();
});

test("replaces a link that did not work with a new one", async () => {
  await openNotLinkedYet();
  answers.POST = newBotLinkAnswer;

  await click(texts.generateNewLink);

  await waitFor(() =>
    expect(
      screen.getByRole("link", { name: texts.openTelegram }),
    ).toHaveAttribute("href", NEW_BOT_LINK),
  );
});

test("says the link is being generated when a new one replaces it", async () => {
  await openNotLinkedYet();
  answers.POST = neverAnswers;

  await click(texts.generateNewLink);

  expect(
    screen.getByRole("button", { name: texts.generatingLink }),
  ).toBeInTheDocument();
});

test("takes the replaced link off the screen while the new one is generated", async () => {
  await openNotLinkedYet();
  answers.POST = neverAnswers;

  await click(texts.generateNewLink);

  expect(
    screen.queryByRole("link", { name: texts.openTelegram }),
  ).not.toBeInTheDocument();
});

test("lets the person try again when the new link is not generated", async () => {
  await openNotLinkedYet();
  answers.POST = networkDown;

  await click(texts.generateNewLink);
  await screen.findByRole("alert");

  expect(
    screen.getByRole("button", { name: texts.generateLink }),
  ).toBeEnabled();
});

test("shows the new link when the earlier one expires while it is generated", async () => {
  await openNotLinkedYet();
  let answerNewLink = () => {};
  answers.POST = () =>
    new Promise((resolve) => {
      answerNewLink = () => resolve(newBotLinkAnswer());
    });
  await click(texts.generateNewLink);
  await pass(10 * MINUTE);

  await act(async () => answerNewLink());

  expect(
    await screen.findByRole("link", { name: texts.openTelegram }),
  ).toHaveAttribute("href", NEW_BOT_LINK);
});

test("gives the new link a whole lifetime of its own", async () => {
  await openWithBotLink();
  await pass(5 * MINUTE);
  await click(texts.checkAgain);
  answers.POST = newBotLinkAnswer;
  await click(texts.generateNewLink);
  await screen.findByRole("link", { name: texts.openTelegram });

  await pass(10 * MINUTE - 1_000);

  expect(
    screen.getByRole("link", { name: texts.openTelegram }),
  ).toBeInTheDocument();
});

test("shows no error when an earlier check fails late", async () => {
  await openWithBotLink();
  let failLate = () => {};
  answers.GET = () =>
    new Promise((_resolve, reject) => {
      failLate = () => reject(new TypeError("Failed to fetch"));
    });
  await click(texts.checkAgain);
  answers.GET = notLinked;
  await pass(10 * MINUTE);
  await screen.findByText(texts.linkExpired);

  await act(async () => failLate());

  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("checks nothing after the person leaves the page", async () => {
  await openWithBotLink();
  const checksBefore = callsWith("GET").length;
  await userEvent.click(screen.getByRole("link", { name: "Leave the page" }));

  await pass(10 * MINUTE);

  expect(callsWith("GET")).toHaveLength(checksBefore);
});

test("asks for a confirmation before unlinking", async () => {
  answers.GET = linked;
  openTelegramPage();

  await click(texts.unlink);

  expect(screen.getByText(texts.unlinkQuestion)).toBeInTheDocument();
});

test("unlinks nothing before the person confirms", async () => {
  answers.GET = linked;
  openTelegramPage();

  await click(texts.unlink);

  expect(callsWith("DELETE")).toHaveLength(0);
});

test("closes the confirmation when the person cancels", async () => {
  answers.GET = linked;
  openTelegramPage();
  await click(texts.unlink);

  await click(texts.cancel);

  expect(screen.queryByText(texts.unlinkQuestion)).not.toBeInTheDocument();
});

test("tells the API to unlink when the person confirms", async () => {
  await openLinkedAndConfirmUnlink();

  expect(callsWith("DELETE")).toHaveLength(1);
});

test("says Telegram is being unlinked while the request is on its way", async () => {
  answers.DELETE = neverAnswers;

  await openLinkedAndConfirmUnlink();

  expect(
    screen.getByRole("button", { name: texts.unlinking }),
  ).toBeInTheDocument();
});

test.each([
  ["the account is unlinked", noContent],
  ["the account was not linked any more", notLinked],
])("offers to generate a link when %s", async (_case, answer) => {
  answers.DELETE = answer;

  await openLinkedAndConfirmUnlink();

  expect(
    await screen.findByRole("button", { name: texts.generateLink }),
  ).toBeInTheDocument();
});

test("still shows the account is linked when it is not unlinked", async () => {
  answers.DELETE = networkDown;

  await openLinkedAndConfirmUnlink();
  await screen.findByRole("alert");

  expect(screen.getByText(linkedSince)).toBeInTheDocument();
});

test("moves the keyboard back to the unlink button when the person cancels", async () => {
  answers.GET = linked;
  openTelegramPage();
  await click(texts.unlink);

  await click(texts.cancel);

  expect(screen.getByRole("button", { name: texts.unlink })).toHaveFocus();
});

test("moves the keyboard to the title of the page when the account is unlinked", async () => {
  await openLinkedAndConfirmUnlink();
  await screen.findByRole("button", { name: texts.generateLink });

  expect(screen.getByRole("heading", { name: texts.telegram })).toHaveFocus();
});

test("moves the keyboard to the question when the unlink confirmation opens", async () => {
  answers.GET = linked;
  openTelegramPage();

  await click(texts.unlink);

  expect(screen.getByText(texts.unlinkQuestion)).toHaveFocus();
});

test("moves the keyboard back to the confirm button when the account is not unlinked", async () => {
  answers.DELETE = losingFocus(networkDown);

  await openLinkedAndConfirmUnlink();
  await screen.findByRole("alert");

  expect(
    screen.getByRole("button", { name: texts.confirmUnlink }),
  ).toHaveFocus();
});
