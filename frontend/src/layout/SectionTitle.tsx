import type { ReactNode, Ref } from "react";
import { FOCUS_STYLES } from "./focus.ts";

type SectionTitleProps = {
  children: ReactNode;
  ref?: Ref<HTMLHeadingElement>;
};

export function SectionTitle({ children, ref }: SectionTitleProps) {
  const canReceiveFocus = ref !== undefined;

  return (
    <h2
      ref={ref}
      tabIndex={canReceiveFocus ? -1 : undefined}
      className={`text-3xl font-bold text-slate-800 ${FOCUS_STYLES}`}
    >
      {children}
    </h2>
  );
}
