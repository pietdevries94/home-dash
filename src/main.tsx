import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { DbCollectionProvider } from "./dbCollections/DbCollectionProvider";
import { HassProvider } from "./hass/HassProvider";
import Index from "./routes";

createRoot(document.querySelector("#root")!).render(
  <HassProvider>
    <DbCollectionProvider>
      <StrictMode>
        <Index />
      </StrictMode>
    </DbCollectionProvider>
  </HassProvider>,
);
