import { apiRequest } from "../api/client.ts";

export async function logOutEverywhere() {
  await apiRequest("/api/auth/logoutall/", { method: "POST" });
}

export async function deleteAccount(password: string) {
  await apiRequest("/api/users/me/delete/", {
    method: "POST",
    body: { password },
  });
}
