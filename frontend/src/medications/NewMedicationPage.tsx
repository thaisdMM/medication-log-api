import { useTranslation } from "react-i18next";
import { InnerPage } from "../layout/InnerPage.tsx";
import { MedicationForm } from "./MedicationForm.tsx";
import { createMedication } from "./medications.ts";

export function NewMedicationPage() {
  const { t } = useTranslation();

  return (
    <InnerPage title={t("addMedication")}>
      <MedicationForm save={createMedication} />
    </InnerPage>
  );
}
