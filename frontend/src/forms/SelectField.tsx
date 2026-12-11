import { FieldErrors } from "./FieldErrors.tsx";
import { BOX_STYLES, LABEL_STYLES } from "./fieldStyles.ts";

type SelectFieldProps = {
  name: string;
  label: string;
  options: { value: string; label: string }[];
  defaultValue?: string;
  errors?: string[];
};

export function SelectField({
  name,
  label,
  options,
  defaultValue,
  errors = [],
}: SelectFieldProps) {
  const errorsId = `${name}-errors`;
  const hasErrors = errors.length > 0;

  return (
    <div className="flex flex-col gap-2 text-left">
      <label htmlFor={name} className={LABEL_STYLES}>
        {label}
      </label>
      <select
        id={name}
        name={name}
        defaultValue={defaultValue}
        aria-invalid={hasErrors}
        aria-describedby={hasErrors ? errorsId : undefined}
        className={BOX_STYLES}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <FieldErrors id={errorsId} errors={errors} />
    </div>
  );
}
