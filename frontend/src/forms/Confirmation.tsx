import { type MouseEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { errorMessagesFrom } from "../api/errorMessages.ts";
import { useOpenLoginIfTokenRefused } from "../auth/useOpenLoginIfTokenRefused.ts";
import { Button } from "../layout/Button.tsx";
import { ButtonPair } from "../layout/ButtonPair.tsx";
import { ErrorMessages } from "./ErrorMessages.tsx";

type ConfirmationProps = {
  question: string;
  confirmLabel: string;
  confirmingLabel: string;
  confirm: () => Promise<void>;
  onConfirmed?: () => void;
  onCancel: () => void;
};

export function Confirmation({
  question,
  confirmLabel,
  confirmingLabel,
  confirm,
  onConfirmed,
  onCancel,
}: ConfirmationProps) {
  const { t } = useTranslation();
  const openLoginIfTokenRefused = useOpenLoginIfTokenRefused();
  const [errors, setErrors] = useState<string[]>([]);
  const [sending, setSending] = useState(false);

  async function sendConfirmation(event: MouseEvent) {
    const isSecondOfDoubleClick = event.detail > 1;
    if (isSecondOfDoubleClick) {
      return;
    }
    setErrors([]);
    setSending(true);
    try {
      await confirm();
    } catch (error) {
      if (openLoginIfTokenRefused(error)) {
        return;
      }
      setErrors(errorMessagesFrom(error, t("unexpectedError")));
      setSending(false);
      return;
    }
    onConfirmed?.();
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <p>{question}</p>
      <ErrorMessages messages={errors} />
      <ButtonPair>
        <Button
          type="button"
          size="small"
          onClick={sendConfirmation}
          waitingLabel={confirmingLabel}
          isWaiting={sending}
        >
          {confirmLabel}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={sending}
        >
          {t("cancel")}
        </Button>
      </ButtonPair>
    </div>
  );
}
