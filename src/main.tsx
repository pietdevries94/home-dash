import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./global.css";

let foo = { bar: "baz" as const };

createRoot(document.querySelector("#root")!).render(
  <StrictMode>
    <h1 className="text-3xl font-bold underline">Hello world!</h1>
  </StrictMode>,
);
