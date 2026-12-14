import type { ReactNode } from "react";
import { Link } from "react-router";
import { type ButtonVariant, buttonStyles } from "./Button.tsx";

const POINTER_STYLES = {
  primary: "hover:bg-blue-900 hover:shadow-md active:bg-blue-950",
  secondary: "hover:bg-blue-50 hover:shadow-md active:bg-blue-100",
};

export function buttonLinkStyles(variant: ButtonVariant) {
  return `${buttonStyles(variant)} text-center ${POINTER_STYLES[variant]}`;
}

type ButtonLinkProps = {
  children: ReactNode;
  to: string;
  variant?: ButtonVariant;
};

export function ButtonLink({
  children,
  to,
  variant = "primary",
}: ButtonLinkProps) {
  return (
    <Link to={to} className={buttonLinkStyles(variant)}>
      {children}
    </Link>
  );
}
