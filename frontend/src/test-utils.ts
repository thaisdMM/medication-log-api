import { screen, within } from "@testing-library/react";
import type { Mock } from "vitest";
import type { Medication } from "./medications/medications.ts";

type FetchMock = Mock<typeof fetch>;

export type Answer = () => Promise<Response>;

export const dipirona: Medication = {
  id: 1,
  name: "Dipirona",
  concentration_value: "500",
  concentration_unit: "mg",
  form: "tablet",
  state: "in_use",
};

export const vitaminD: Medication = {
  id: 2,
  name: "Vitamin D",
  concentration_value: null,
  concentration_unit: "",
  form: "",
  state: "suspended",
};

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

export const noContent: Answer = () =>
  Promise.resolve(new Response(null, { status: 204 }));

export const neverAnswers: Answer = () =>
  new Promise<Response>(() => undefined);

export function losingFocus(answer: Answer): Answer {
  return () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    return answer();
  };
}

export function movingFocusTo(element: HTMLElement, answer: Answer): Answer {
  return () => {
    element.focus();
    return answer();
  };
}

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

export async function medicationItem(name: string) {
  const item = (await screen.findByText(name)).closest("li");
  if (item === null) {
    throw new Error(`${name} is not inside a list item.`);
  }
  return within(item);
}
