import type { ReactNode } from "react";

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-3xl font-bold text-slate-800">{children}</h2>;
}
