import type { ReactNode } from "react";

const VARIANT_STYLES = {
  primary:
    "px-6 py-3 text-2xl bg-blue-800 text-white enabled:hover:bg-blue-900 enabled:active:bg-blue-950 disabled:bg-slate-500",
  secondary:
    "border-2 border-blue-800 px-4 py-2 text-xl bg-white text-blue-800 enabled:hover:bg-blue-50 enabled:active:bg-blue-100",
};

type ButtonProps = {
  children: ReactNode;
  type: "button" | "submit";
  variant?: keyof typeof VARIANT_STYLES;
  onClick?: () => void;
  disabled?: boolean;
  "aria-controls"?: string;
};

export function Button({
  children,
  type,
  variant = "primary",
  onClick,
  disabled,
  "aria-controls": ariaControls,
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-controls={ariaControls}
      className={`cursor-pointer rounded-lg enabled:hover:shadow-md focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-blue-800 disabled:cursor-not-allowed ${VARIANT_STYLES[variant]}`}
    >
      {children}
    </button>
  );
}
