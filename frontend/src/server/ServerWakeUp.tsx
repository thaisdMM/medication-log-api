import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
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
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-slate-50 p-8 text-center">
      {isWaiting ? (
        <p className="text-2xl text-slate-800" role="status">
          {t("serverStarting")}
        </p>
      ) : (
        <>
          <p className="text-2xl text-slate-800" role="alert">
            {t("serverUnreachable")}
          </p>
          <button
            type="button"
            onClick={() => setStatus("waiting")}
            className="rounded-lg bg-blue-800 px-6 py-3 text-2xl text-white"
          >
            {t("tryAgain")}
          </button>
        </>
      )}
    </main>
  );
}
