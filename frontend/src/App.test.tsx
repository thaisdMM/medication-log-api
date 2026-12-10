import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "./App.tsx";
import { saveToken } from "./auth/tokenStorage.ts";
import { resources } from "./i18n/resources.ts";
import { jsonResponse } from "./test-utils.ts";

const texts = resources.en.translation;

function openAddress(address: string) {
  render(
    <MemoryRouter initialEntries={[address]}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse(200, { id: 7, name: "Ana" })),
  );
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

test("opens the sign-up page at its address", () => {
  openAddress("/signup");

  expect(
    screen.getByRole("button", { name: texts.createAccount }),
  ).toBeInTheDocument();
});
