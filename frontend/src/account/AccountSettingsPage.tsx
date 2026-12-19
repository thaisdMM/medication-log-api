import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import type { LoginState } from "../auth/LoginPage.tsx";
import { clearToken } from "../auth/tokenStorage.ts";
import { Confirmation } from "../forms/Confirmation.tsx";
import { Button } from "../layout/Button.tsx";
import { ButtonLink } from "../layout/ButtonLink.tsx";
import { Card } from "../layout/Card.tsx";
import { PageWithTopBar } from "../layout/PageWithTopBar.tsx";
import { PATHS } from "../paths.ts";
import { logOutEverywhere } from "./account.ts";
import { DeleteAccount } from "./DeleteAccount.tsx";

const LOGGED_OUT_EVERYWHERE: LoginState = { notice: "loggedOutEverywhere" };

function LogOutEverywhere() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const titleId = useId();
  const [isConfirming, setIsConfirming] = useState(false);

  function forgetTokenAndOpenLogin() {
    clearToken();
    navigate(PATHS.login, { replace: true, state: LOGGED_OUT_EVERYWHERE });
  }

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
          confirm={logOutEverywhere}
          onConfirmed={forgetTokenAndOpenLogin}
          onCancel={() => setIsConfirming(false)}
        />
      ) : (
        <Button
          type="button"
          variant="secondary"
          onClick={() => setIsConfirming(true)}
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
