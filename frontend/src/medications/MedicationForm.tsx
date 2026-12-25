import { type FormEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { useOpenLoginIfTokenRefused } from "../auth/useOpenLoginIfTokenRefused.ts";
import { ErrorMessages } from "../forms/ErrorMessages.tsx";
import {
  type FormErrors,
  formErrorsFrom,
  NO_ERRORS,
} from "../forms/formErrors.ts";
import { SelectField } from "../forms/SelectField.tsx";
import { TextField } from "../forms/TextField.tsx";
import { useIsStillShown } from "../forms/useIsStillShown.ts";
import { Button } from "../layout/Button.tsx";
import { ButtonPair } from "../layout/ButtonPair.tsx";
import { PATHS } from "../paths.ts";
import {
  CONCENTRATION_UNITS,
  FORMS,
  type MedicationFields,
  STATES,
} from "./medications.ts";

const SHOWN_FIELDS = [
  "name",
  "concentration_value",
  "concentration_unit",
  "form",
  "state",
];

function fieldsFrom(form: FormData) {
  const concentration = String(form.get("concentration_value")).trim();
  return {
    name: String(form.get("name")),
    concentration_value: concentration === "" ? null : concentration,
    concentration_unit: String(form.get("concentration_unit")),
    form: String(form.get("form")),
    state: String(form.get("state")),
  } as MedicationFields;
}

function optionsOf<Value extends string>(
  values: readonly Value[],
  labelOf: (value: Value) => string,
) {
  return values.map((value) => ({ value, label: labelOf(value) }));
}

function isBlank(text = "") {
  return text.trim() === "";
}

type MedicationFormProps = {
  medication?: MedicationFields;
  save: (medication: MedicationFields) => Promise<void>;
};

export function MedicationForm({ medication, save }: MedicationFormProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [errors, setErrors] = useState<FormErrors>(NO_ERRORS);
  const [sending, setSending] = useState(false);
  const [isNameBlank, setIsNameBlank] = useState(isBlank(medication?.name));
  const isStillShown = useIsStillShown();
  const openLoginIfTokenRefused = useOpenLoginIfTokenRefused();
  const noChoice = { value: "", label: t("noChoice") };

  function openList() {
    navigate(PATHS.home);
  }

  async function sendMedication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const filledIn = fieldsFrom(new FormData(event.currentTarget));
    setErrors(NO_ERRORS);
    setSending(true);
    try {
      await save(filledIn);
    } catch (error) {
      if (openLoginIfTokenRefused(error)) {
        return;
      }
      setErrors(formErrorsFrom(error, SHOWN_FIELDS, t("unexpectedError")));
      setSending(false);
      return;
    }
    if (isStillShown.current) {
      openList();
    }
  }

  return (
    <form
      onSubmit={sendMedication}
      noValidate
      className="flex w-full flex-col gap-6"
    >
      <ErrorMessages messages={errors.form} />
      <TextField
        name="name"
        label={t("nameRequired")}
        type="text"
        autoComplete="off"
        defaultValue={medication?.name}
        onChange={(event) => setIsNameBlank(isBlank(event.target.value))}
        errors={errors.fields.name}
      />
      <TextField
        name="concentration_value"
        label={t("concentration")}
        type="text"
        autoComplete="off"
        inputMode="decimal"
        defaultValue={medication?.concentration_value ?? undefined}
        errors={errors.fields.concentration_value}
      />
      <SelectField
        name="concentration_unit"
        label={t("unit")}
        options={[
          noChoice,
          ...optionsOf(CONCENTRATION_UNITS, (unit) => t(`units.${unit}`)),
        ]}
        defaultValue={medication?.concentration_unit}
        errors={errors.fields.concentration_unit}
      />
      <SelectField
        name="form"
        label={t("form")}
        options={[noChoice, ...optionsOf(FORMS, (form) => t(`forms.${form}`))]}
        defaultValue={medication?.form}
        errors={errors.fields.form}
      />
      <SelectField
        name="state"
        label={t("state")}
        options={optionsOf(STATES, (state) => t(`states.${state}`))}
        defaultValue={medication?.state ?? "in_use"}
        errors={errors.fields.state}
      />
      <ButtonPair>
        <Button
          type="submit"
          size="small"
          waitingLabel={t("saving")}
          isWaiting={sending}
          disabled={isNameBlank}
        >
          {t("save")}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={openList}
          disabled={sending}
        >
          {t("cancel")}
        </Button>
      </ButtonPair>
    </form>
  );
}
