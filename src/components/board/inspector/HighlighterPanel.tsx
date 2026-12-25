"use client";

import { colorName, HL_COLORS, HL_WIDTHS } from "../constants";
import { Icon } from "../icons";
import { useBoard } from "../useBoard";
import { WidthControl } from "./WidthControl";

/** Highlighter colour and width (for the tool or selected highlighter strokes). */
export function HighlighterPanel() {
  const { st, b } = useBoard();
  const sel = st.sel;
  const f = sel[0];
  const hc = (f ? f.c : st.style.hc) ?? HL_COLORS[0];
  const hs = (f ? f.s : st.style.hs) ?? HL_WIDTHS[1];
  return (
    <div className={"bd-insp" + (sel.length ? "" : " top")}>
      <div className="bd-sec">
        <span className="bd-lbl">Маркер</span>
        <div className="bd-colors">
          {HL_COLORS.map((c) => (
            <button
              key={c}
              className={"bd-sw" + (hc === c ? " on" : "")}
              style={{ background: c }}
              onClick={() => b()?.setHighlighter({ c })}
              aria-label={colorName(c)}
                title={colorName(c)}
                aria-pressed={hc === c}
            />
          ))}
        </div>
      </div>
      <div className="bd-sec" title="Shift — рівна лінія для підкреслення. Маркер напівпрозорий і не закриває текст.">
        {sel.length > 0 && <span className="bd-lbl">Товщина</span>}
        <WidthControl
          compact={!sel.length}
          value={hs}
          min={6}
          max={64}
          presets={HL_WIDTHS}
          color={hc}
          translucent
          onCommit={(w) => b()?.setHighlighter({ s: w })}
        />
      </div>
      {sel.length > 0 && (
        <div className="bd-sec bd-line bd-actions">
          <button className="bd-ibtn danger" title="Видалити (Delete)" onClick={() => b()?.deleteSelection()}>
            <Icon name="trash" size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
