import { useTranslation } from "react-i18next";
import { LoadError } from "../api/LoadError.tsx";
import { useLoaded } from "../api/useLoaded.ts";
import { ButtonLink } from "../layout/ButtonLink.tsx";
import { PageWithTopBar } from "../layout/PageWithTopBar.tsx";
import { PATHS } from "../paths.ts";
import { TelegramSection } from "./TelegramSection.tsx";
import { getTelegramLink } from "./telegramLink.ts";

export function TelegramPage() {
  const { t } = useTranslation();
  const { data, error, tryAgain } = useLoaded(getTelegramLink);

  return (
    <PageWithTopBar title={t("telegram")}>
      {error !== null && <LoadError error={error} tryAgain={tryAgain} />}
      {data !== null && <TelegramSection initialLinkedAt={data.linkedAt} />}
      <ButtonLink to={PATHS.home} variant="secondary">
        {t("backToMedications")}
      </ButtonLink>
    </PageWithTopBar>
  );
}
