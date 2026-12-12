import { useTranslation } from "react-i18next";
import { Page } from "../layout/Page.tsx";
import { SectionTitle } from "../layout/SectionTitle.tsx";
import { MedicationForm } from "./MedicationForm.tsx";
import { createMedication } from "./medications.ts";

export function NewMedicationPage() {
  const { t } = useTranslation();

  return (
    <Page>
      <SectionTitle>{t("addMedication")}</SectionTitle>
      <MedicationForm save={createMedication} />
    </Page>
  );
}
