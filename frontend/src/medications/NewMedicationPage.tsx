import { useTranslation } from "react-i18next";
import { PageWithTopBar } from "../layout/PageWithTopBar.tsx";
import { MedicationForm } from "./MedicationForm.tsx";
import { createMedication } from "./medications.ts";

export function NewMedicationPage() {
  const { t } = useTranslation();

  return (
    <PageWithTopBar title={t("addMedication")}>
      <MedicationForm save={createMedication} />
    </PageWithTopBar>
  );
}
