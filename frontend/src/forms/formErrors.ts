import { ApiError } from "../api/client.ts";

type FieldErrors = Partial<Record<string, string[]>>;

export type FormErrors = { fields: FieldErrors; form: string[] };

export const NO_ERRORS: FormErrors = { fields: {}, form: [] };

function formError(message: string): FormErrors {
  return { fields: {}, form: [message] };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isMessageList(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((item) => typeof item === "string")
  );
}

function withoutRepeats(messages: string[]) {
  return [...new Set(messages)];
}

function errorsInBody(error: ApiError, shownFields: readonly string[]) {
  if (!isRecord(error.body)) {
    return null;
  }
  if (typeof error.body.detail === "string") {
    return formError(error.body.detail);
  }
  if (error.status !== 400) {
    return null;
  }
  const errors: FormErrors = { fields: {}, form: [] };
  for (const [name, messages] of Object.entries(error.body)) {
    if (!isMessageList(messages)) {
      continue;
    }
    if (shownFields.includes(name)) {
      errors.fields[name] = withoutRepeats(messages);
    } else {
      errors.form = withoutRepeats([...errors.form, ...messages]);
    }
  }
  const isEmpty =
    errors.form.length === 0 && Object.keys(errors.fields).length === 0;
  return isEmpty ? null : errors;
}

export function formErrorsFrom(
  error: unknown,
  shownFields: readonly string[],
  unexpectedMessage: string,
) {
  if (error === null) {
    return NO_ERRORS;
  }
  const errors =
    error instanceof ApiError ? errorsInBody(error, shownFields) : null;
  return errors ?? formError(unexpectedMessage);
}
