import type { ReactNode } from "react";
import { buttonLinkStyles } from "./ButtonLink.tsx";

type ExternalButtonLinkProps = { children: ReactNode; href: string };

export function ExternalButtonLink({
  children,
  href,
}: ExternalButtonLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={buttonLinkStyles("primary")}
    >
      {children}
    </a>
  );
}
