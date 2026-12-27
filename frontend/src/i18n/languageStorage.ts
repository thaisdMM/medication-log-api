import type { Language } from "./resources.ts";

const LANGUAGE_KEY = "language";

export function readLanguage() {
  return localStorage.getItem(LANGUAGE_KEY);
}

export function saveLanguage(language: Language) {
  localStorage.setItem(LANGUAGE_KEY, language);
}
