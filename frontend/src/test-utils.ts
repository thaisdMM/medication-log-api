import type { Mock } from "vitest";

type FetchMock = Mock<typeof fetch>;

export type Answer = () => Promise<Response>;

export const networkDown = () =>
  Promise.reject(new TypeError("Failed to fetch"));

export function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export function apiAnswer(status: number, body: unknown): Answer {
  return () => Promise.resolve(jsonResponse(status, body));
}

export const neverAnswers: Answer = () =>
  new Promise<Response>(() => undefined);

export function answerByAddress(
  fetchMock: FetchMock,
  answers: Record<string, Answer>,
) {
  fetchMock.mockImplementation((url) => {
    const answer = answers[String(url)];
    if (answer === undefined) {
      throw new Error(`The test set no answer for ${String(url)}.`);
    }
    return answer();
  });
}

export function sentRequest(fetchMock: FetchMock, callIndex: number) {
  const [url, init] = fetchMock.mock.calls[callIndex];
  return { url, method: init?.method, body: JSON.parse(String(init?.body)) };
}
