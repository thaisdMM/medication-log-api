import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { ApiError, apiRequest } from "../api/client.ts";
import { errorMessagesFrom } from "../api/errorMessages.ts";
import { clearToken } from "../auth/tokenStorage.ts";
import { ErrorMessages } from "../forms/ErrorMessages.tsx";
import { Button } from "../layout/Button.tsx";
import { Page } from "../layout/Page.tsx";
import { MedicationList } from "../medications/MedicationList.tsx";
import {
  listMedications,
  type Medication,
} from "../medications/medications.ts";
import { PATHS } from "../paths.ts";

type Account = { name: string };

async function loadAccount() {
  return (await apiRequest("/api/users/me/")) as Account;
}

export function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [name, setName] = useState<string | null>(null);
  const [medications, setMedications] = useState<Medication[] | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      return;
    }
    let isStillShown = true;
    Promise.all([loadAccount(), listMedications()])
      .then(([account, listed]) => {
        if (isStillShown) {
          setName(account.name);
          setMedications(listed);
          setIsLoading(false);
        }
      })
      .catch((error: unknown) => {
        if (!isStillShown) {
          return;
        }
        if (error instanceof ApiError && error.isTokenRefused) {
          navigate(PATHS.login, { replace: true });
        } else {
          setErrors(errorMessagesFrom(error, t("unexpectedError")));
          setIsLoading(false);
        }
      });
    return () => {
      isStillShown = false;
    };
  }, [isLoading, navigate, t]);

  function tryAgain() {
    setErrors([]);
    setIsLoading(true);
  }

  function logOut() {
    apiRequest("/api/auth/logout/", { method: "POST" }).catch(() => undefined);
    clearToken();
    navigate(PATHS.login, { replace: true });
  }

  return (
    <Page isTextCentred>
      <ErrorMessages messages={errors} />
      {errors.length > 0 && (
        <Button type="button" onClick={tryAgain}>
          {t("tryAgain")}
        </Button>
      )}
      {name !== null && (
        <p className="text-2xl text-slate-800">{t("loggedInAs", { name })}</p>
      )}
      <Button type="button" onClick={logOut}>
        {t("logOut")}
      </Button>
      {medications !== null && <MedicationList medications={medications} />}
    </Page>
  );
}
