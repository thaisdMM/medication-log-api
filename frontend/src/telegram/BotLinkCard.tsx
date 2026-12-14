import { QRCodeSVG } from "qrcode.react";
import { useEffect, useEffectEvent } from "react";
import { useTranslation } from "react-i18next";
import { ExternalButtonLink } from "../layout/ExternalButtonLink.tsx";
import type { BotLink } from "./telegramLink.ts";

const CLOCK_CHECK_MS = 1_000;
const QR_CODE_SIZE = 256;
const QR_CODE_MARGIN = 4;

type BotLinkCardProps = { botLink: BotLink; onExpired: () => void };

export function BotLinkCard({ botLink, onExpired }: BotLinkCardProps) {
  const { t } = useTranslation();
  const { link, expiresAt } = botLink;
  const expire = useEffectEvent(onExpired);

  useEffect(() => {
    const interval = setInterval(() => {
      if (Date.now() >= expiresAt) {
        clearInterval(interval);
        expire();
      }
    }, CLOCK_CHECK_MS);
    return () => clearInterval(interval);
  }, [expiresAt]);

  return (
    <>
      <p>{t("openBotLink")}</p>
      <ExternalButtonLink href={link}>{t("openTelegram")}</ExternalButtonLink>
      <QRCodeSVG
        value={link}
        size={QR_CODE_SIZE}
        marginSize={QR_CODE_MARGIN}
        title={t("qrCodeTitle")}
        className="h-auto max-w-full self-center"
      />
      <p>{t("validUntil", { time: new Date(expiresAt) })}</p>
    </>
  );
}
