import { afterEach, expect, test } from "vitest";
import { clearToken, readToken, saveToken } from "./tokenStorage.ts";

afterEach(() => {
  sessionStorage.clear();
  localStorage.clear();
});

test("keeps the token for this visit only, outside the local storage", () => {
  saveToken("abc123");

  expect(Object.values(sessionStorage)).toContain("abc123");
  expect(Object.values(localStorage)).not.toContain("abc123");
});

test("reads back the token saved in this visit", () => {
  saveToken("abc123");

  expect(readToken()).toBe("abc123");
});

test("finds no token after it is cleared", () => {
  saveToken("abc123");

  clearToken();

  expect(readToken()).toBeNull();
});
