import { type MouseEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { ApiError } from "../api/client.ts";
import { errorMessagesFrom } from "../api/errorMessages.ts";
import { Button } from "../layout/Button.tsx";
import { PATHS } from "../paths.ts";
import { ErrorMessages } from "./ErrorMessages.tsx";
import { useIsStillShown } from "./useIsStillShown.ts";

type DeleteConfirmationProps = {
  question: string;
  remove: () => Promise<void>;
  onDeleted: () => void;
  onCancel: () => void;
};

export function DeleteConfirmation({
  question,
  remove,
  onDeleted,
  onCancel,
}: DeleteConfirmationProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isStillShown = useIsStillShown();
  const [errors, setErrors] = useState<string[]>([]);
  const [sending, setSending] = useState(false);

  async function sendDeletion(event: MouseEvent) {
    const isSecondOfDoubleClick = event.detail > 1;
    if (isSecondOfDoubleClick) {
      return;
    }
    setErrors([]);
    setSending(true);
    try {
      await remove();
    } catch (error) {
      if (error instanceof ApiError && error.isTokenRefused) {
        if (isStillShown.current) {
          navigate(PATHS.login, { replace: true });
        }
        return;
      }
      setErrors(errorMessagesFrom(error, t("unexpectedError")));
      setSending(false);
      return;
    }
    onDeleted();
  }

  return (
    <div className="mt-2 flex flex-col gap-4">
      <p>{question}</p>
      <ErrorMessages messages={errors} />
      <div className="flex flex-wrap items-center gap-4">
        <Button type="button" onClick={sendDeletion} disabled={sending}>
          {t("confirmDelete")}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={sending}
        >
          {t("cancel")}
        </Button>
      </div>
    </div>
  );
}
