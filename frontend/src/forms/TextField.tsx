import { type ChangeEventHandler, type Ref, useState } from "react";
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
  placeholder?: string;
  rules?: string[];
  onChange?: ChangeEventHandler<HTMLInputElement>;
  errors?: string[];
  ref?: Ref<HTMLInputElement>;
};

export function TextField({
  name,
  label,
  type,
  autoComplete,
  inputMode,
  defaultValue,
  placeholder,
  rules = [],
  onChange,
  errors = [],
  ref,
}: TextFieldProps) {
  const { t } = useTranslation();
  const [isPasswordShown, setIsPasswordShown] = useState(false);
  const errorsId = `${name}-errors`;
  const rulesId = `${name}-rules`;
  const hasErrors = errors.length > 0;
  const hasRules = rules.length > 0;
  const descriptionIds = [hasErrors && errorsId, hasRules && rulesId]
    .filter(Boolean)
    .join(" ");
  const isPassword = type === "password";

  return (
    <div className="flex flex-col gap-2 text-left">
      <label htmlFor={name} className={LABEL_STYLES}>
        {label}
      </label>
      {hasRules && (
        <ul id={rulesId} className="list-disc pl-6 text-xl text-slate-800">
          {rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      )}
      <input
        ref={ref}
        id={name}
        name={name}
        type={isPassword && isPasswordShown ? "text" : type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        defaultValue={defaultValue}
        placeholder={placeholder}
        onChange={onChange}
        aria-invalid={hasErrors}
        aria-describedby={descriptionIds || undefined}
        className={`${BOX_STYLES} placeholder:text-slate-500`}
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
