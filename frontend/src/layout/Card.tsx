import type { ReactNode } from "react";

type CardProps = { children: ReactNode; titleId: string };

export function Card({ children, titleId }: CardProps) {
  return (
    <section
      aria-labelledby={titleId}
      className="flex w-full flex-col items-start gap-4 rounded-lg border-2 border-slate-300 bg-white p-4 text-xl text-slate-800"
    >
      {children}
    </section>
  );
}
