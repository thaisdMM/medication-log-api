import { type ReactNode, useEffect, useRef } from "react";
import { FOCUS_STYLES } from "../layout/focus.ts";

export function ConfirmationQuestion({ children }: { children: ReactNode }) {
  const question = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    question.current?.focus();
  }, []);

  return (
    <p ref={question} tabIndex={-1} className={FOCUS_STYLES}>
      {children}
    </p>
  );
}
