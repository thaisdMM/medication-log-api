import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { readLanguage, saveLanguage } from "./languageStorage.ts";
import { LANGUAGES, type Language, resources } from "./resources.ts";

function languageToOpenIn() {
  const saved = readLanguage();
  const language = LANGUAGES.find(({ code }) => code === saved);
  return language?.code ?? navigator.language;
}

i18n.on("languageChanged", (language) => {
  document.documentElement.lang = language;
});

i18n.use(initReactI18next).init({
  resources,
  lng: languageToOpenIn(),
  supportedLngs: LANGUAGES.map(({ code }) => code),
  fallbackLng: "en",
  initAsync: false,
  interpolation: { escapeValue: false },
});

export function chooseLanguage(language: Language) {
  saveLanguage(language);
  i18n.changeLanguage(language);
}

export default i18n;
