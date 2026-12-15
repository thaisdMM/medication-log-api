import { useId } from "react";
import { useTranslation } from "react-i18next";
import { ButtonLink } from "../layout/ButtonLink.tsx";
import { Card } from "../layout/Card.tsx";
import { PATHS } from "../paths.ts";

export function AccountSettingsCard() {
  const { t } = useTranslation();
  const titleId = useId();

  return (
    <Card titleId={titleId}>
      <h2 id={titleId} className="text-2xl font-bold">
        {t("accountSettings")}
      </h2>
      <p>{t("accountSettingsPurpose")}</p>
      <ButtonLink to={PATHS.accountSettings} variant="secondary">
        {t("openSettings")}
      </ButtonLink>
    </Card>
  );
}
