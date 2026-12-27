import {
  type FormEvent,
  type MouseEvent,
  useId,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";
import { ApiError } from "../api/client.ts";
import { useForgetTokenAndOpenLoginAfter } from "../auth/useForgetTokenAndOpenLoginAfter.ts";
import { useOpenLoginIfTokenRefused } from "../auth/useOpenLoginIfTokenRefused.ts";
import { ConfirmationQuestion } from "../forms/ConfirmationQuestion.tsx";
import { ErrorMessages } from "../forms/ErrorMessages.tsx";
import { formErrorsFrom } from "../forms/formErrors.ts";
import { TextField } from "../forms/TextField.tsx";
import { useConfirmation } from "../forms/useConfirmation.ts";
import { Button } from "../layout/Button.tsx";
import { ButtonPair } from "../layout/ButtonPair.tsx";
import { Card } from "../layout/Card.tsx";
import { moveLostFocusTo } from "../layout/focus.ts";
import { deleteAccount } from "./account.ts";

const SHOWN_FIELDS = ["password"];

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
  const forgetTokenAndOpenLoginAfter = useForgetTokenAndOpenLoginAfter();
  const openLoginIfTokenRefused = useOpenLoginIfTokenRefused();
  const passwordField = useRef<HTMLInputElement>(null);
  const confirmButton = useRef<HTMLButtonElement>(null);
  const [failure, setFailure] = useState<unknown>(null);
  const errors = errorsFrom(failure);

  function errorsFrom(error: unknown) {
    const isAnswered = error instanceof ApiError;
    const unexpectedMessage = t(
      isAnswered ? "unexpectedError" : "deletionNotConfirmed",
    );
    return formErrorsFrom(error, SHOWN_FIELDS, unexpectedMessage);
  }

  async function sendPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password"));
    setFailure(null);
    setIsDeleting(true);
    try {
      await forgetTokenAndOpenLoginAfter(
        () => deleteAccount(password),
        "accountDeleted",
      );
    } catch (error) {
      if (openLoginIfTokenRefused(error)) {
        return;
      }
      flushSync(() => {
        setFailure(error);
        setIsDeleting(false);
      });
      const isPasswordRefused = errorsFrom(error).fields.password !== undefined;
      const isFocusOnConfirmButton =
        document.activeElement === confirmButton.current;
      if (isPasswordRefused && isFocusOnConfirmButton) {
        passwordField.current?.focus();
      } else {
        moveLostFocusTo(
          isPasswordRefused ? passwordField.current : confirmButton.current,
        );
      }
    }
  }

  return (
    <form
      onSubmit={sendPassword}
      noValidate
      className="flex w-full flex-col gap-4"
    >
      <ConfirmationQuestion>{t("deleteAccountQuestion")}</ConfirmationQuestion>
      <ErrorMessages messages={errors.form} />
      <TextField
        ref={passwordField}
        name="password"
        label={t("password")}
        type="password"
        autoComplete="current-password"
        errors={errors.fields.password}
      />
      <ButtonPair>
        <Button
          ref={confirmButton}
          type="submit"
          size="small"
          onClick={ignoreSecondOfDoubleClick}
          waitingLabel={t("deleting")}
          isWaiting={isDeleting}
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
  const {
    isConfirming,
    openConfirmation,
    cancelConfirmation,
    buttonThatOpensConfirmation,
  } = useConfirmation();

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
          onCancel={cancelConfirmation}
        />
      ) : (
        <Button
          ref={buttonThatOpensConfirmation}
          type="button"
          variant="secondary"
          onClick={openConfirmation}
        >
          {t("deleteAccount")}
        </Button>
      )}
    </Card>
  );
}
