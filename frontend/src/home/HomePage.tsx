import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { ApiError, apiRequest } from "../api/client.ts";
import { errorMessagesFrom } from "../api/errorMessages.ts";
import { clearToken } from "../auth/tokenStorage.ts";
import { ErrorMessages } from "../forms/ErrorMessages.tsx";
import { PATHS } from "../paths.ts";

type Account = { name: string };

export function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [name, setName] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      return;
    }
    let isStillShown = true;
    apiRequest("/api/users/me/")
      .then((account) => {
        if (isStillShown) {
          setName((account as Account).name);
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
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-slate-50 p-8 text-center">
      <h1 className="text-5xl font-bold text-blue-800">{t("appName")}</h1>
      <ErrorMessages messages={errors} />
      {errors.length > 0 && (
        <button
          type="button"
          onClick={tryAgain}
          className="rounded-lg bg-blue-800 px-6 py-3 text-2xl text-white"
        >
          {t("tryAgain")}
        </button>
      )}
      {name !== null && (
        <p className="text-2xl text-slate-800">{t("loggedInAs", { name })}</p>
      )}
      <button
        type="button"
        onClick={logOut}
        className="rounded-lg bg-blue-800 px-6 py-3 text-2xl text-white"
      >
        {t("logOut")}
      </button>
    </main>
  );
}
