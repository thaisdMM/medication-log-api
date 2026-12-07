type TextFieldProps = {
  name: string;
  label: string;
  type: "email" | "password" | "text";
  autoComplete: string;
  errors?: string[];
};

export function TextField({
  name,
  label,
  type,
  autoComplete,
  errors = [],
}: TextFieldProps) {
  const errorsId = `${name}-errors`;
  const hasErrors = errors.length > 0;

  return (
    <div className="flex flex-col gap-2 text-left">
      <label htmlFor={name} className="text-2xl text-slate-800">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        aria-invalid={hasErrors}
        aria-describedby={hasErrors ? errorsId : undefined}
        className="rounded-lg border-2 border-slate-500 bg-white px-4 py-3 text-2xl"
      />
      {hasErrors && (
        <ul id={errorsId} className="text-xl text-red-800">
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
