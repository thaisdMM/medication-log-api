import { useTranslation } from "react-i18next";
import { ErrorMessages } from "../forms/ErrorMessages.tsx";
import { Button } from "../layout/Button.tsx";
import { ApiError } from "./client.ts";
import { errorMessagesFrom } from "./errorMessages.ts";

type LoadErrorProps = { error: unknown; tryAgain: () => void };

export function LoadError({ error, tryAgain }: LoadErrorProps) {
  const { t } = useTranslation();
  const isNotFound = error instanceof ApiError && error.isNotFound;

  return (
    <>
      <ErrorMessages
        messages={errorMessagesFrom(error, t("unexpectedError"))}
      />
      {!isNotFound && (
        <Button type="button" onClick={tryAgain}>
          {t("tryAgain")}
        </Button>
      )}
    </>
  );
}
