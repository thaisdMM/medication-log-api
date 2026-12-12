import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import { LoadError } from "../api/LoadError.tsx";
import { useLoaded } from "../api/useLoaded.ts";
import { ButtonLink } from "../layout/ButtonLink.tsx";
import { Page } from "../layout/Page.tsx";
import { SectionTitle } from "../layout/SectionTitle.tsx";
import { PATHS } from "../paths.ts";
import { MedicationForm } from "./MedicationForm.tsx";
import { getMedication, updateMedication } from "./medications.ts";

function EditMedication({ id }: { id: string }) {
  const { t } = useTranslation();
  const load = useCallback(() => getMedication(id), [id]);
  const { data: medication, error, tryAgain } = useLoaded(load);

  if (error !== null) {
    return (
      <>
        <LoadError error={error} tryAgain={tryAgain} />
        <ButtonLink to={PATHS.home} variant="secondary">
          {t("backToList")}
        </ButtonLink>
      </>
    );
  }
  if (medication === null) {
    return null;
  }
  return (
    <MedicationForm
      medication={medication}
      save={(changed) => updateMedication(id, changed)}
    />
  );
}

export function EditMedicationPage() {
  const { t } = useTranslation();
  const { id = "" } = useParams();

  return (
    <Page>
      <SectionTitle>{t("editMedication")}</SectionTitle>
      <EditMedication key={id} id={id} />
    </Page>
  );
}
