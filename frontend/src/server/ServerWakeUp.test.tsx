import { act, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { LANGUAGES, resources } from "../i18n/resources.ts";
import { networkDown } from "../test-utils.ts";
import { ServerWakeUp } from "./ServerWakeUp.tsx";
import { CHECK_INTERVAL_MS, WAIT_LIMIT_MS } from "./waitForServer.ts";

const texts = resources.en.translation;
const fetchMock = vi.fn<typeof fetch>();
const serverUp = () => Promise.resolve(new Response('{"status": "ok"}'));
const serverSilent = (_url: unknown, init?: RequestInit) =>
  new Promise<Response>((_resolve, reject) => {
    init?.signal?.addEventListener("abort", () => reject(init.signal?.reason));
  });

function renderWakeUp() {
  render(
    <ServerWakeUp>
      <p>The page</p>
    </ServerWakeUp>,
  );
}

async function wait(milliseconds: number) {
  await act(() => vi.advanceTimersByTimeAsync(milliseconds));
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockImplementation(networkDown);
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test("calls the health check of the API", async () => {
  renderWakeUp();
  await wait(0);

  expect(fetchMock.mock.calls[0][0]).toBe("https://api.test/healthz/");
});

test("shows the waiting message while the server does not answer", async () => {
  renderWakeUp();
  await wait(0);

  expect(screen.getByText(texts.serverStarting)).toBeInTheDocument();
  expect(screen.queryByText("The page")).not.toBeInTheDocument();
});

test("offers no change of language while the server starts", async () => {
  renderWakeUp();
  await wait(0);

  for (const { name } of LANGUAGES) {
    expect(screen.queryByRole("button", { name })).not.toBeInTheDocument();
  }
});

test("asks the server again after a short pause", async () => {
  renderWakeUp();
  await wait(0);
  expect(fetchMock).toHaveBeenCalledTimes(1);

  await wait(CHECK_INTERVAL_MS);

  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test("keeps waiting while the server answers with an error", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 503 }));
  renderWakeUp();

  await wait(CHECK_INTERVAL_MS);

  expect(screen.getByText(texts.serverStarting)).toBeInTheDocument();
});

test("shows the page once the server answers", async () => {
  fetchMock.mockImplementationOnce(networkDown).mockImplementation(serverUp);
  renderWakeUp();

  await wait(CHECK_INTERVAL_MS);

  expect(screen.getByText("The page")).toBeInTheDocument();
  expect(screen.queryByText(texts.serverStarting)).not.toBeInTheDocument();
});

test("gives up when the server never answers", async () => {
  renderWakeUp();

  await wait(89_999);
  expect(screen.queryByText(texts.serverUnreachable)).not.toBeInTheDocument();

  await wait(1);
  expect(screen.getByText(texts.serverUnreachable)).toBeInTheDocument();
  expect(screen.queryByText(texts.serverStarting)).not.toBeInTheDocument();
});

test("gives up on time while a check is left without answer", async () => {
  fetchMock.mockImplementation(serverSilent);
  renderWakeUp();

  await wait(WAIT_LIMIT_MS);

  expect(screen.getByText(texts.serverUnreachable)).toBeInTheDocument();
});

test("waits for the server again when the person tries again", async () => {
  renderWakeUp();
  await wait(WAIT_LIMIT_MS);
  vi.useRealTimers();
  fetchMock.mockImplementation(serverUp);

  await userEvent.click(screen.getByRole("button", { name: texts.tryAgain }));

  expect(await screen.findByText("The page")).toBeInTheDocument();
});
