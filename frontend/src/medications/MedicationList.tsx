import type { TFunction } from "i18next";
import { useState } from "react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";
import { generatePath } from "react-router";
import { Confirmation } from "../forms/Confirmation.tsx";
import { useConfirmation } from "../forms/useConfirmation.ts";
import { Button } from "../layout/Button.tsx";
import { ButtonLink } from "../layout/ButtonLink.tsx";
import { ButtonPair } from "../layout/ButtonPair.tsx";
import { PATHS } from "../paths.ts";
import { deleteMedication, type Medication } from "./medications.ts";

function detailsOf(medication: Medication, t: TFunction) {
  const details: string[] = [];
  const { concentration_value: value, concentration_unit: unit } = medication;
  if (value !== null) {
    details.push(unit === "" ? value : `${value} ${t(`units.${unit}`)}`);
  }
  if (medication.form !== "") {
    details.push(t(`forms.${medication.form}`));
  }
  details.push(t(`states.${medication.state}`));
  return details.join(" · ");
}

type MedicationItemProps = { medication: Medication; onDeleted: () => void };

function MedicationItem({ medication, onDeleted }: MedicationItemProps) {
  const { t } = useTranslation();
  const {
    isConfirming,
    openConfirmation,
    cancelConfirmation,
    buttonThatOpensConfirmation,
  } = useConfirmation();
  const id = String(medication.id);

  return (
    <li className="flex flex-col gap-4 p-4 text-xl text-slate-800 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1">
        <strong className="text-2xl">{medication.name}</strong>
        <span>{detailsOf(medication, t)}</span>
      </div>
      <div className="w-full max-w-72 sm:shrink-0">
        {isConfirming ? (
          <Confirmation
            question={t("deleteQuestion", { name: medication.name })}
            confirmLabel={t("confirmDelete")}
            confirmingLabel={t("deleting")}
            confirm={() => deleteMedication(id)}
            onConfirmed={onDeleted}
            onCancel={cancelConfirmation}
          />
        ) : (
          <ButtonPair>
            <ButtonLink
              to={generatePath(PATHS.editMedication, { id })}
              variant="secondary"
            >
              {t("edit")}
            </ButtonLink>
            <Button
              ref={buttonThatOpensConfirmation}
              type="button"
              variant="secondary"
              onClick={openConfirmation}
            >
              {t("delete")}
            </Button>
          </ButtonPair>
        )}
      </div>
    </li>
  );
}

type MedicationListProps = {
  medications: Medication[];
  onDeleted: () => void;
};

export function MedicationList({
  medications,
  onDeleted,
}: MedicationListProps) {
  const { t } = useTranslation();
  const [listed, setListed] = useState(medications);

  function takeOff(id: number) {
    flushSync(() =>
      setListed((current) => current.filter((each) => each.id !== id)),
    );
    onDeleted();
  }

  if (listed.length === 0) {
    return <p className="text-2xl text-slate-800">{t("noMedicationsYet")}</p>;
  }
  return (
    <ul className="divide-y-2 divide-slate-300 rounded-lg border-2 border-slate-300 bg-white">
      {listed.map((medication) => (
        <MedicationItem
          key={medication.id}
          medication={medication}
          onDeleted={() => takeOff(medication.id)}
        />
      ))}
    </ul>
  );
}
