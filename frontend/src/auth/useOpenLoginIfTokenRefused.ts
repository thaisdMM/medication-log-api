import { useNavigate } from "react-router";
import { ApiError } from "../api/client.ts";
import { useIsStillShown } from "../forms/useIsStillShown.ts";
import { PATHS } from "../paths.ts";

export function useOpenLoginIfTokenRefused() {
  const navigate = useNavigate();
  const isStillShown = useIsStillShown();

  return function openLoginIfTokenRefused(error: unknown) {
    const isRefused = error instanceof ApiError && error.isTokenRefused;
    if (isRefused && isStillShown.current) {
      navigate(PATHS.login, { replace: true });
    }
    return isRefused;
  };
}
