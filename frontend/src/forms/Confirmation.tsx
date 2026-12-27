import { type MouseEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";
import { errorMessagesFrom } from "../api/errorMessages.ts";
import { useOpenLoginIfTokenRefused } from "../auth/useOpenLoginIfTokenRefused.ts";
import { Button } from "../layout/Button.tsx";
import { ButtonPair } from "../layout/ButtonPair.tsx";
import { moveLostFocusTo } from "../layout/focus.ts";
import { ConfirmationQuestion } from "./ConfirmationQuestion.tsx";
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
  const confirmButton = useRef<HTMLButtonElement>(null);
  const [failure, setFailure] = useState<unknown>(null);
  const [sending, setSending] = useState(false);

  async function sendConfirmation(event: MouseEvent) {
    const isSecondOfDoubleClick = event.detail > 1;
    if (isSecondOfDoubleClick) {
      return;
    }
    setFailure(null);
    setSending(true);
    try {
      await confirm();
    } catch (error) {
      if (openLoginIfTokenRefused(error)) {
        return;
      }
      flushSync(() => {
        setFailure(error);
        setSending(false);
      });
      moveLostFocusTo(confirmButton.current);
      return;
    }
    onConfirmed?.();
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <ConfirmationQuestion>{question}</ConfirmationQuestion>
      <ErrorMessages
        messages={errorMessagesFrom(failure, t("unexpectedError"))}
      />
      <ButtonPair>
        <Button
          ref={confirmButton}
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
