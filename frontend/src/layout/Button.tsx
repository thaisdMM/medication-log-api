import type { MouseEventHandler, ReactNode } from "react";

const SIZE_STYLES = {
  large: "px-6 py-3 text-2xl",
  small: "px-4 py-2 text-xl",
};

const VARIANT_STYLES = {
  primary:
    "bg-blue-800 text-white enabled:hover:bg-blue-900 enabled:active:bg-blue-950 disabled:bg-slate-500",
  secondary:
    "border-2 border-blue-800 bg-white text-blue-800 enabled:hover:bg-blue-50 enabled:active:bg-blue-100 disabled:border-slate-500 disabled:text-slate-500",
};

const DEFAULT_SIZES = { primary: "large", secondary: "small" } as const;

const BASE_STYLES =
  "cursor-pointer rounded-lg enabled:hover:shadow-md focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-blue-800 disabled:cursor-not-allowed";

export type ButtonVariant = keyof typeof VARIANT_STYLES;
type ButtonSize = keyof typeof SIZE_STYLES;

export function buttonStyles(
  variant: ButtonVariant,
  size: ButtonSize = DEFAULT_SIZES[variant],
) {
  return `${BASE_STYLES} ${SIZE_STYLES[size]} ${VARIANT_STYLES[variant]}`;
}

type ButtonProps = {
  children: ReactNode;
  type: "button" | "submit";
  variant?: ButtonVariant;
  size?: ButtonSize;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  "aria-controls"?: string;
};

export function Button({
  children,
  type,
  variant = "primary",
  size,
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
      className={buttonStyles(variant, size)}
    >
      {children}
    </button>
  );
}
