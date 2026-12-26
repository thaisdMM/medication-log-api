import { act, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { LoginPage } from "../auth/LoginPage.tsx";
import { clearToken, readToken, saveToken } from "../auth/tokenStorage.ts";
import { resources } from "../i18n/resources.ts";
import {
  type Answer,
  answerByAddress,
  apiAnswer,
  losingFocus,
  networkDown,
  neverAnswers,
  noContent,
  sentRequest,
} from "../test-utils.ts";
import { AccountSettingsPage } from "./AccountSettingsPage.tsx";

const texts = resources.en.translation;
const fetchMock = vi.fn<typeof fetch>();
const LOGOUT_ALL_URL = "https://api.test/api/auth/logoutall/";
const DELETE_ACCOUNT_URL = "https://api.test/api/users/me/delete/";
const WRONG_PASSWORD_MESSAGE = "The password is incorrect.";

function answerLogOutEverywhereWith(answer: Answer) {
  answerByAddress(fetchMock, { [LOGOUT_ALL_URL]: answer });
}

function answerDeleteAccountWith(answer: Answer) {
  answerByAddress(fetchMock, { [DELETE_ACCOUNT_URL]: answer });
}

function BrowserBack() {
  const navigate = useNavigate();

  return (
    <button type="button" onClick={() => navigate(-1)}>
      Browser back
    </button>
  );
}

function openAccountSettings() {
  render(
    <MemoryRouter initialEntries={["/", "/account-settings"]}>
      <BrowserBack />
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

async function fillInPasswordToDeleteAccount(password = "secret-words") {
  openAccountSettings();
  await click(texts.deleteAccount);
  const field = screen.getByLabelText(texts.password);
  if (password !== "") {
    await userEvent.type(field, password);
  }
}

async function confirmDeleteAccount(password?: string) {
  await fillInPasswordToDeleteAccount(password);
  await click(texts.confirmDelete);
}

async function leavePageBeforeAnswer(
  url: string,
  confirm: () => Promise<void>,
) {
  let answerRequest: (response: Response) => void = () => undefined;
  answerByAddress(fetchMock, {
    [url]: () =>
      new Promise((resolve) => {
        answerRequest = resolve;
      }),
  });
  await confirm();
  await click("Browser back");
  return () => answerRequest(new Response(null, { status: 204 }));
}

const ACTIONS_THAT_OPEN_THE_LOGIN = [
  {
    action: "the log out on every device",
    url: LOGOUT_ALL_URL,
    confirm: confirmLogOutEverywhere,
    notice: texts.loggedOutEverywhere,
  },
  {
    action: "the account deletion",
    url: DELETE_ACCOUNT_URL,
    confirm: confirmDeleteAccount,
    notice: texts.accountDeleted,
  },
];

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

test("says the person is being logged out while the log out on every device is on its way", async () => {
  answerLogOutEverywhereWith(neverAnswers);

  await confirmLogOutEverywhere();

  expect(
    screen.getByRole("button", { name: texts.loggingOut }),
  ).toBeInTheDocument();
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

test("explains what deleting the account removes", () => {
  openAccountSettings();

  expect(screen.getByText(texts.deleteAccountInfo)).toBeInTheDocument();
});

test("asks for the password before deleting the account", async () => {
  openAccountSettings();

  await click(texts.deleteAccount);

  expect(screen.getByText(texts.deleteAccountQuestion)).toBeInTheDocument();
  expect(screen.getByLabelText(texts.password)).toBeInTheDocument();
});

test("deletes nothing before the person confirms", async () => {
  openAccountSettings();

  await click(texts.deleteAccount);

  expect(fetchMock).not.toHaveBeenCalled();
});

test("does not delete the account with the second click of a double click", async () => {
  await fillInPasswordToDeleteAccount();

  fireEvent.click(screen.getByRole("button", { name: texts.confirmDelete }), {
    detail: 2,
  });

  expect(fetchMock).not.toHaveBeenCalled();
});

test("closes the password form when the person cancels", async () => {
  openAccountSettings();
  await click(texts.deleteAccount);

  await click(texts.cancel);

  expect(screen.queryByLabelText(texts.password)).not.toBeInTheDocument();
});

test("sends the password to the API when the person confirms the deletion", async () => {
  answerDeleteAccountWith(noContent);

  await confirmDeleteAccount();

  expect(sentRequest(fetchMock, 0)).toEqual({
    url: DELETE_ACCOUNT_URL,
    method: "POST",
    body: { password: "secret-words" },
  });
});

test("forgets the token of this tab after deleting the account", async () => {
  answerDeleteAccountWith(noContent);

  await confirmDeleteAccount();
  await screen.findByRole("button", { name: texts.logIn });

  expect(readToken()).toBeNull();
});

test("tells on the login that the account was deleted", async () => {
  answerDeleteAccountWith(noContent);

  await confirmDeleteAccount();

  expect(await screen.findByRole("status")).toHaveTextContent(
    texts.accountDeleted,
  );
});

test.each([
  ["wrong", "other-words", WRONG_PASSWORD_MESSAGE],
  ["empty", "", "This field may not be blank."],
])(
  "shows the message of the API under the password when it is %s",
  async (_case, password, message) => {
    answerDeleteAccountWith(apiAnswer(400, { password: [message] }));

    await confirmDeleteAccount(password);
    await screen.findByText(message);

    expect(screen.getByLabelText(texts.password)).toHaveAccessibleDescription(
      message,
    );
  },
);

test("keeps the token when the password is wrong", async () => {
  answerDeleteAccountWith(
    apiAnswer(400, { password: [WRONG_PASSWORD_MESSAGE] }),
  );

  await confirmDeleteAccount();
  await screen.findByText(WRONG_PASSWORD_MESSAGE);

  expect(readToken()).toBe("abc123");
});

test("says the account may already be deleted when no answer comes", async () => {
  answerDeleteAccountWith(networkDown);

  await confirmDeleteAccount();

  expect(await screen.findByRole("alert")).toHaveTextContent(
    texts.deletionNotConfirmed,
  );
});

test.each([
  [
    "the message the API sends",
    "the API fails to delete the account",
    apiAnswer(500, { detail: "A server error occurred." }),
    "A server error occurred.",
  ],
  [
    "the general message",
    "the failure comes without a message",
    () => Promise.resolve(new Response("Bad Gateway", { status: 502 })),
    texts.unexpectedError,
  ],
])("shows %s when %s", async (_message, _case, answer, message) => {
  answerDeleteAccountWith(answer);

  await confirmDeleteAccount();

  expect(await screen.findByRole("alert")).toHaveTextContent(message);
});

test.each([texts.deleting, texts.cancel, texts.backToMedications])(
  'blocks "%s" while the account deletion is on its way',
  async (button) => {
    answerDeleteAccountWith(neverAnswers);

    await confirmDeleteAccount();

    expect(screen.getByRole("button", { name: button })).toBeDisabled();
  },
);

test("says the account is being deleted while the deletion is on its way", async () => {
  answerDeleteAccountWith(neverAnswers);

  await confirmDeleteAccount();

  expect(
    screen.getByRole("button", { name: texts.deleting }),
  ).toBeInTheDocument();
});

test("lets the person go back to the medications after a wrong password", async () => {
  answerDeleteAccountWith(
    apiAnswer(400, { password: [WRONG_PASSWORD_MESSAGE] }),
  );
  await confirmDeleteAccount();
  await screen.findByText(WRONG_PASSWORD_MESSAGE);

  await userEvent.click(
    screen.getByRole("link", { name: texts.backToMedications }),
  );

  expect(screen.getByText("The home page")).toBeInTheDocument();
});

test("keeps the token when the API cannot be reached to delete the account", async () => {
  answerDeleteAccountWith(networkDown);

  await confirmDeleteAccount();
  await screen.findByRole("alert");

  expect(readToken()).toBe("abc123");
});

test("deletes the account when the person tries again after a failure", async () => {
  answerDeleteAccountWith(networkDown);
  await confirmDeleteAccount();
  await screen.findByRole("alert");
  answerDeleteAccountWith(noContent);

  await click(texts.confirmDelete);

  expect(await screen.findByRole("status")).toHaveTextContent(
    texts.accountDeleted,
  );
});

test("shows no notice on the login when the API refuses the token on deletion", async () => {
  answerDeleteAccountWith(apiAnswer(401, { detail: "Invalid token." }));

  await confirmDeleteAccount();
  await screen.findByRole("button", { name: texts.logIn });

  expect(screen.queryByRole("status")).not.toBeInTheDocument();
});

test("goes to the login when the API refuses the token on deletion", async () => {
  answerDeleteAccountWith(apiAnswer(401, { detail: "Invalid token." }));

  await confirmDeleteAccount();

  expect(
    await screen.findByRole("button", { name: texts.logIn }),
  ).toBeInTheDocument();
});

test.each(ACTIONS_THAT_OPEN_THE_LOGIN)(
  "tells the result of $action when the person left the page before the answer",
  async ({ url, confirm, notice }) => {
    const finishRequest = await leavePageBeforeAnswer(url, confirm);

    await act(async () => finishRequest());

    expect(screen.getByRole("status")).toHaveTextContent(notice);
  },
);

test.each(ACTIONS_THAT_OPEN_THE_LOGIN)(
  "keeps the token of another account when $action answers late",
  async ({ url, confirm }) => {
    const finishRequest = await leavePageBeforeAnswer(url, confirm);
    saveToken("token-of-another-account");

    await act(async () => finishRequest());

    expect(readToken()).toBe("token-of-another-account");
  },
);

test.each(ACTIONS_THAT_OPEN_THE_LOGIN)(
  "leaves another account on its page when $action answers late",
  async ({ url, confirm }) => {
    const finishRequest = await leavePageBeforeAnswer(url, confirm);
    saveToken("token-of-another-account");

    await act(async () => finishRequest());

    expect(screen.getByText("The home page")).toBeInTheDocument();
  },
);

test.each(ACTIONS_THAT_OPEN_THE_LOGIN)(
  "leaves a person who already logged out on the same page when $action answers late",
  async ({ url, confirm }) => {
    const finishRequest = await leavePageBeforeAnswer(url, confirm);
    clearToken();

    await act(async () => finishRequest());

    expect(screen.getByText("The home page")).toBeInTheDocument();
  },
);

test.each([
  [texts.logOutEverywhere, texts.logOutEverywhereQuestion],
  [texts.deleteAccount, texts.deleteAccountQuestion],
])(
  'moves the keyboard to the question when "%s" is pressed',
  async (button, question) => {
    openAccountSettings();

    await click(button);

    expect(screen.getByText(question)).toHaveFocus();
  },
);

test.each([texts.logOutEverywhere, texts.deleteAccount])(
  'moves the keyboard back to "%s" when the person cancels',
  async (button) => {
    openAccountSettings();
    await click(button);

    await click(texts.cancel);

    expect(screen.getByRole("button", { name: button })).toHaveFocus();
  },
);

test.each([
  ["loses the focus", losingFocus],
  ["keeps the focus", (answer: Answer) => answer],
])(
  "moves the keyboard to the password when it is wrong and the blocked button %s",
  async (_case, inTheBrowser) => {
    answerDeleteAccountWith(
      inTheBrowser(apiAnswer(400, { password: [WRONG_PASSWORD_MESSAGE] })),
    );

    await confirmDeleteAccount();
    await screen.findByText(WRONG_PASSWORD_MESSAGE);

    expect(screen.getByLabelText(texts.password)).toHaveFocus();
  },
);

test("moves the keyboard back to the confirm button when no answer comes to the deletion", async () => {
  answerDeleteAccountWith(losingFocus(networkDown));

  await confirmDeleteAccount();
  await screen.findByRole("alert");

  expect(
    screen.getByRole("button", { name: texts.confirmDelete }),
  ).toHaveFocus();
});

test("keeps the keyboard in the password when Enter sent it and no answer comes", async () => {
  answerDeleteAccountWith(networkDown);
  await fillInPasswordToDeleteAccount();

  await userEvent.keyboard("{Enter}");
  await screen.findByRole("alert");

  expect(screen.getByLabelText(texts.password)).toHaveFocus();
});

test("moves the keyboard back to the confirm button when the log out on every device fails", async () => {
  answerLogOutEverywhereWith(losingFocus(networkDown));

  await confirmLogOutEverywhere();
  await screen.findByRole("alert");

  expect(
    screen.getByRole("button", { name: texts.confirmLogOutEverywhere }),
  ).toHaveFocus();
});
