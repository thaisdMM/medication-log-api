import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Confirmation } from "../forms/Confirmation.tsx";
import { Button } from "../layout/Button.tsx";
import { LinkRequest } from "./LinkRequest.tsx";
import { unlinkTelegram } from "./telegramLink.ts";

type LinkedProps = { linkedAt: string; onUnlinked: () => void };

function Linked({ linkedAt, onUnlinked }: LinkedProps) {
  const { t } = useTranslation();
  const [isConfirming, setIsConfirming] = useState(false);

  return (
    <>
      <p>{t("linkedSince", { date: new Date(linkedAt) })}</p>
      {isConfirming ? (
        <Confirmation
          question={t("unlinkQuestion")}
          confirmLabel={t("confirmUnlink")}
          confirm={unlinkTelegram}
          onConfirmed={onUnlinked}
          onCancel={() => setIsConfirming(false)}
        />
      ) : (
        <Button
          type="button"
          variant="secondary"
          onClick={() => setIsConfirming(true)}
        >
          {t("unlink")}
        </Button>
      )}
    </>
  );
}

type TelegramSectionProps = { initialLinkedAt: string | null };

export function TelegramSection({ initialLinkedAt }: TelegramSectionProps) {
  const { t } = useTranslation();
  const [linkedAt, setLinkedAt] = useState(initialLinkedAt);

  return (
    <section className="flex w-full flex-col gap-4 rounded-lg border-2 border-slate-300 bg-white p-4 text-2xl text-slate-800">
      <h3 className="font-bold">{t("telegram")}</h3>
      {linkedAt === null ? (
        <LinkRequest onLinked={setLinkedAt} />
      ) : (
        <Linked linkedAt={linkedAt} onUnlinked={() => setLinkedAt(null)} />
      )}
    </section>
  );
}
