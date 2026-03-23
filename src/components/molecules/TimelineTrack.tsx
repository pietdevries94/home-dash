import { useDebouncer } from "@tanstack/react-pacer";
import { useLayoutEffect, useRef, useState } from "react";

const DEBOUNCE_WAIT = 100;
const MIN_LENGTH = 5;

export interface TimelineTrackProps {
  initialOffset?: number;
  initialLength?: number;
  snapToGrid?: number;
  onChange?: (offset: number, length: number) => void;
  children?: React.ReactNode;
}

function snapAndClamp(value: number, min: number, max: number, snapToGrid?: number) {
  const v = snapToGrid === undefined ? value : Math.round(value / snapToGrid) * snapToGrid;
  return Math.min(max, Math.max(min, v));
}

export function TimelineTrack({
  initialOffset = 0,
  initialLength = 20,
  snapToGrid,
  onChange,
  children,
}: TimelineTrackProps) {
  const snappedMinLength =
    snapToGrid === undefined ? MIN_LENGTH : Math.ceil(MIN_LENGTH / snapToGrid) * snapToGrid;

  const trackWidth = useRef(100);
  const chipLengthPercentage = useRef(initialLength);
  const chipOffsetPercentage = useRef(initialOffset);

  const callOnChange = useDebouncer(
    () => onChange?.(chipOffsetPercentage.current, chipLengthPercentage.current),
    { wait: DEBOUNCE_WAIT },
  );

  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  const [initialChipVariables, _] = useState({
    "--chip-offset": `${initialOffset}%`,
    "--chip-length": `${initialLength}%`,
  } as React.CSSProperties);

  const trackRef = useRef<HTMLDivElement>(null);
  const chipRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (trackRef.current) {
      trackWidth.current = trackRef.current.offsetWidth;
    }
  }, [trackRef]);

  const handleMove: React.PointerEventHandler<HTMLDivElement> = (e) => {
    e.preventDefault();
    e.stopPropagation();

    document.body.style.setProperty("cursor", "grabbing");
    chipRef.current?.style.setProperty("cursor", "grabbing");

    const startX = e.clientX;
    const startOffset = chipOffsetPercentage.current;

    const maxValue = 100 - chipLengthPercentage.current;

    const onMove = (moveEvent: PointerEvent) => {
      const delta = moveEvent.clientX - startX;
      const percentageMoved = (delta / trackWidth.current) * 100;
      const offset = snapAndClamp(startOffset + percentageMoved, 0, maxValue, snapToGrid);

      chipRef.current?.style.setProperty("--chip-offset", `${offset}%`);
      chipOffsetPercentage.current = offset;
      callOnChange.maybeExecute();
    };

    const onUp = () => {
      document.body.style.setProperty("cursor", null);
      chipRef.current?.style.setProperty("cursor", null);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const handleResize =
    (side: "left" | "right"): React.PointerEventHandler<HTMLDivElement> =>
    (e) => {
      e.preventDefault();
      e.stopPropagation();

      document.body.style.setProperty("cursor", "ew-resize");

      const startX = e.clientX;
      const startLength = chipLengthPercentage.current;
      const startOffset = chipOffsetPercentage.current;

      const onMove = (moveEvent: PointerEvent) => {
        const delta = (moveEvent.clientX - startX) * (side === "left" ? -1 : 1);
        const percentageMoved = (delta / trackWidth.current) * 100;
        const targetLength = startLength + percentageMoved;
        const maxValue = side === "left" ? startOffset + startLength : 100 - startOffset;
        const length = snapAndClamp(targetLength, snappedMinLength, maxValue, snapToGrid);

        chipRef.current?.style.setProperty("--chip-length", `${length}%`);
        chipLengthPercentage.current = length;

        if (side === "left") {
          const offset = startOffset + startLength - length;
          chipRef.current?.style.setProperty("--chip-offset", `${offset}%`);
          chipOffsetPercentage.current = offset;
        }

        callOnChange.maybeExecute();
      };

      const onUp = () => {
        document.body.style.setProperty("cursor", null);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    };

  return (
    <div
      ref={trackRef}
      className="min-h-max rounded-default border-(length:--border-width-default) border-background bg-background-secondary p-1 font-body"
    >
      <div
        ref={chipRef}
        style={initialChipVariables}
        onPointerDown={handleMove}
        className="relative ml-(--chip-offset) w-(--chip-length) overflow-auto rounded-default border-(length:--border-width-default) border-primary bg-secondary text-foreground-dark select-none hover:cursor-grab"
      >
        {children}
        <div
          className="absolute top-0 left-0 h-full w-3 hover:cursor-ew-resize"
          onPointerDown={handleResize("left")}
        />
        <div
          className="absolute top-0 right-0 h-full w-3 hover:cursor-ew-resize"
          onPointerDown={handleResize("right")}
        />
      </div>
    </div>
  );
}
