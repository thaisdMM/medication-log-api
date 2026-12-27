import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { LanguageSwitch } from "../i18n/LanguageSwitch.tsx";

type PageProps = {
  children: ReactNode;
  isTextCentred?: boolean;
  hasLanguageSwitch?: boolean;
};

export function Page({
  children,
  isTextCentred = false,
  hasLanguageSwitch = false,
}: PageProps) {
  const { t } = useTranslation();
  const textAlignment = isTextCentred ? "text-center" : "text-left";

  return (
    <div className="flex min-h-svh flex-col bg-slate-50 wrap-anywhere">
      {hasLanguageSwitch && (
        <header className="self-end px-6 pt-4">
          <LanguageSwitch />
        </header>
      )}
      <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8">
        <h1 className="text-5xl font-bold text-blue-800">{t("appName")}</h1>
        <div
          className={`flex w-full max-w-md flex-col items-center gap-6 ${textAlignment}`}
        >
          {children}
        </div>
      </main>
    </div>
  );
}
