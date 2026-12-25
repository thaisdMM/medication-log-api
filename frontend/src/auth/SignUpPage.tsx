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
import { Button } from "../layout/Button.tsx";
import { Page } from "../layout/Page.tsx";
import { PATHS } from "../paths.ts";
import { createAccount } from "./createAccount.ts";
import type { LoginState } from "./LoginPage.tsx";
import { logIn } from "./logIn.ts";
import { readToken } from "./tokenStorage.ts";

const SHOWN_FIELDS = ["name", "email", "password"];
const ACCOUNT_CREATED: LoginState = { notice: "accountCreated" };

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
    <Page>
      <form
        onSubmit={sendSignUp}
        noValidate
        className="flex w-full flex-col gap-6"
      >
        <ErrorMessages messages={errors.form} />
        <TextField
          name="name"
          label={t("nameRequired")}
          type="text"
          autoComplete="name"
          errors={errors.fields.name}
        />
        <TextField
          name="email"
          label={t("emailRequired")}
          type="email"
          autoComplete="email"
          errors={errors.fields.email}
        />
        <TextField
          name="password"
          label={t("passwordRequired")}
          type="password"
          autoComplete="new-password"
          placeholder={t("passwordExample")}
          rules={[
            t("passwordRules.length"),
            t("passwordRules.notOnlyNumbers"),
            t("passwordRules.notSimilar"),
            t("passwordRules.notCommon"),
          ]}
          errors={errors.fields.password}
        />
        <Button
          type="submit"
          waitingLabel={t("creatingAccount")}
          isWaiting={sending}
        >
          {t("createAccount")}
        </Button>
      </form>
      <p className="text-xl text-slate-800">
        {t("haveAccount")}{" "}
        <Link to={PATHS.login} className="text-blue-800 underline">
          {t("logIn")}
        </Link>
      </p>
    </Page>
  );
}
