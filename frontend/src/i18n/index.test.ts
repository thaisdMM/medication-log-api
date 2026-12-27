import { afterEach, expect, test, vi } from "vitest";
import { saveLanguage } from "./languageStorage.ts";
import { resources } from "./resources.ts";

async function openWithBrowserIn(browserLanguage: string) {
  vi.spyOn(navigator, "language", "get").mockReturnValue(browserLanguage);
  vi.resetModules();
  const { default: i18n } = await import("./index.ts");
  return i18n;
}

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

test.each(["pt-BR", "pt-PT", "pt"])(
  "opens in Portuguese when the browser is in %s",
  async (browserLanguage) => {
    const i18n = await openWithBrowserIn(browserLanguage);

    expect(i18n.t("logIn")).toBe(resources["pt-BR"].translation.logIn);
  },
);

test("opens in English when the browser is in another language", async () => {
  const i18n = await openWithBrowserIn("es");

  expect(i18n.t("logIn")).toBe(resources.en.translation.logIn);
});

test("opens in the saved language instead of the browser's", async () => {
  saveLanguage("en");

  const i18n = await openWithBrowserIn("pt-BR");

  expect(i18n.t("logIn")).toBe(resources.en.translation.logIn);
});

test("opens in the browser's language when the saved one does not exist", async () => {
  localStorage.setItem("language", "xx");

  const i18n = await openWithBrowserIn("pt-BR");

  expect(i18n.t("logIn")).toBe(resources["pt-BR"].translation.logIn);
});

test("tells the screen reader the language the page opens in", async () => {
  await openWithBrowserIn("pt-PT");

  expect(document.documentElement).toHaveAttribute("lang", "pt-BR");
});
