import { useTranslation } from "react-i18next";
import { LoadError } from "../api/LoadError.tsx";
import { ButtonLink } from "../layout/ButtonLink.tsx";
import { SectionTitle } from "../layout/SectionTitle.tsx";
import { PATHS } from "../paths.ts";
import { MedicationList } from "./MedicationList.tsx";
import type { Medication } from "./medications.ts";

type MedicationsSectionProps = {
  medications: Medication[] | null;
  error: unknown;
  isLoading: boolean;
  tryAgain: () => void;
};

export function MedicationsSection({
  medications,
  error,
  isLoading,
  tryAgain,
}: MedicationsSectionProps) {
  const { t } = useTranslation();

  return (
    <section className="flex w-full flex-col gap-4">
      <SectionTitle>{t("yourMedications")}</SectionTitle>
      <ButtonLink to={PATHS.newMedication}>{t("addMedication")}</ButtonLink>
      {isLoading && (
        <p role="status" className="text-2xl text-slate-800">
          {t("loadingMedications")}
        </p>
      )}
      {error !== null && <LoadError error={error} tryAgain={tryAgain} />}
      {medications !== null && <MedicationList medications={medications} />}
    </section>
  );
}
