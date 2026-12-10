import { type FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useNavigate } from "react-router";
import { apiRequest } from "../api/client.ts";
import { ErrorMessages } from "../forms/ErrorMessages.tsx";
import {
  type FormErrors,
  formErrorsFrom,
  NO_ERRORS,
} from "../forms/formErrors.ts";
import { TextField } from "../forms/TextField.tsx";
import { PATHS } from "../paths.ts";
import { readToken, saveToken } from "./tokenStorage.ts";

type LoginAnswer = { token: string };

const SHOWN_FIELDS = ["email", "password"];

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [errors, setErrors] = useState<FormErrors>(NO_ERRORS);
  const [sending, setSending] = useState(false);

  if (readToken() !== null) {
    return <Navigate to={PATHS.home} replace />;
  }

  async function logIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setErrors(NO_ERRORS);
    setSending(true);
    try {
      const answer = (await apiRequest("/api/auth/login/", {
        method: "POST",
        body: { email: form.get("email"), password: form.get("password") },
      })) as LoginAnswer;
      saveToken(answer.token);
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
        onSubmit={logIn}
        noValidate
        className="flex w-full max-w-md flex-col gap-6"
      >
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
    </main>
  );
}
