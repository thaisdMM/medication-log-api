import { useTranslation } from "react-i18next";
import { Page } from "../layout/Page.tsx";
import { MedicationForm } from "./MedicationForm.tsx";
import { createMedication } from "./medications.ts";

export function NewMedicationPage() {
  const { t } = useTranslation();

  return (
    <Page>
      <h2 className="text-3xl font-bold text-slate-800">
        {t("addMedication")}
      </h2>
      <MedicationForm save={createMedication} />
    </Page>
  );
}
