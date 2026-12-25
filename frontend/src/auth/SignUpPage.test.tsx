import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { resources } from "../i18n/resources.ts";
import {
  type Answer,
  apiAnswer,
  networkDown,
  neverAnswers,
  sentRequest,
} from "../test-utils.ts";
import { LoginPage } from "./LoginPage.tsx";
import { SignUpPage } from "./SignUpPage.tsx";
import { readToken, saveToken } from "./tokenStorage.ts";

const texts = resources.en.translation;
const PASSWORD_RULES = Object.values(texts.passwordRules);
const fetchMock = vi.fn<typeof fetch>();
const loginAnswer = { token: "abc123", expiry: "2026-12-10T22:00:00Z" };

function openSignUpPage() {
  render(
    <MemoryRouter initialEntries={["/signup"]}>
      <Routes>
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<p>The home page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function signUp() {
  openSignUpPage();
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(texts.nameRequired), "Ana");
  await user.type(
    screen.getByLabelText(texts.emailRequired),
    "ana@example.com",
  );
  await user.type(
    screen.getByLabelText(texts.passwordRequired),
    "Quiet-River-58",
  );
  await user.click(screen.getByRole("button", { name: texts.createAccount }));
}

function answerWith(...answers: Answer[]) {
  fetchMock.mockReset();
  for (const answer of answers.slice(0, -1)) {
    fetchMock.mockImplementationOnce(answer);
  }
  fetchMock.mockImplementation(answers[answers.length - 1]);
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  answerWith(apiAnswer(201, { id: 7 }), apiAnswer(200, loginAnswer));
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

test("sends the name, email and password to create the account", async () => {
  await signUp();

  expect(sentRequest(fetchMock, 0)).toEqual({
    url: "https://api.test/api/users/",
    method: "POST",
    body: {
      name: "Ana",
      email: "ana@example.com",
      password: "Quiet-River-58",
    },
  });
});

test("logs in with the same email and password after creating the account", async () => {
  await signUp();

  expect(sentRequest(fetchMock, 1)).toEqual({
    url: "https://api.test/api/auth/login/",
    method: "POST",
    body: { email: "ana@example.com", password: "Quiet-River-58" },
  });
});

test("keeps the token the login answers with", async () => {
  await signUp();

  expect(readToken()).toBe("abc123");
});

test("opens the home page after creating the account", async () => {
  await signUp();

  expect(await screen.findByText("The home page")).toBeInTheDocument();
});

test.each([
  ["name", texts.nameRequired, "This field is required."],
  [
    "email",
    texts.emailRequired,
    "A user with this email address already exists.",
  ],
])("shows the %s error under that field", async (field, label, message) => {
  answerWith(apiAnswer(400, { [field]: [message] }));

  await signUp();

  expect(screen.getByLabelText(label)).toHaveAccessibleDescription(message);
});

test("reads the password error before the password rules", async () => {
  const message = "This password is too common.";
  answerWith(apiAnswer(400, { password: [message] }));

  await signUp();

  expect(
    screen.getByLabelText(texts.passwordRequired),
  ).toHaveAccessibleDescription([message, ...PASSWORD_RULES].join(" "));
});

test("shows the password rules before anything is sent", () => {
  openSignUpPage();

  expect(
    screen.getByLabelText(texts.passwordRequired),
  ).toHaveAccessibleDescription(PASSWORD_RULES.join(" "));
});

test("shows an example inside the password field", () => {
  openSignUpPage();

  expect(screen.getByLabelText(texts.passwordRequired)).toHaveAttribute(
    "placeholder",
    texts.passwordExample,
  );
});

test("offers the button while the fields are empty", () => {
  openSignUpPage();

  expect(
    screen.getByRole("button", { name: texts.createAccount }),
  ).toBeEnabled();
});

test("does not log in when the account is not created", async () => {
  answerWith(apiAnswer(400, { email: ["Enter a valid email address."] }));

  await signUp();

  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("shows a message to try again when the server cannot be reached", async () => {
  answerWith(networkDown);

  await signUp();

  expect(screen.getByRole("alert")).toHaveTextContent(texts.unexpectedError);
});

test("clears the earlier errors when the form is sent again", async () => {
  answerWith(networkDown, neverAnswers);
  await signUp();

  await userEvent.click(
    screen.getByRole("button", { name: texts.createAccount }),
  );

  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("blocks the button while the account is on its way", async () => {
  answerWith(neverAnswers);

  await signUp();

  expect(
    screen.getByRole("button", { name: texts.creatingAccount }),
  ).toBeDisabled();
});

test.each([
  ["the account is on its way", [neverAnswers]],
  [
    "the login after it is on its way",
    [apiAnswer(201, { id: 7 }), neverAnswers],
  ],
])("says the account is being created while %s", async (_case, answers) => {
  answerWith(...answers);

  await signUp();

  expect(
    screen.getByRole("button", { name: texts.creatingAccount }),
  ).toBeInTheDocument();
});

test("opens the login with a notice when the login after creating the account fails", async () => {
  answerWith(apiAnswer(201, { id: 7 }), networkDown);

  await signUp();

  expect(await screen.findByRole("status")).toHaveTextContent(
    texts.accountCreated,
  );
});

test("opens the login from the sign-up page", async () => {
  openSignUpPage();

  await userEvent.click(screen.getByRole("link", { name: texts.logIn }));

  expect(screen.getByRole("button", { name: texts.logIn })).toBeInTheDocument();
});

test("sends a person who is logged in to the home page", () => {
  saveToken("abc123");

  openSignUpPage();

  expect(screen.getByText("The home page")).toBeInTheDocument();
});
