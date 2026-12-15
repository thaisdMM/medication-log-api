import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { PATHS } from "../paths.ts";
import type { LoginState } from "./LoginPage.tsx";
import { readToken } from "./tokenStorage.ts";

export function RequireToken({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  if (readToken() === null) {
    const state: LoginState = { returnTo: pathname };
    return <Navigate to={PATHS.login} state={state} replace />;
  }
  return children;
}
