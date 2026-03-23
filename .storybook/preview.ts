import addonA11y from "@storybook/addon-a11y";
import { definePreview } from "@storybook/react-vite";

// oxlint-disable-next-line import/no-unassigned-import
import "../src/global.css";

export default definePreview({
  addons: [addonA11y()],
  parameters: {
    a11y: {
      options: { xpath: true },
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: "todo",
    },
    backgrounds: {
      options: {
        dark: { name: "Dark", value: "#001d20" },
        light: { name: "Light", value: "#ffffff" },
      },
    },
  },
  initialGlobals: {
    background: { value: "dark" },
  },
});
