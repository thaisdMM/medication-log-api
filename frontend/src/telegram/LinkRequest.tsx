import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { ApiError } from "../api/client.ts";
import { errorMessagesFrom } from "../api/errorMessages.ts";
import { ErrorMessages } from "../forms/ErrorMessages.tsx";
import { useIsStillShown } from "../forms/useIsStillShown.ts";
import { Button } from "../layout/Button.tsx";
import { PATHS } from "../paths.ts";
import { BotLinkCard } from "./BotLinkCard.tsx";
import {
  type BotLink,
  generateBotLink,
  getTelegramLink,
} from "./telegramLink.ts";

type Stage =
  | { name: "noBotLink" }
  | { name: "open"; botLink: BotLink }
  | { name: "checkingExpired" }
  | { name: "expired" };

type LinkRequestProps = { onLinked: (linkedAt: string) => void };

export function LinkRequest({ onLinked }: LinkRequestProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isStillShown = useIsStillShown();
  const latestSend = useRef(0);
  const [stage, setStage] = useState<Stage>({ name: "noBotLink" });
  const [isNotLinkedYet, setIsNotLinkedYet] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [sending, setSending] = useState(false);

  async function send<Answer>(
    request: () => Promise<Answer>,
    showAnswer: (answer: Answer) => void,
  ) {
    latestSend.current += 1;
    const thisSend = latestSend.current;
    let messages: string[] = [];
    setErrors([]);
    setIsNotLinkedYet(false);
    setSending(true);
    try {
      const answer = await request();
      if (thisSend !== latestSend.current) {
        return;
      }
      showAnswer(answer);
    } catch (error) {
      if (thisSend !== latestSend.current) {
        return;
      }
      if (error instanceof ApiError && error.isTokenRefused) {
        if (isStillShown.current) {
          navigate(PATHS.login, { replace: true });
        }
        return;
      }
      messages = errorMessagesFrom(error, t("unexpectedError"));
    }
    setErrors(messages);
    setSending(false);
  }

  function checkLink(onNotLinked: () => void) {
    send(getTelegramLink, ({ linkedAt }) => {
      if (linkedAt === null) {
        onNotLinked();
      } else {
        onLinked(linkedAt);
      }
    });
  }

  function generate() {
    setStage((current) =>
      current.name === "open" ? { name: "noBotLink" } : current,
    );
    send(generateBotLink, (botLink) => setStage({ name: "open", botLink }));
  }

  function checkAgain() {
    checkLink(() => setIsNotLinkedYet(true));
  }

  function checkExpired() {
    setStage({ name: "checkingExpired" });
    checkLink(() => setStage({ name: "expired" }));
  }

  if (stage.name === "open") {
    return (
      <>
        <BotLinkCard botLink={stage.botLink} onExpired={checkExpired} />
        <ErrorMessages messages={errors} />
        {isNotLinkedYet && <p role="status">{t("notLinkedYet")}</p>}
        <Button
          type="button"
          variant="secondary"
          onClick={checkAgain}
          disabled={sending}
        >
          {t("checkAgain")}
        </Button>
        {isNotLinkedYet && (
          <Button type="button" variant="secondary" onClick={generate}>
            {t("generateNewLink")}
          </Button>
        )}
      </>
    );
  }
  if (stage.name === "checkingExpired") {
    return sending ? (
      <p role="status">{t("checkingLink")}</p>
    ) : (
      <>
        <ErrorMessages messages={errors} />
        <Button type="button" onClick={checkExpired}>
          {t("tryAgain")}
        </Button>
      </>
    );
  }
  const hasExpired = stage.name === "expired";
  return (
    <>
      {hasExpired ? (
        <p role="status">{t("linkExpired")}</p>
      ) : (
        <p>{t("telegramPurpose")}</p>
      )}
      <ErrorMessages messages={errors} />
      <Button type="button" onClick={generate} disabled={sending}>
        {t(hasExpired ? "generateNewLink" : "generateLink")}
      </Button>
    </>
  );
}
