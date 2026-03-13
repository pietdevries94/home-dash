import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import Index from "./routes";

createRoot(document.querySelector("#root")!).render(
  <StrictMode>
    <Index />
  </StrictMode>,
);
