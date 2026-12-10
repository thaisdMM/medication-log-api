import { formErrorsFrom } from "../forms/formErrors.ts";

export function errorMessagesFrom(error: unknown, unexpectedMessage: string) {
  return formErrorsFrom(error, [], unexpectedMessage).form;
}
