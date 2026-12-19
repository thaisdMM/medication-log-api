import { type FormEvent, type MouseEvent, useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { ApiError } from "../api/client.ts";
import type { LoginState } from "../auth/LoginPage.tsx";
import { clearToken, readToken } from "../auth/tokenStorage.ts";
import { useOpenLoginIfTokenRefused } from "../auth/useOpenLoginIfTokenRefused.ts";
import { ErrorMessages } from "../forms/ErrorMessages.tsx";
import {
  type FormErrors,
  formErrorsFrom,
  NO_ERRORS,
} from "../forms/formErrors.ts";
import { TextField } from "../forms/TextField.tsx";
import { Button } from "../layout/Button.tsx";
import { ButtonPair } from "../layout/ButtonPair.tsx";
import { Card } from "../layout/Card.tsx";
import { PATHS } from "../paths.ts";
import { deleteAccount } from "./account.ts";

const SHOWN_FIELDS = ["password"];
const ACCOUNT_DELETED: LoginState = { notice: "accountDeleted" };

function ignoreSecondOfDoubleClick(event: MouseEvent) {
  if (event.detail > 1) {
    event.preventDefault();
  }
}

type DeletionProps = {
  isDeleting: boolean;
  setIsDeleting: (isDeleting: boolean) => void;
};

type PasswordConfirmationProps = DeletionProps & { onCancel: () => void };

function PasswordConfirmation({
  isDeleting,
  setIsDeleting,
  onCancel,
}: PasswordConfirmationProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const openLoginIfTokenRefused = useOpenLoginIfTokenRefused();
  const [errors, setErrors] = useState<FormErrors>(NO_ERRORS);

  async function sendPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password"));
    const token = readToken();
    setErrors(NO_ERRORS);
    setIsDeleting(true);
    try {
      await deleteAccount(password);
    } catch (error) {
      if (openLoginIfTokenRefused(error)) {
        return;
      }
      const isAnswered = error instanceof ApiError;
      const unexpectedMessage = t(
        isAnswered ? "unexpectedError" : "deletionNotConfirmed",
      );
      setErrors(formErrorsFrom(error, SHOWN_FIELDS, unexpectedMessage));
      setIsDeleting(false);
      return;
    }
    if (readToken() === token) {
      clearToken();
      navigate(PATHS.login, { replace: true, state: ACCOUNT_DELETED });
    }
  }

  return (
    <form
      onSubmit={sendPassword}
      noValidate
      className="flex w-full flex-col gap-4"
    >
      <p>{t("deleteAccountQuestion")}</p>
      <ErrorMessages messages={errors.form} />
      <TextField
        name="password"
        label={t("password")}
        type="password"
        autoComplete="current-password"
        errors={errors.fields.password}
      />
      <ButtonPair>
        <Button
          type="submit"
          size="small"
          onClick={ignoreSecondOfDoubleClick}
          disabled={isDeleting}
        >
          {t("confirmDelete")}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isDeleting}
        >
          {t("cancel")}
        </Button>
      </ButtonPair>
    </form>
  );
}

export function DeleteAccount({ isDeleting, setIsDeleting }: DeletionProps) {
  const { t } = useTranslation();
  const titleId = useId();
  const [isConfirming, setIsConfirming] = useState(false);

  return (
    <Card titleId={titleId}>
      <h3 id={titleId} className="text-2xl font-bold">
        {t("deleteAccount")}
      </h3>
      <p>{t("deleteAccountInfo")}</p>
      {isConfirming ? (
        <PasswordConfirmation
          isDeleting={isDeleting}
          setIsDeleting={setIsDeleting}
          onCancel={() => setIsConfirming(false)}
        />
      ) : (
        <Button
          type="button"
          variant="secondary"
          onClick={() => setIsConfirming(true)}
        >
          {t("deleteAccount")}
        </Button>
      )}
    </Card>
  );
}
