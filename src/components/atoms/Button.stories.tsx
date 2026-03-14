import preview from "../../../.storybook/preview";
import { Button } from "./Button";

const meta = preview.meta({
  component: Button,
});

export const Default = meta.story({
  args: {
    label: "Button",
  },
});
