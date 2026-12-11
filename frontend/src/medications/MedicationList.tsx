import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import { ButtonLink } from "../layout/ButtonLink.tsx";
import { PATHS } from "../paths.ts";
import type { Medication } from "./medications.ts";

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

function MedicationItem({ medication }: { medication: Medication }) {
  const { t } = useTranslation();
  const details = detailsOf(medication, t);

  return (
    <li className="flex flex-col gap-1 rounded-lg border-2 border-slate-300 bg-white p-4 text-2xl text-slate-800">
      <strong>{medication.name}</strong>
      {details !== "" && <span>{details}</span>}
      <span className="text-xl">{t(`states.${medication.state}`)}</span>
    </li>
  );
}

export function MedicationList({ medications }: { medications: Medication[] }) {
  const { t } = useTranslation();

  return (
    <section className="flex w-full flex-col gap-4 text-left">
      <h2 className="text-3xl font-bold text-slate-800">
        {t("yourMedications")}
      </h2>
      {medications.length === 0 ? (
        <p className="text-2xl text-slate-800">{t("noMedicationsYet")}</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {medications.map((medication) => (
            <MedicationItem key={medication.id} medication={medication} />
          ))}
        </ul>
      )}
      <ButtonLink to={PATHS.newMedication}>{t("addMedication")}</ButtonLink>
    </section>
  );
}
