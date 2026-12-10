import { apiRequest } from "../api/client.ts";
import { saveToken } from "./tokenStorage.ts";

export type Credentials = { email: string; password: string };

type LoginAnswer = { token: string };

export async function logIn(credentials: Credentials) {
  const answer = (await apiRequest("/api/auth/login/", {
    method: "POST",
    body: credentials,
  })) as LoginAnswer;
  saveToken(answer.token);
}
