import addonA11y from "@storybook/addon-a11y";
import { definePreview } from "@storybook/react-vite";

// oxlint-disable-next-line import/no-unassigned-import
import "../src/global.css";

export default definePreview({
  // 👇 Add your addons here
  addons: [addonA11y()],
  parameters: {
    // type-safe!
    a11y: {
      options: { xpath: true },
    },
  },
});
