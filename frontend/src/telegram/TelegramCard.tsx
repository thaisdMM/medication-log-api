import { useId } from "react";
import { useTranslation } from "react-i18next";
import { useLoaded } from "../api/useLoaded.ts";
import { ButtonLink } from "../layout/ButtonLink.tsx";
import { LoadingMessage } from "../layout/LoadingMessage.tsx";
import { PATHS } from "../paths.ts";
import { getTelegramLink } from "./telegramLink.ts";

const CARD_CONTENTS = {
  unknown: { text: "telegramCardPurpose", link: "openTelegramPage" },
  notLinked: { text: "telegramCardPurpose", link: "linkTelegram" },
  linked: { text: "telegramLinked", link: "manageTelegram" },
} as const;

type CardState = keyof typeof CARD_CONTENTS;

const CARD_STATES = Object.keys(CARD_CONTENTS) as CardState[];

type CardContentProps = { state: CardState; isShown: boolean };

function CardContent({ state, isShown }: CardContentProps) {
  const { t } = useTranslation();
  const { text, link } = CARD_CONTENTS[state];

  return (
    <div
      aria-hidden={isShown ? undefined : true}
      className={`col-start-1 row-start-1 flex flex-col items-start gap-4 ${isShown ? "" : "invisible"}`}
    >
      <p>{t(text)}</p>
      <ButtonLink to={PATHS.telegram} variant="secondary">
        {t(link)}
      </ButtonLink>
    </div>
  );
}

type StackedCardContentsProps = { currentState: CardState | null };

function StackedCardContents({ currentState }: StackedCardContentsProps) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1">
      {currentState === null && (
        <div className="col-start-1 row-start-1">
          <LoadingMessage text={t("loading")} />
        </div>
      )}
      {CARD_STATES.map((cardState) => (
        <CardContent
          key={cardState}
          state={cardState}
          isShown={cardState === currentState}
        />
      ))}
    </div>
  );
}

export function TelegramCard() {
  const { t } = useTranslation();
  const titleId = useId();
  const { data, isLoading } = useLoaded(getTelegramLink);
  let currentState: CardState | null = null;
  if (data !== null) {
    currentState = data.linkedAt === null ? "notLinked" : "linked";
  } else if (!isLoading) {
    currentState = "unknown";
  }

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-4 rounded-lg border-l-8 border-blue-800 bg-blue-50 p-4 text-xl text-slate-800"
    >
      <h2 id={titleId} className="hidden text-2xl font-bold md:block">
        {t("telegram")}
      </h2>
      <StackedCardContents currentState={currentState} />
    </section>
  );
}
