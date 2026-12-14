import { Navigate, Route, Routes } from "react-router";
import { AccountPage } from "./account/AccountPage.tsx";
import { LoginPage } from "./auth/LoginPage.tsx";
import { RequireToken } from "./auth/RequireToken.tsx";
import { SignUpPage } from "./auth/SignUpPage.tsx";
import { HomePage } from "./home/HomePage.tsx";
import { EditMedicationPage } from "./medications/EditMedicationPage.tsx";
import { NewMedicationPage } from "./medications/NewMedicationPage.tsx";
import { PATHS } from "./paths.ts";

function App() {
  return (
    <Routes>
      <Route path={PATHS.login} element={<LoginPage />} />
      <Route path={PATHS.signUp} element={<SignUpPage />} />
      <Route
        path={PATHS.home}
        element={
          <RequireToken>
            <HomePage />
          </RequireToken>
        }
      />
      <Route
        path={PATHS.account}
        element={
          <RequireToken>
            <AccountPage />
          </RequireToken>
        }
      />
      <Route
        path={PATHS.newMedication}
        element={
          <RequireToken>
            <NewMedicationPage />
          </RequireToken>
        }
      />
      <Route
        path={PATHS.editMedication}
        element={
          <RequireToken>
            <EditMedicationPage />
          </RequireToken>
        }
      />
      <Route path="*" element={<Navigate to={PATHS.home} replace />} />
    </Routes>
  );
}

export default App;
