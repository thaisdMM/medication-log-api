import { API_URL } from "../config.ts";

export const CHECK_INTERVAL_MS = 3_000;
export const WAIT_LIMIT_MS = 90_000;

async function isServerUp(signal: AbortSignal, timeLeft: number) {
  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), timeLeft);
  try {
    const response = await fetch(`${API_URL}/healthz/`, {
      signal: AbortSignal.any([signal, timeout.signal]),
    });
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

function pause(milliseconds: number) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

export async function waitForServer(signal: AbortSignal) {
  const deadline = Date.now() + WAIT_LIMIT_MS;
  while (!signal.aborted) {
    if (await isServerUp(signal, deadline - Date.now())) {
      return true;
    }
    if (Date.now() + CHECK_INTERVAL_MS > deadline) {
      return false;
    }
    await pause(CHECK_INTERVAL_MS);
  }
  return false;
}
