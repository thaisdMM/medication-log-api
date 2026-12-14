import { ApiError, apiRequest } from "../api/client.ts";

export type BotLink = { link: string; expiresAt: number };

const BOT_LINK_LIFETIME_MS = 10 * 60_000;
const LINK_PATH = "/api/telegram/link/";

function isNoLink(error: unknown) {
  return error instanceof ApiError && error.isNotFound;
}

export async function getTelegramLink() {
  try {
    const link = (await apiRequest(LINK_PATH)) as { linked_at: string };
    return { linkedAt: link.linked_at };
  } catch (error) {
    if (isNoLink(error)) {
      return { linkedAt: null };
    }
    throw error;
  }
}

export async function generateBotLink() {
  const { link } = (await apiRequest(LINK_PATH, { method: "POST" })) as {
    link: string;
  };
  return { link, expiresAt: Date.now() + BOT_LINK_LIFETIME_MS };
}

export async function unlinkTelegram() {
  try {
    await apiRequest(LINK_PATH, { method: "DELETE" });
  } catch (error) {
    if (!isNoLink(error)) {
      throw error;
    }
  }
}
