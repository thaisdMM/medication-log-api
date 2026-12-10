import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { PATHS } from "../paths.ts";
import { readToken } from "./tokenStorage.ts";

export function RequireToken({ children }: { children: ReactNode }) {
  if (readToken() === null) {
    return <Navigate to={PATHS.login} replace />;
  }
  return children;
}
