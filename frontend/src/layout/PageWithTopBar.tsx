import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { SectionTitle } from "./SectionTitle.tsx";

type PageWithTopBarProps = {
  children: ReactNode;
  title?: string;
  topBarContent?: ReactNode;
  isWide?: boolean;
};

export function PageWithTopBar({
  children,
  title,
  topBarContent,
  isWide = false,
}: PageWithTopBarProps) {
  const { t } = useTranslation();
  const width = isWide ? "max-w-5xl" : "max-w-xl";

  return (
    <div className="min-h-svh bg-slate-50 wrap-anywhere">
      <header className="border-b-2 border-slate-300 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-3 sm:flex-nowrap">
          <h1 className="text-4xl font-bold text-blue-800 sm:shrink-0">
            {t("appName")}
          </h1>
          {topBarContent}
        </div>
      </header>
      <main className={`mx-auto flex ${width} flex-col items-start gap-6 p-6`}>
        {title !== undefined && <SectionTitle>{title}</SectionTitle>}
        {children}
      </main>
    </div>
  );
}
