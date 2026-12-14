import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { apiRequest } from "../api/client.ts";
import { LoadError } from "../api/LoadError.tsx";
import { useLoaded } from "../api/useLoaded.ts";
import { clearToken } from "../auth/tokenStorage.ts";
import { Button } from "../layout/Button.tsx";
import { ButtonLink } from "../layout/ButtonLink.tsx";
import { Page } from "../layout/Page.tsx";
import { MedicationList } from "../medications/MedicationList.tsx";
import { listMedications } from "../medications/medications.ts";
import { PATHS } from "../paths.ts";

type Account = { name: string };

async function loadAccount() {
  return (await apiRequest("/api/users/me/")) as Account;
}

async function loadHome() {
  const [account, medications] = await Promise.all([
    loadAccount(),
    listMedications(),
  ]);
  return { name: account.name, medications };
}

export function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data, error, tryAgain } = useLoaded(loadHome);

  function logOut() {
    apiRequest("/api/auth/logout/", { method: "POST" }).catch(() => undefined);
    clearToken();
    navigate(PATHS.login, { replace: true });
  }

  return (
    <Page isTextCentred>
      {error !== null && <LoadError error={error} tryAgain={tryAgain} />}
      {data !== null && (
        <p className="text-2xl text-slate-800">
          {t("loggedInAs", { name: data.name })}
        </p>
      )}
      <ButtonLink to={PATHS.telegram} variant="secondary">
        {t("telegram")}
      </ButtonLink>
      <Button type="button" onClick={logOut}>
        {t("logOut")}
      </Button>
      {data !== null && <MedicationList medications={data.medications} />}
    </Page>
  );
}
