import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "./index.css";
import "./i18n/index.ts";
import App from "./App.tsx";
import { ServerWakeUp } from "./server/ServerWakeUp.tsx";

const root = document.getElementById("root");
if (root === null) {
  throw new Error("The page has no element with the id root.");
}

createRoot(root).render(
  <StrictMode>
    <ServerWakeUp>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ServerWakeUp>
  </StrictMode>,
);
