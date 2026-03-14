import { fn } from "storybook/test";

import preview from "../../../.storybook/preview";
import { TimelineTrack } from "./TimelineTrack";

const meta = preview.meta({
  component: TimelineTrack,
});

export const Default = meta.story({
  args: {
    label: "Timeline Track",
    onChange: fn(),
  },
});

export const WithSnapToGrid = meta.story({
  args: {
    label: "Timeline Track",
    initialLength: 20,
    initialOffset: 0,
    snapToGrid: 20,
    onChange: fn(),
  },
});

export const WithSmallSnapToGrid = meta.story({
  args: {
    label: "Timeline Track",
    initialLength: 20,
    initialOffset: 0,
    snapToGrid: 3,
    onChange: fn(),
  },
});

export const Multiple = meta.story({
  args: {
    label: "Timeline Track",
    initialLength: 10,
    initialOffset: 0,
    onChange: fn(),
  },
  render: (args) => (
    <div>
      <TimelineTrack {...args} />
      <TimelineTrack {...args} />
      <TimelineTrack {...args} />
    </div>
  ),
});
