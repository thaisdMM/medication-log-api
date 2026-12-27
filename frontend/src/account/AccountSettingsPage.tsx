import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { useForgetTokenAndOpenLoginAfter } from "../auth/useForgetTokenAndOpenLoginAfter.ts";
import { Confirmation } from "../forms/Confirmation.tsx";
import { useConfirmation } from "../forms/useConfirmation.ts";
import { LanguageSwitch } from "../i18n/LanguageSwitch.tsx";
import { Button } from "../layout/Button.tsx";
import { ButtonLink } from "../layout/ButtonLink.tsx";
import { Card } from "../layout/Card.tsx";
import { PageWithTopBar } from "../layout/PageWithTopBar.tsx";
import { PATHS } from "../paths.ts";
import { logOutEverywhere } from "./account.ts";
import { DeleteAccount } from "./DeleteAccount.tsx";

function LanguageCard() {
  const { t } = useTranslation();
  const titleId = useId();

  return (
    <Card titleId={titleId}>
      <h3 id={titleId} className="text-2xl font-bold">
        {t("language")}
      </h3>
      <LanguageSwitch />
    </Card>
  );
}

function LogOutEverywhere() {
  const { t } = useTranslation();
  const forgetTokenAndOpenLoginAfter = useForgetTokenAndOpenLoginAfter();
  const titleId = useId();
  const {
    isConfirming,
    openConfirmation,
    cancelConfirmation,
    buttonThatOpensConfirmation,
  } = useConfirmation();

  return (
    <Card titleId={titleId}>
      <h3 id={titleId} className="text-2xl font-bold">
        {t("logOutEverywhere")}
      </h3>
      <p>{t("logOutEverywhereInfo")}</p>
      {isConfirming ? (
        <Confirmation
          question={t("logOutEverywhereQuestion")}
          confirmLabel={t("confirmLogOutEverywhere")}
          confirmingLabel={t("loggingOut")}
          confirm={() =>
            forgetTokenAndOpenLoginAfter(
              logOutEverywhere,
              "loggedOutEverywhere",
            )
          }
          onCancel={cancelConfirmation}
        />
      ) : (
        <Button
          ref={buttonThatOpensConfirmation}
          type="button"
          variant="secondary"
          onClick={openConfirmation}
        >
          {t("logOutEverywhere")}
        </Button>
      )}
    </Card>
  );
}

export function AccountSettingsPage() {
  const { t } = useTranslation();
  const [isDeleting, setIsDeleting] = useState(false);

  return (
    <PageWithTopBar title={t("accountSettings")}>
      <LanguageCard />
      <LogOutEverywhere />
      <DeleteAccount isDeleting={isDeleting} setIsDeleting={setIsDeleting} />
      {isDeleting ? (
        <Button type="button" variant="secondary" disabled>
          {t("backToMedications")}
        </Button>
      ) : (
        <ButtonLink to={PATHS.home} variant="secondary">
          {t("backToMedications")}
        </ButtonLink>
      )}
    </PageWithTopBar>
  );
}
