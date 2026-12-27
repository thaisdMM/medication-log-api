import type { MouseEventHandler, ReactNode, Ref } from "react";
import { FOCUS_STYLES } from "./focus.ts";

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

const BASE_STYLES = `cursor-pointer rounded-lg enabled:hover:shadow-md ${FOCUS_STYLES} disabled:cursor-not-allowed`;

export type ButtonVariant = keyof typeof VARIANT_STYLES;
type ButtonSize = keyof typeof SIZE_STYLES;

export function buttonStyles(
  variant: ButtonVariant,
  size: ButtonSize = DEFAULT_SIZES[variant],
) {
  return `${BASE_STYLES} ${SIZE_STYLES[size]} ${VARIANT_STYLES[variant]}`;
}

type ButtonLabelProps = { children: ReactNode; isShown: boolean };

function ButtonLabel({ children, isShown }: ButtonLabelProps) {
  return (
    <span
      aria-hidden={isShown ? undefined : true}
      className={`col-start-1 row-start-1 ${isShown ? "" : "invisible"}`}
    >
      {children}
    </span>
  );
}

type ButtonProps = {
  children: ReactNode;
  type: "button" | "submit";
  variant?: ButtonVariant;
  size?: ButtonSize;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  waitingLabel?: string;
  isWaiting?: boolean;
  ref?: Ref<HTMLButtonElement>;
  lang?: string;
  "aria-controls"?: string;
  "aria-pressed"?: boolean;
};

export function Button({
  children,
  type,
  variant = "primary",
  size,
  onClick,
  disabled = false,
  waitingLabel,
  isWaiting = false,
  ref,
  lang,
  "aria-controls": ariaControls,
  "aria-pressed": ariaPressed,
}: ButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      onClick={onClick}
      disabled={disabled || isWaiting}
      lang={lang}
      aria-controls={ariaControls}
      aria-pressed={ariaPressed}
      className={buttonStyles(variant, size)}
    >
      {waitingLabel === undefined ? (
        children
      ) : (
        <span className="grid items-center">
          <ButtonLabel isShown={!isWaiting}>{children}</ButtonLabel>
          <ButtonLabel isShown={isWaiting}>{waitingLabel}</ButtonLabel>
        </span>
      )}
    </button>
  );
}
