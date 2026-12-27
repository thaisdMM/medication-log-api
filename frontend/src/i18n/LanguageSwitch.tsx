import { useTranslation } from "react-i18next";
import { Button } from "../layout/Button.tsx";
import { chooseLanguage } from "./index.ts";
import { LANGUAGES } from "./resources.ts";

export function LanguageSwitch() {
  const { t, i18n } = useTranslation();

  return (
    <fieldset
      aria-label={t("language")}
      className="flex flex-wrap gap-3 *:px-[min(1rem,5vw)]"
    >
      {LANGUAGES.map(({ code, name }) => {
        const isCurrent = code === i18n.resolvedLanguage;
        return (
          <Button
            key={code}
            type="button"
            variant={isCurrent ? "primary" : "secondary"}
            size="small"
            onClick={() => chooseLanguage(code)}
            lang={code}
            aria-pressed={isCurrent}
          >
            {name}
          </Button>
        );
      })}
    </fieldset>
  );
}
