import type { TFunction } from "i18next";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { generatePath } from "react-router";
import { Confirmation } from "../forms/Confirmation.tsx";
import { Button } from "../layout/Button.tsx";
import { ButtonLink } from "../layout/ButtonLink.tsx";
import { ButtonPair } from "../layout/ButtonPair.tsx";
import { SectionTitle } from "../layout/SectionTitle.tsx";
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
  return details.join(" · ");
}

type MedicationItemProps = { medication: Medication; onDeleted: () => void };

function MedicationItem({ medication, onDeleted }: MedicationItemProps) {
  const { t } = useTranslation();
  const [isConfirming, setIsConfirming] = useState(false);
  const details = detailsOf(medication, t);
  const id = String(medication.id);

  return (
    <li className="flex flex-col gap-1 rounded-lg border-2 border-slate-300 bg-white p-4 text-2xl text-slate-800">
      <strong>{medication.name}</strong>
      {details !== "" && <span>{details}</span>}
      <span className="text-xl">{t(`states.${medication.state}`)}</span>
      {isConfirming ? (
        <Confirmation
          question={t("deleteQuestion", { name: medication.name })}
          confirmLabel={t("confirmDelete")}
          confirm={() => deleteMedication(id)}
          onConfirmed={onDeleted}
          onCancel={() => setIsConfirming(false)}
        />
      ) : (
        <div className="mt-2">
          <ButtonPair>
            <ButtonLink
              to={generatePath(PATHS.editMedication, { id })}
              variant="secondary"
            >
              {t("edit")}
            </ButtonLink>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsConfirming(true)}
            >
              {t("delete")}
            </Button>
          </ButtonPair>
        </div>
      )}
    </li>
  );
}

export function MedicationList({ medications }: { medications: Medication[] }) {
  const { t } = useTranslation();
  const [listed, setListed] = useState(medications);

  function takeOff(id: number) {
    setListed((current) => current.filter((each) => each.id !== id));
  }

  return (
    <section className="flex w-full flex-col gap-4 text-left">
      <SectionTitle>{t("yourMedications")}</SectionTitle>
      {listed.length === 0 ? (
        <p className="text-2xl text-slate-800">{t("noMedicationsYet")}</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {listed.map((medication) => (
            <MedicationItem
              key={medication.id}
              medication={medication}
              onDeleted={() => takeOff(medication.id)}
            />
          ))}
        </ul>
      )}
      <ButtonLink to={PATHS.newMedication}>{t("addMedication")}</ButtonLink>
    </section>
  );
}
