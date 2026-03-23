import { fn, expect, waitFor } from "storybook/test";

import preview from "../../../.storybook/preview";
import { TimelineTrack } from "./TimelineTrack";

const meta = preview.meta({
  component: TimelineTrack,
  render: (args) => (
    <div className="w-200">
      <TimelineTrack {...args}>
        <div className="p-2">A cool thing</div>
      </TimelineTrack>
    </div>
  ),
});

export const Default = meta.story({
  args: {
    onChange: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.pointer([
      { target: canvas.getByText("A cool thing"), keys: "[MouseLeft>]" },
      { coords: { x: 100, y: 0 } },
      { keys: "[/MouseLeft]" },
    ]);
    await waitFor(() => expect(args.onChange).toHaveBeenCalledTimes(1));
    await expect(args.onChange).toHaveBeenCalledWith(12.5, 20);
  },
});

export const WithSnapToGrid = meta.story({
  args: {
    initialLength: 20,
    initialOffset: 0,
    snapToGrid: 20,
    onChange: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.pointer([
      { target: canvas.getByText("A cool thing"), keys: "[MouseLeft>]" },
      { coords: { x: 100, y: 0 } },
      { keys: "[/MouseLeft]" },
    ]);
    await waitFor(() => expect(args.onChange).toHaveBeenCalledTimes(1));
    await expect(args.onChange).toHaveBeenCalledWith(20, 20);
  },
});

export const Multiple = meta.story({
  args: {
    label: "Timeline Track",
    initialLength: 20,
    initialOffset: 0,
    onChange: fn(),
  },
  render: (args) => (
    <div>
      <TimelineTrack {...args}>
        <div className="p-2">Track 1</div>
      </TimelineTrack>
      <TimelineTrack {...args}>
        <div className="p-2">Track 2</div>
      </TimelineTrack>
      <TimelineTrack {...args}>
        <div className="p-2">Track 3</div>
      </TimelineTrack>
    </div>
  ),
});
