import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../layout/Button.tsx";
import { LoadingMessage } from "../layout/LoadingMessage.tsx";
import { Page } from "../layout/Page.tsx";
import { waitForServer } from "./waitForServer.ts";

type ServerStatus = "waiting" | "ready" | "unreachable";

export function ServerWakeUp({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [status, setStatus] = useState<ServerStatus>("waiting");
  const isWaiting = status === "waiting";

  useEffect(() => {
    if (!isWaiting) {
      return;
    }
    const controller = new AbortController();
    waitForServer(controller.signal).then((ready) => {
      if (!controller.signal.aborted) {
        setStatus(ready ? "ready" : "unreachable");
      }
    });
    return () => controller.abort();
  }, [isWaiting]);

  if (status === "ready") {
    return children;
  }

  return (
    <Page isTextCentred>
      {isWaiting ? (
        <LoadingMessage text={t("serverStarting")} />
      ) : (
        <>
          <p className="text-2xl text-slate-800" role="alert">
            {t("serverUnreachable")}
          </p>
          <Button type="button" onClick={() => setStatus("waiting")}>
            {t("tryAgain")}
          </Button>
        </>
      )}
    </Page>
  );
}
