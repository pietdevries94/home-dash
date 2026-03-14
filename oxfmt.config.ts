import { defineConfig } from "oxfmt";

export default defineConfig({
  sortImports: {},
  sortTailwindcss: {
    stylesheet: "src/global.css",
    functions: ["cn"],
  },
});
