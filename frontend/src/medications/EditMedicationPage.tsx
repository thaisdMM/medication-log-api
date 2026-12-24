import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import { LoadError } from "../api/LoadError.tsx";
import { useLoaded } from "../api/useLoaded.ts";
import { ButtonLink } from "../layout/ButtonLink.tsx";
import { LoadingMessage } from "../layout/LoadingMessage.tsx";
import { PageWithTopBar } from "../layout/PageWithTopBar.tsx";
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
          {t("backToMedications")}
        </ButtonLink>
      </>
    );
  }
  if (medication === null) {
    return <LoadingMessage text={t("loading")} />;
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
    <PageWithTopBar title={t("editMedication")}>
      <EditMedication key={id} id={id} />
    </PageWithTopBar>
  );
}
