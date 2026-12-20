import { useNavigate } from "react-router";
import { PATHS } from "../paths.ts";
import type { LoginNotice, LoginState } from "./LoginPage.tsx";
import { clearToken, readToken } from "./tokenStorage.ts";

export function useForgetTokenAndOpenLoginAfter() {
  const navigate = useNavigate();

  return async function forgetTokenAndOpenLoginAfter(
    request: () => Promise<void>,
    notice: LoginNotice,
  ) {
    const token = readToken();
    await request();
    if (readToken() === token) {
      clearToken();
      const state: LoginState = { notice };
      navigate(PATHS.login, { replace: true, state });
    }
  };
}
