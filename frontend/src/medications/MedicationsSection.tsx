import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigationType } from "react-router";
import { LoadError } from "../api/LoadError.tsx";
import { ButtonLink } from "../layout/ButtonLink.tsx";
import { moveLostFocusTo } from "../layout/focus.ts";
import { LoadingMessage } from "../layout/LoadingMessage.tsx";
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
  const titleToFocus = useRef<HTMLHeadingElement>(null);
  const isNewHistoryEntry = useNavigationType() === "PUSH";

  useEffect(() => {
    if (isNewHistoryEntry) {
      moveLostFocusTo(titleToFocus.current);
    }
  }, [isNewHistoryEntry]);

  return (
    <section className="grid min-w-0 grid-cols-1 gap-4 md:row-span-2 md:grid-rows-subgrid">
      <SectionTitle ref={titleToFocus}>{t("yourMedications")}</SectionTitle>
      <div className="flex flex-col gap-4">
        <ButtonLink to={PATHS.newMedication}>{t("addMedication")}</ButtonLink>
        {isLoading && <LoadingMessage text={t("loadingMedications")} />}
        {error !== null && <LoadError error={error} tryAgain={tryAgain} />}
        {medications !== null && (
          <MedicationList
            medications={medications}
            onDeleted={() => moveLostFocusTo(titleToFocus.current)}
          />
        )}
      </div>
    </section>
  );
}
