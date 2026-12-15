import { useLocation, useNavigate } from "react-router";
import { ApiError } from "../api/client.ts";
import { useIsStillShown } from "../forms/useIsStillShown.ts";
import { PATHS } from "../paths.ts";
import type { LoginState } from "./LoginPage.tsx";

export function useOpenLoginIfTokenRefused() {
  const navigate = useNavigate();
  const isStillShown = useIsStillShown();
  const { pathname } = useLocation();

  return function openLoginIfTokenRefused(error: unknown) {
    const isRefused = error instanceof ApiError && error.isTokenRefused;
    if (isRefused && isStillShown.current) {
      const state: LoginState = { returnTo: pathname };
      navigate(PATHS.login, { replace: true, state });
    }
    return isRefused;
  };
}
