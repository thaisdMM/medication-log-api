import { clearToken, readToken } from "../auth/tokenStorage.ts";
import { API_URL } from "../config.ts";

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
};

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, body: unknown) {
    super(`The API answered with status ${status}.`);
    this.status = status;
    this.body = body;
  }
}

function buildHeaders(token: string | null, hasBody: boolean) {
  const headers = new Headers({ Accept: "application/json" });
  if (hasBody) {
    headers.set("Content-Type", "application/json");
  }
  if (token !== null) {
    headers.set("Authorization", `Token ${token}`);
  }
  return headers;
}

function isJson(response: Response) {
  return (
    response.headers.get("Content-Type")?.includes("application/json") ?? false
  );
}

export async function apiRequest(
  path: string,
  { method = "GET", body }: RequestOptions = {},
): Promise<unknown> {
  const token = readToken();
  const hasBody = body !== undefined;
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: buildHeaders(token, hasBody),
    body: hasBody ? JSON.stringify(body) : undefined,
  });
  const responseBody = isJson(response) ? await response.json() : undefined;

  if (!response.ok) {
    if (response.status === 401 && token !== null) {
      clearToken();
    }
    throw new ApiError(response.status, responseBody);
  }
  return responseBody;
}
