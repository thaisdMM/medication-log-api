import { useState } from "react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";
import { Confirmation } from "../forms/Confirmation.tsx";
import { useConfirmation } from "../forms/useConfirmation.ts";
import { Button } from "../layout/Button.tsx";
import { LinkRequest } from "./LinkRequest.tsx";
import { unlinkTelegram } from "./telegramLink.ts";

type LinkedProps = { linkedAt: string; onUnlinked: () => void };

function Linked({ linkedAt, onUnlinked }: LinkedProps) {
  const { t } = useTranslation();
  const {
    isConfirming,
    openConfirmation,
    cancelConfirmation,
    buttonThatOpensConfirmation,
  } = useConfirmation();

  return (
    <>
      <p>{t("linkedSince", { date: new Date(linkedAt) })}</p>
      {isConfirming ? (
        <Confirmation
          question={t("unlinkQuestion")}
          confirmLabel={t("confirmUnlink")}
          confirmingLabel={t("unlinking")}
          confirm={unlinkTelegram}
          onConfirmed={onUnlinked}
          onCancel={cancelConfirmation}
        />
      ) : (
        <Button
          ref={buttonThatOpensConfirmation}
          type="button"
          variant="secondary"
          onClick={openConfirmation}
        >
          {t("unlink")}
        </Button>
      )}
    </>
  );
}

type TelegramSectionProps = {
  initialLinkedAt: string | null;
  onUnlinked: () => void;
};

export function TelegramSection({
  initialLinkedAt,
  onUnlinked,
}: TelegramSectionProps) {
  const [linkedAt, setLinkedAt] = useState(initialLinkedAt);

  function showUnlinked() {
    flushSync(() => setLinkedAt(null));
    onUnlinked();
  }

  return (
    <div className="flex w-full flex-col items-start gap-4 rounded-lg border-2 border-slate-300 bg-white p-4 text-2xl text-slate-800">
      {linkedAt === null ? (
        <LinkRequest onLinked={setLinkedAt} />
      ) : (
        <Linked linkedAt={linkedAt} onUnlinked={showUnlinked} />
      )}
    </div>
  );
}
