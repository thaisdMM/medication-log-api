import { apiRequest } from "../api/client.ts";
import type { Credentials } from "./logIn.ts";

type NewAccount = Credentials & { name: string };

export async function createAccount(account: NewAccount) {
  await apiRequest("/api/users/", { method: "POST", body: account });
}
