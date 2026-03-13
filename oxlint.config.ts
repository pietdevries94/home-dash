import { defineConfig } from "oxlint";

export default defineConfig({
  options: {
    denyWarnings: true,
    typeAware: true,
    typeCheck: true,
    reportUnusedDisableDirectives: "warn",
  },
  plugins: ["eslint", "import", "oxc", "promise", "react", "typescript", "unicorn", "vitest"],
  categories: {
    correctness: "warn",
    suspicious: "warn",
    pedantic: "warn",
    perf: "warn",
    style: "off",
  },
  rules: {
    // Not needed with React 17+
    "react/react-in-jsx-scope": "off",
    "max-lines-per-function": "off",
  },
});
