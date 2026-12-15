import { apiRequest } from "../api/client.ts";

export async function logOutEverywhere() {
  await apiRequest("/api/auth/logoutall/", { method: "POST" });
}
