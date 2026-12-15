import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import type { LoginState } from "../auth/LoginPage.tsx";
import { PATHS } from "../paths.ts";
import { ApiError } from "./client.ts";

export function useLoaded<Data>(load: () => Promise<Data>) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      return;
    }
    let isStillShown = true;
    load()
      .then((loaded) => {
        if (isStillShown) {
          setData(loaded);
          setIsLoading(false);
        }
      })
      .catch((reason: unknown) => {
        if (!isStillShown) {
          return;
        }
        if (reason instanceof ApiError && reason.isTokenRefused) {
          const state: LoginState = { returnTo: pathname };
          navigate(PATHS.login, { replace: true, state });
        } else {
          setError(reason);
          setIsLoading(false);
        }
      });
    return () => {
      isStillShown = false;
    };
  }, [isLoading, load, navigate, pathname]);

  function tryAgain() {
    setError(null);
    setIsLoading(true);
  }

  return { data, error, isLoading, tryAgain };
}
