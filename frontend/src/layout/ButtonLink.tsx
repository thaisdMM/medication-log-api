import type { ReactNode } from "react";
import { Link } from "react-router";
import { BUTTON_BASE_STYLES, VARIANT_STYLES } from "./Button.tsx";

const POINTER_STYLES = {
  primary: "hover:bg-blue-900 hover:shadow-md active:bg-blue-950",
  secondary: "hover:bg-blue-50 hover:shadow-md active:bg-blue-100",
};

export function buttonLinkStyles(variant: keyof typeof VARIANT_STYLES) {
  return `${BUTTON_BASE_STYLES} text-center ${VARIANT_STYLES[variant]} ${POINTER_STYLES[variant]}`;
}

type ButtonLinkProps = {
  children: ReactNode;
  to: string;
  variant?: keyof typeof VARIANT_STYLES;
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
