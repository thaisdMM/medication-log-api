import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { AccountSettingsCard } from "../account/AccountSettingsCard.tsx";
import { AccountSettingsLink } from "../account/AccountSettingsLink.tsx";
import { apiRequest } from "../api/client.ts";
import { useLoaded } from "../api/useLoaded.ts";
import { clearToken } from "../auth/tokenStorage.ts";
import { ErrorMessages } from "../forms/ErrorMessages.tsx";
import { Button } from "../layout/Button.tsx";
import { PageWithTopBar } from "../layout/PageWithTopBar.tsx";
import { MedicationsSection } from "../medications/MedicationsSection.tsx";
import { listMedications } from "../medications/medications.ts";
import { PATHS } from "../paths.ts";
import { TelegramCard } from "../telegram/TelegramCard.tsx";

type Account = { name: string };

async function loadAccount() {
  return (await apiRequest("/api/users/me/")) as Account;
}

function Greeting({ name }: { name: string }) {
  const { t } = useTranslation();

  return (
    <p className="grow basis-32 text-2xl text-slate-800 sm:basis-auto">
      {t("hello")} <strong>{name}</strong>
    </p>
  );
}

function LogOutButton() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  function logOut() {
    apiRequest("/api/auth/logout/", { method: "POST" }).catch(() => undefined);
    clearToken();
    navigate(PATHS.login, { replace: true });
  }

  return (
    <div className="shrink-0">
      <Button type="button" variant="secondary" onClick={logOut}>
        {t("logOut")}
      </Button>
    </div>
  );
}

function NameNotLoaded({ tryAgain }: { tryAgain: () => void }) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-start gap-4">
      <ErrorMessages messages={[t("nameNotLoaded")]} />
      <Button type="button" variant="secondary" onClick={tryAgain}>
        {t("tryAgain")}
      </Button>
    </div>
  );
}

export function HomePage() {
  const account = useLoaded(loadAccount);
  const medications = useLoaded(listMedications);
  const isNameWarningShown =
    account.error !== null && medications.data !== null;

  function tryAgain() {
    medications.tryAgain();
    if (account.error !== null) {
      account.tryAgain();
    }
  }

  const topBarContent = (
    <div className="flex w-full flex-wrap items-center justify-end gap-x-6 gap-y-3 sm:w-auto sm:flex-nowrap">
      {account.data !== null && <Greeting name={account.data.name} />}
      <LogOutButton />
    </div>
  );

  return (
    <PageWithTopBar topBarContent={topBarContent} isWide>
      {isNameWarningShown && <NameNotLoaded tryAgain={account.tryAgain} />}
      <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_20rem] md:grid-rows-[auto_1fr] md:gap-x-8 md:gap-y-4">
        <div className="flex flex-col gap-4 md:col-start-2 md:row-start-2">
          <TelegramCard />
          <div className="hidden md:block">
            <AccountSettingsCard />
          </div>
        </div>
        <MedicationsSection
          medications={medications.data}
          error={medications.error}
          isLoading={medications.isLoading}
          tryAgain={tryAgain}
        />
        <div className="md:hidden">
          <AccountSettingsLink />
        </div>
      </div>
    </PageWithTopBar>
  );
}
