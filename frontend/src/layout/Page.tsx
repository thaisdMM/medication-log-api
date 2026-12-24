import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

type PageProps = {
  children: ReactNode;
  isTextCentred?: boolean;
};

export function Page({ children, isTextCentred = false }: PageProps) {
  const { t } = useTranslation();
  const textAlignment = isTextCentred ? "text-center" : "text-left";

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-slate-50 p-8 wrap-anywhere">
      <h1 className="text-5xl font-bold text-blue-800">{t("appName")}</h1>
      <div
        className={`flex w-full max-w-md flex-col items-center gap-6 ${textAlignment}`}
      >
        {children}
      </div>
    </main>
  );
}
