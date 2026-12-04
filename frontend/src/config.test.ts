import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

test("reads the API address from the environment", async () => {
  vi.stubEnv("VITE_API_URL", "https://api.example.com");

  const { API_URL } = await import("./config.ts");

  expect(API_URL).toBe("https://api.example.com");
});

test("stops the page when the API address is missing", async () => {
  vi.stubEnv("VITE_API_URL", "");

  await expect(import("./config.ts")).rejects.toThrow("VITE_API_URL");
});
