import type { ReactNode } from "react";

export function ButtonPair({ children }: { children: ReactNode }) {
  return (
    <div className="grid w-full max-w-72 auto-rows-fr grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-4">
      {children}
    </div>
  );
}
