import { type FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, Navigate, useNavigate } from "react-router";
import { ErrorMessages } from "../forms/ErrorMessages.tsx";
import {
  type FormErrors,
  formErrorsFrom,
  NO_ERRORS,
} from "../forms/formErrors.ts";
import { TextField } from "../forms/TextField.tsx";
import { PATHS } from "../paths.ts";
import { createAccount } from "./createAccount.ts";
import type { LoginNotice } from "./LoginPage.tsx";
import { logIn } from "./logIn.ts";
import { readToken } from "./tokenStorage.ts";

const SHOWN_FIELDS = ["name", "email", "password"];
const ACCOUNT_CREATED: LoginNotice = { accountCreated: true };

export function SignUpPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [errors, setErrors] = useState<FormErrors>(NO_ERRORS);
  const [sending, setSending] = useState(false);

  if (readToken() !== null) {
    return <Navigate to={PATHS.home} replace />;
  }

  async function sendSignUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const credentials = {
      email: String(form.get("email")),
      password: String(form.get("password")),
    };
    setErrors(NO_ERRORS);
    setSending(true);
    try {
      await createAccount({ ...credentials, name: String(form.get("name")) });
    } catch (error) {
      setErrors(formErrorsFrom(error, SHOWN_FIELDS, t("unexpectedError")));
      setSending(false);
      return;
    }
    try {
      await logIn(credentials);
      navigate(PATHS.home, { replace: true });
    } catch {
      navigate(PATHS.login, { replace: true, state: ACCOUNT_CREATED });
    }
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-slate-50 p-8">
      <h1 className="text-5xl font-bold text-blue-800">{t("appName")}</h1>
      <form
        onSubmit={sendSignUp}
        noValidate
        className="flex w-full max-w-md flex-col gap-6"
      >
        <ErrorMessages messages={errors.form} />
        <TextField
          name="name"
          label={t("name")}
          type="text"
          autoComplete="name"
          errors={errors.fields.name}
        />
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
          autoComplete="new-password"
          errors={errors.fields.password}
        />
        <button
          type="submit"
          disabled={sending}
          className="rounded-lg bg-blue-800 px-6 py-3 text-2xl text-white disabled:bg-slate-500"
        >
          {t("createAccount")}
        </button>
      </form>
      <p className="text-xl text-slate-800">
        {t("haveAccount")}{" "}
        <Link to={PATHS.login} className="text-blue-800 underline">
          {t("logIn")}
        </Link>
      </p>
    </main>
  );
}
