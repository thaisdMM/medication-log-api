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
import { PATHS } from "../paths.ts";
import { logIn } from "./logIn.ts";
import { readToken } from "./tokenStorage.ts";

export type LoginNotice = { accountCreated: boolean } | null;

const SHOWN_FIELDS = ["email", "password"];

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const notice = useLocation().state as LoginNotice;
  const [isNoticeShown, setIsNoticeShown] = useState(
    notice?.accountCreated === true,
  );
  const [errors, setErrors] = useState<FormErrors>(NO_ERRORS);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (notice !== null) {
      navigate(PATHS.login, { replace: true });
    }
  }, [notice, navigate]);

  if (readToken() !== null) {
    return <Navigate to={PATHS.home} replace />;
  }

  async function sendLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setIsNoticeShown(false);
    setErrors(NO_ERRORS);
    setSending(true);
    try {
      await logIn({
        email: String(form.get("email")),
        password: String(form.get("password")),
      });
      navigate(PATHS.home, { replace: true });
    } catch (error) {
      setErrors(formErrorsFrom(error, SHOWN_FIELDS, t("unexpectedError")));
      setSending(false);
    }
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-slate-50 p-8">
      <h1 className="text-5xl font-bold text-blue-800">{t("appName")}</h1>
      <form
        onSubmit={sendLogin}
        noValidate
        className="flex w-full max-w-md flex-col gap-6"
      >
        {isNoticeShown && (
          <p role="status" className="text-xl text-slate-800">
            {t("accountCreated")}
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
        <button
          type="submit"
          disabled={sending}
          className="rounded-lg bg-blue-800 px-6 py-3 text-2xl text-white disabled:bg-slate-500"
        >
          {t("logIn")}
        </button>
      </form>
      <p className="text-xl text-slate-800">
        {t("noAccountYet")}{" "}
        <Link to={PATHS.signUp} className="text-blue-800 underline">
          {t("createAccount")}
        </Link>
      </p>
    </main>
  );
}
