import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { PATHS } from "../paths.ts";
import { ApiError } from "./client.ts";

export function useLoaded<Data>(load: () => Promise<Data>) {
  const navigate = useNavigate();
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
          navigate(PATHS.login, { replace: true });
        } else {
          setError(reason);
          setIsLoading(false);
        }
      });
    return () => {
      isStillShown = false;
    };
  }, [isLoading, load, navigate]);

  function tryAgain() {
    setError(null);
    setIsLoading(true);
  }

  return { data, error, isLoading, tryAgain };
}
