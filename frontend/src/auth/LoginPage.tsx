import { type FormEvent, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { ErrorMessages } from "../forms/ErrorMessages.tsx";
import {
  type FormErrors,
  formErrorsFrom,
  NO_ERRORS,
} from "../forms/formErrors.ts";
import { TextField } from "../forms/TextField.tsx";
import { Button } from "../layout/Button.tsx";
import { Page } from "../layout/Page.tsx";
import { PATHS } from "../paths.ts";
import { logIn } from "./logIn.ts";
import { readToken } from "./tokenStorage.ts";

export type LoginNotice =
  | "accountCreated"
  | "accountDeleted"
  | "loggedOutEverywhere";

export type LoginState = { notice?: LoginNotice; returnTo?: string } | null;

const SHOWN_FIELDS = ["email", "password"];

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const state = useLocation().state as LoginState;
  const [notice, setNotice] = useState(state?.notice ?? null);
  const [returnTo] = useState(state?.returnTo ?? PATHS.home);
  const [errors, setErrors] = useState<FormErrors>(NO_ERRORS);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (state !== null) {
      navigate(PATHS.login, { replace: true });
    }
  }, [state, navigate]);

  if (readToken() !== null) {
    return <Navigate to={PATHS.home} replace />;
  }

  async function sendLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setNotice(null);
    setErrors(NO_ERRORS);
    setSending(true);
    try {
      await logIn({
        email: String(form.get("email")),
        password: String(form.get("password")),
      });
      navigate(returnTo, { replace: true });
    } catch (error) {
      setErrors(formErrorsFrom(error, SHOWN_FIELDS, t("unexpectedError")));
      setSending(false);
    }
  }

  return (
    <Page>
      <form
        onSubmit={sendLogin}
        noValidate
        className="flex w-full flex-col gap-6"
      >
        {notice !== null && (
          <p role="status" className="text-xl text-slate-800">
            {t(notice)}
          </p>
        )}
        <ErrorMessages messages={errors.form} />
        <TextField
          name="email"
          label={t("email")}
          type="email"
          autoComplete="email"
          errors={errors.fields.email}
        />
        <TextField
          name="password"
          label={t("password")}
          type="password"
          autoComplete="current-password"
          errors={errors.fields.password}
        />
        <Button type="submit" waitingLabel={t("loggingIn")} isWaiting={sending}>
          {t("logIn")}
        </Button>
      </form>
      <p className="text-xl text-slate-800">
        {t("noAccountYet")}{" "}
        <Link to={PATHS.signUp} className="text-blue-800 underline">
          {t("createAccount")}
        </Link>
      </p>
    </Page>
  );
}
