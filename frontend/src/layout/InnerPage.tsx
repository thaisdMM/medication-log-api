import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { SectionTitle } from "./SectionTitle.tsx";

type InnerPageProps = { title: string; children: ReactNode };

export function InnerPage({ title, children }: InnerPageProps) {
  const { t } = useTranslation();

  return (
    <div className="min-h-svh bg-slate-50">
      <header className="border-b-2 border-slate-300 bg-white px-6 py-4">
        <h1 className="mx-auto max-w-5xl text-4xl font-bold text-blue-800">
          {t("appName")}
        </h1>
      </header>
      <main className="mx-auto flex max-w-xl flex-col items-start gap-6 p-6">
        <SectionTitle>{title}</SectionTitle>
        {children}
      </main>
    </div>
  );
}
