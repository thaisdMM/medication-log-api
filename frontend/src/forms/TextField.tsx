import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../layout/Button.tsx";
import { FieldErrors } from "./FieldErrors.tsx";
import { BOX_STYLES, LABEL_STYLES } from "./fieldStyles.ts";

type TextFieldProps = {
  name: string;
  label: string;
  type: "email" | "password" | "text";
  autoComplete: string;
  inputMode?: "decimal";
  defaultValue?: string;
  errors?: string[];
};

export function TextField({
  name,
  label,
  type,
  autoComplete,
  inputMode,
  defaultValue,
  errors = [],
}: TextFieldProps) {
  const { t } = useTranslation();
  const [isPasswordShown, setIsPasswordShown] = useState(false);
  const errorsId = `${name}-errors`;
  const hasErrors = errors.length > 0;
  const isPassword = type === "password";

  return (
    <div className="flex flex-col gap-2 text-left">
      <label htmlFor={name} className={LABEL_STYLES}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={isPassword && isPasswordShown ? "text" : type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        defaultValue={defaultValue}
        aria-invalid={hasErrors}
        aria-describedby={hasErrors ? errorsId : undefined}
        className={BOX_STYLES}
      />
      {isPassword && (
        <div className="self-start">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setIsPasswordShown(!isPasswordShown)}
            aria-controls={name}
          >
            {t(isPasswordShown ? "hidePassword" : "showPassword")}
          </Button>
        </div>
      )}
      <FieldErrors id={errorsId} errors={errors} />
    </div>
  );
}
