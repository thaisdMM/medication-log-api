import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { LoadError } from "../api/LoadError.tsx";
import { useLoaded } from "../api/useLoaded.ts";
import { ButtonLink } from "../layout/ButtonLink.tsx";
import { moveLostFocusTo } from "../layout/focus.ts";
import { LoadingMessage } from "../layout/LoadingMessage.tsx";
import { PageWithTopBar } from "../layout/PageWithTopBar.tsx";
import { PATHS } from "../paths.ts";
import { TelegramSection } from "./TelegramSection.tsx";
import { getTelegramLink } from "./telegramLink.ts";

export function TelegramPage() {
  const { t } = useTranslation();
  const titleToFocus = useRef<HTMLHeadingElement>(null);
  const { data, error, isLoading, tryAgain } = useLoaded(getTelegramLink);

  return (
    <PageWithTopBar title={t("telegram")} titleToFocus={titleToFocus}>
      {isLoading && <LoadingMessage text={t("loading")} />}
      {error !== null && <LoadError error={error} tryAgain={tryAgain} />}
      {data !== null && (
        <TelegramSection
          initialLinkedAt={data.linkedAt}
          onUnlinked={() => moveLostFocusTo(titleToFocus.current)}
        />
      )}
      <ButtonLink to={PATHS.home} variant="secondary">
        {t("backToMedications")}
      </ButtonLink>
    </PageWithTopBar>
  );
}
