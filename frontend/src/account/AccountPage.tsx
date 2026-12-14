import { useTranslation } from "react-i18next";
import { LoadError } from "../api/LoadError.tsx";
import { useLoaded } from "../api/useLoaded.ts";
import { ButtonLink } from "../layout/ButtonLink.tsx";
import { Page } from "../layout/Page.tsx";
import { SectionTitle } from "../layout/SectionTitle.tsx";
import { PATHS } from "../paths.ts";
import { TelegramSection } from "../telegram/TelegramSection.tsx";
import { getTelegramLink } from "../telegram/telegramLink.ts";

export function AccountPage() {
  const { t } = useTranslation();
  const { data, error, tryAgain } = useLoaded(getTelegramLink);

  return (
    <Page>
      <SectionTitle>{t("myAccount")}</SectionTitle>
      {error !== null && <LoadError error={error} tryAgain={tryAgain} />}
      {data !== null && <TelegramSection initialLinkedAt={data.linkedAt} />}
      <ButtonLink to={PATHS.home} variant="secondary">
        {t("backToList")}
      </ButtonLink>
    </Page>
  );
}
