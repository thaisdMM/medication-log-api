import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { readToken, saveToken } from "../auth/tokenStorage.ts";
import i18n from "../i18n/index.ts";
import { jsonResponse } from "../test-utils.ts";
import { ApiError, apiRequest } from "./client.ts";

const fetchMock = vi.fn<typeof fetch>();

function sentRequest() {
  const [url, init] = fetchMock.mock.calls[0];
  return { url, init, headers: new Headers(init?.headers) };
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockResolvedValue(jsonResponse(200, {}));
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

test("calls the path on the API address", async () => {
  await apiRequest("/api/users/me/");

  expect(sentRequest().url).toBe("https://api.test/api/users/me/");
});

test("sends the saved token in the authorization header", async () => {
  saveToken("abc123");

  await apiRequest("/api/users/me/");

  expect(sentRequest().headers.get("Authorization")).toBe("Token abc123");
});

test("sends no authorization header when no token is saved", async () => {
  await apiRequest("/api/users/me/");

  expect(sentRequest().headers.has("Authorization")).toBe(false);
});

test("asks the API for the language of the screen", async () => {
  await apiRequest("/api/users/me/");

  expect(sentRequest().headers.get("Accept-Language")).toBe("en");
});

test("asks the API for the new language after the language changes", async () => {
  await i18n.changeLanguage("pt-BR");

  await apiRequest("/api/users/me/");

  expect(sentRequest().headers.get("Accept-Language")).toBe("pt-BR");
});

test("sends the body as JSON", async () => {
  await apiRequest("/api/auth/login/", {
    method: "POST",
    body: { email: "ana@example.com" },
  });

  const { init, headers } = sentRequest();
  expect(headers.get("Content-Type")).toBe("application/json");
  expect(init?.body).toBe('{"email":"ana@example.com"}');
});

test("returns the body of the answer", async () => {
  fetchMock.mockResolvedValue(jsonResponse(200, { id: 7, name: "Ana" }));

  await expect(apiRequest("/api/users/me/")).resolves.toEqual({
    id: 7,
    name: "Ana",
  });
});

test("returns nothing when the answer has no content", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

  await expect(
    apiRequest("/api/auth/logout/", { method: "POST" }),
  ).resolves.toBeUndefined();
});

test("rejects with no body when the error answer is not JSON", async () => {
  fetchMock.mockResolvedValue(
    new Response("<html>Bad Gateway</html>", {
      status: 502,
      headers: { "Content-Type": "text/html" },
    }),
  );

  const error = await apiRequest("/api/users/me/").catch(
    (reason: unknown) => reason,
  );

  expect(error).toBeInstanceOf(ApiError);
  expect(error).toMatchObject({ status: 502, body: undefined });
});

test("rejects with the error body as the API sent it", async () => {
  const errors = { email: ["Enter a valid email address."] };
  fetchMock.mockResolvedValue(jsonResponse(400, errors));

  const error = await apiRequest("/api/users/", { method: "POST" }).catch(
    (reason: unknown) => reason,
  );

  expect(error).toBeInstanceOf(ApiError);
  expect(error).toMatchObject({ status: 400, body: errors });
});

test("clears the saved token when the API refuses it", async () => {
  saveToken("expired");
  fetchMock.mockResolvedValue(jsonResponse(401, { detail: "Invalid token." }));

  await apiRequest("/api/users/me/").catch(() => undefined);

  expect(readToken()).toBeNull();
});

test("keeps the token of a new login when an earlier token is refused", async () => {
  saveToken("earlier");
  fetchMock.mockImplementation(async () => {
    saveToken("new login");
    return jsonResponse(401, { detail: "Invalid token." });
  });

  await apiRequest("/api/medications/1/", { method: "DELETE" }).catch(
    () => undefined,
  );

  expect(readToken()).toBe("new login");
});
