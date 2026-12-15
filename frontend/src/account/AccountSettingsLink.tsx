import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { PATHS } from "../paths.ts";

export function AccountSettingsLink() {
  const { t } = useTranslation();

  return (
    <Link
      to={PATHS.accountSettings}
      className="inline-block py-2 text-xl text-blue-800 underline"
    >
      {t("accountSettings")}
    </Link>
  );
}
