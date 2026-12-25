"use client";

import { useState } from "react";
import { Popover } from "../controls";
import { Icon } from "../icons";

interface WidthProps {
  value: number;
  min: number;
  max: number;
  /** Quick picks under the slider. */
  presets: number[];
  color: string;
  /** The highlighter is see-through: preview it the same way. */
  translucent?: boolean;
  /**
   * An eraser: the value is its size, so the preview shows the eraser over a line —
   * cutting a gap (`cutsPart`) or taking the whole line.
   */
  eraser?: { cutsPart: boolean };
  /** Called once per change (on release), so a selection gets one undo step, not dozens. */
  onCommit: (w: number) => void;
}

/** Preview stroke width: real px up to what fits the 44px-high preview. */
const previewW = (w: number) => Math.min(36, Math.max(1, w));
/**
 * Dot standing for a width: 4px for the thinnest preset, 22px for the widest, so every
 * preset looks clearly different (real px would make 2 and 4 look the same).
 */
const dotD = (w: number, presets: number[]) => {
  const lo = presets[0],
    hi = presets[presets.length - 1];
  const t = Math.min(1, Math.max(0, (w - lo) / Math.max(1, hi - lo)));
  return Math.round(4 + 18 * t);
};

/** Eraser preview: a sample line and the eraser's footprint on it, at real size (up to 40px). */
function EraserPreview({
  size,
  cutsPart,
}: {
  size: number;
  cutsPart: boolean;
}) {
  const r = Math.min(20, size);
  const id = `bd-er-${cutsPart ? "p" : "s"}`;
  return (
    <svg viewBox="0 0 160 44" preserveAspectRatio="xMidYMid meet">
      <defs>
        <mask id={id}>
          <rect width="160" height="44" fill="#fff" />
          <circle cx="80" cy="22" r={r} fill="#000" />
        </mask>
      </defs>
      <path
        d="M14 28c18-18 30-18 44-6s26 14 44 0 30-12 44 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        // «Штрих» takes the whole line: show it faded instead of cut.
        strokeOpacity={cutsPart ? 1 : 0.18}
        mask={cutsPart ? `url(#${id})` : undefined}
      />
      <circle
        cx="80"
        cy="22"
        r={r}
        fill="rgba(255,255,255,.6)"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="3 3"
      />
    </svg>
  );
}

function WidthEditor({
  value,
  min,
  max,
  presets,
  color,
  translucent,
  eraser,
  onCommit,
}: WidthProps) {
  // While the thumb moves, only the preview follows; the board gets the final value.
  const [draft, setDraft] = useState<number | null>(null);
  const w = draft ?? value;
  const commit = () => {
    if (draft !== null && draft !== value) onCommit(draft);
    setDraft(null);
  };
  return (
    <div className="bd-width">
      <div className="bd-width-preview" aria-hidden>
        {eraser ? (
          <EraserPreview size={w} cutsPart={eraser.cutsPart} />
        ) : (
          <svg viewBox="0 0 160 44" preserveAspectRatio="xMidYMid meet">
            <path
              d="M14 28c18-18 30-18 44-6s26 14 44 0 30-12 44 0"
              fill="none"
              stroke={color}
              strokeOpacity={translucent ? 0.45 : 1}
              strokeWidth={previewW(w)}
              strokeLinecap={translucent ? "butt" : "round"}
              strokeLinejoin="round"
            />
          </svg>
        )}
        <output className="bd-width-num">{w}</output>
      </div>
      <input
        type="range"
        className="bd-range"
        min={min}
        max={max}
        step={1}
        value={w}
        aria-label={eraser ? "Розмір гумки" : "Товщина"}
        onChange={(e) => setDraft(+e.target.value)}
        onPointerUp={commit}
        onKeyUp={commit}
        onBlur={commit}
        onKeyDown={(e) => e.stopPropagation()}
      />
      <div className="bd-width-presets" role="group" aria-label="Швидкий вибір">
        {presets.map((p) => (
          <button
            key={p}
            type="button"
            className={"bd-w" + (w === p ? " on" : "")}
            title={`${eraser ? "Розмір" : "Товщина"} ${p}`}
            aria-label={`${eraser ? "Розмір" : "Товщина"} ${p}`}
            aria-pressed={w === p}
            onClick={() => {
              setDraft(null);
              onCommit(p);
            }}
          >
            <i
              className={eraser ? "bd-width-ring" : undefined}
              style={{
                width: dotD(p, presets),
                height: dotD(p, presets),
                background: eraser ? undefined : color,
                opacity: translucent ? 0.6 : 1,
              }}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Stroke width: a slider with a live preview and a few quick picks. In the slim top bar
 * it folds into one button that shows the current width; in the side panel it is inline.
 */
export function WidthControl({
  compact,
  ...props
}: WidthProps & { compact?: boolean }) {
  if (!compact) return <WidthEditor {...props} />;
  // The button stays slim: its dot tops out at 12px.
  const d = Math.min(12, dotD(props.value, props.presets));
  return (
    <Popover
      label={`${props.eraser ? "Розмір гумки" : "Товщина"}: ${props.value}`}
      button={
        <>
          <i
            className={"bd-width-dot" + (props.eraser ? " bd-width-ring" : "")}
            style={{
              width: d,
              height: d,
              background: props.eraser ? undefined : props.color,
              opacity: props.translucent ? 0.6 : 1,
            }}
          />
          <span className="bd-width-val">{props.value}</span>
          <Icon name="chevron_down" size={14} />
        </>
      }
    >
      <WidthEditor {...props} />
    </Popover>
  );
}
