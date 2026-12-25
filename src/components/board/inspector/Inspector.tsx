"use client";

import { MAX_PENS } from "@/lib/board/engine/board";
import type { BoardObject, PolygonObject } from "@/lib/board/engine/types";
import { colorName, COLORS, SHAPE_TOOLS, WIDTHS } from "../constants";
import { Icon } from "../icons";
import { useBoard } from "../useBoard";
import { AngleProps, LineProps } from "./AngleProps";
import { PollProps, QuizProps, StampPanel, TaskProps, TimerProps } from "./ClassroomProps";
import { GraphProps } from "./GraphProps";
import { HighlighterPanel } from "./HighlighterPanel";
import { ChartProps, ColmathProps, CplaneProps, DiceProps, FmodelProps, TrigProps } from "./MathObjProps";
import { CirclesProps, MarksToggle, PolygonProps, PolygonValues, QuadProps, TriangleProps } from "./PolygonProps";
import { MenuTabs, Popover, SwitchRow, useMenuTab } from "../controls";
import { SolidProps } from "./SolidProps";
import { WidthControl } from "./WidthControl";
import { FontProps, NewSizeProps, TextStyleProps } from "./TextProps";

const STROKE_TYPES = ["stroke", "line", "ellipse", "polygon", "angle", "fmodel", "colmath"];
const DASH_TYPES = ["line", "ellipse", "polygon", "angle"];
const FILL_TYPES = ["ellipse", "polygon"];

/** Construction points (solid ellipses) only have a colour. */
const isDot = (o: BoardObject) => o.type === "ellipse" && !!o.solid;

/** Right panel: properties of the selection or of the current drawing tool. */
export function Inspector() {
  const { st, b } = useBoard();
  const sel = st.sel;
  const one = sel.length === 1 ? sel[0] : null;
  const tool = st.tool;
  const drawing = tool === "pen" || tool === "highlighter" || SHAPE_TOOLS.has(tool) || tool === "text" || tool === "formula";
  if (tool === "stamp" && st.isOwner) return <StampPanel />;
  if (tool === "eraser" && !sel.length) return <EraserPanel />;
  if (!sel.length && !drawing) return null;

  const hlMode = tool === "highlighter" || (sel.length > 0 && sel.every((o) => o.type === "stroke" && o.hl));
  if (hlMode) return <HighlighterPanel />;

  const types = new Set(sel.map((o) => o.type));
  const typeIn = (list: string[]) => [...types].some((t) => list.includes(t));
  const dot = sel.length ? sel.every(isDot) : tool === "dot" || tool === "odot";
  const hasStroke = !dot && (sel.length ? typeIn(STROKE_TYPES) : tool !== "text" && tool !== "formula");
  const hasFill = !dot && (sel.length ? typeIn(FILL_TYPES) : SHAPE_TOOLS.has(tool) && tool !== "line" && tool !== "arrow");
  const hasColor = sel.length ? [...types].some((t) => t !== "graph") : true;
  const first = one || sel[0];
  const curColor = first?.c || st.style.c;
  const curSize = first?.type === "stroke" && first.hl ? Math.round(first.s / 4) : first?.s || st.style.s;
  const curFill = first && "f" in first ? first.f : st.style.f;
  const curDash = first?.dash ?? st.style.dash;
  const allLocked = sel.every((o) => o.lock);

  /** Pen, text and formula settings without a selection fit in one row: show them as a slim bar at the top. */
  const bar = !sel.length && (tool === "pen" || tool === "text" || tool === "formula");

  const styleBlock = (
    <>
      {bar && tool === "pen" && <PenFavorites />}
      {hasColor && (
        <div className="bd-sec">
          <div className="bd-colors">
            {COLORS.map((c) => (
              <button
                key={c}
                className={"bd-sw" + (curColor === c ? " on" : "")}
                style={{ background: c }}
                onClick={() => b()?.setStyle({ c })}
                aria-label={colorName(c)}
                title={colorName(c)}
                aria-pressed={curColor === c}
              />
            ))}
          </div>
        </div>
      )}

      {hasStroke && (
        <div className="bd-sec">
          {!bar && <span className="bd-lbl">Товщина</span>}
          <WidthControl
            compact={bar}
            value={curSize}
            min={1}
            max={PEN_MAX}
            presets={WIDTHS}
            color={curColor}
            onCommit={(w) => b()?.setStyle({ s: w })}
          />
        </div>
      )}

      {hasStroke && (sel.length ? typeIn(DASH_TYPES) : SHAPE_TOOLS.has(tool)) && (
        <Choice
          label="Лінія"
          options={[
            ["Суцільна", !curDash, () => b()?.setStyle({ dash: false })],
            ["Пунктир", !!curDash, () => b()?.setStyle({ dash: true })],
          ]}
        />
      )}

      {/* Set once and forgotten: behind one button instead of two always-dark chips. */}
      {tool === "pen" && sel.length === 0 && (
        <div className="bd-sec">
          <Popover label="Налаштування ручки" button={<Icon name="tune" size={19} />}>
            <SwitchRow
              title="Натиск стилуса"
              text="Лінія товща, коли натискаєте сильніше"
              on={st.prefs.pressure}
              onToggle={() => b()?.setPrefs({ pressure: !st.prefs.pressure })}
            />
            <SwitchRow
              title="Розпізнавати фігури"
              text="Намалюйте коло чи трикутник і затримайте ручку — фігура вирівняється"
              on={st.prefs.recognize}
              onToggle={() => b()?.setPrefs({ recognize: !st.prefs.recognize })}
            />
          </Popover>
        </div>
      )}

      {hasFill && (
        <Choice
          label="Заливка"
          options={[
            ["Немає", !curFill, () => b()?.setStyle({ f: null })],
            ["Колір", !!curFill, () => b()?.setStyle({ f: curColor })],
          ]}
        />
      )}
    </>
  );

  return (
    <div className={"bd-insp" + (bar ? " top" : "")}>
      {sel.length > 0 && (
        <div className="bd-sec bd-line bd-actions">
          {sel.length > 1 && (
            <button className="bd-ibtn" title="Згрупувати (Ctrl+G)" onClick={() => b()?.groupSelected()}>
              <Icon name="group" size={18} />
            </button>
          )}
          {sel.some((o) => o.grp) && (
            <button className="bd-ibtn" title="Розгрупувати (Ctrl+Shift+G)" onClick={() => b()?.ungroupSelected()}>
              <Icon name="ungroup" size={18} />
            </button>
          )}
          {st.isOwner && (
            <button
              className={"bd-ibtn" + (allLocked ? " on" : "")}
              title={allLocked ? "Розблокувати" : "Заблокувати: ніхто не зможе змістити чи видалити"}
              onClick={() => b()?.setLock(!allLocked)}
            >
              <Icon name={allLocked ? "unlock" : "lock"} size={18} />
            </button>
          )}
          <button
            className="bd-ibtn"
            title="Дублювати (Ctrl+D)"
            onClick={() => {
              const bb = b();
              if (!bb) return;
              const t = bb.tx();
              bb.duplicateSelection(t);
              t.done();
            }}
          >
            <Icon name="copy" size={18} />
          </button>
          <button className="bd-ibtn" title="На передній план" onClick={() => b()?.reorder(true)}>
            <Icon name="front" size={18} />
          </button>
          <button className="bd-ibtn" title="На задній план" onClick={() => b()?.reorder(false)}>
            <Icon name="back" size={18} />
          </button>
          <button className="bd-ibtn danger" title="Видалити (Delete)" onClick={() => b()?.deleteSelection()}>
            <Icon name="trash" size={18} />
          </button>
        </div>
      )}
      {one?.type === "polygon" ? (
        <PolygonInspector o={one} style={styleBlock} />
      ) : one?.type === "solid" ? null : (
        styleBlock
      )}
      {one?.type === "line" && <LineProps o={one} />}
      {(one?.type === "text" || one?.type === "formula") && <FontProps o={one} />}
      {one?.type === "text" ? <TextStyleProps o={one} /> : tool === "text" && !sel.length && <TextStyleProps o={st.style} />}
      {tool === "text" && !sel.length && <NewSizeProps />}
      {tool === "formula" && !sel.length && <NewSizeProps kind="formula" />}
      {one?.type === "graph" && <GraphProps o={one} inter={st.inter === one.id} />}
      {one?.type === "solid" && <SolidProps o={one} secPick={st.secPick === one.id} style={styleBlock} />}
      {one?.type === "quiz" && <QuizProps o={one} />}
      {one?.type === "angle" && <AngleProps o={one} />}
      {one?.type === "poll" && <PollProps o={one} />}
      {one?.type === "timer" && <TimerProps o={one} />}
      {one?.type === "task" && <TaskProps o={one} />}
      {one?.type === "image" && (
        <div className="bd-sec">
          {one.pdf && (
            <p className="bd-hint">
              PDF «{one.pdf}», сторінка {one.pdfPage}
            </p>
          )}
          <div className="bd-line wrap">
            {st.canEdit && !one.rot && !one.lock && (
              <button
                className={"bd-chip-btn" + (st.cropEdit === one.id ? " on" : "")}
                onClick={() => b()?.toggleCrop(one.id)}
                title="Тягніть ручки рамки, щоб сховати частину зображення; пізніше розширте рамку, щоб показати більше"
              >
                {st.cropEdit === one.id ? "Готово" : "Обрізати"}
              </button>
            )}
            {st.canEdit && !one.lock && one.crop && (
              <button className="bd-chip-btn" onClick={() => b()?.resetCrop(one.id)}>
                Показати все
              </button>
            )}
            <button className="bd-chip-btn" onClick={() => b()?.morePdf(one)}>
              {one.pdf ? "Додати ще сторінки" : "Додати сторінки з PDF"}
            </button>
          </div>
          {st.cropEdit === one.id && (
            <p className="bd-hint">Тягніть ручки, щоб обрізати; всередині рамки — щоб зсунути зображення. Esc — готово.</p>
          )}
        </div>
      )}
      {one?.type === "chart" && <ChartProps o={one} />}
      {one?.type === "dice" && <DiceProps o={one} />}
      {one?.type === "ptree" && (
        <div className="bd-sec bd-line wrap">
          <button className="bd-chip-btn" onClick={() => b()?.editSrc(one.id)}>
            Змінити дерево
          </button>
        </div>
      )}
      {one?.type === "cplane" && <CplaneProps o={one} />}
      {one?.type === "colmath" && <ColmathProps o={one} />}
      {one?.type === "fmodel" && <FmodelProps o={one} />}
      {one?.type === "numline" && (
        <div className="bd-sec bd-line wrap">
          <button className="bd-chip-btn" onClick={() => b()?.editNumline(one.id)}>
            Змінити проміжки
          </button>
        </div>
      )}
      {one?.type === "trig" && <TrigProps o={one} inter={st.inter === one.id} />}
    </div>
  );
}

/** Widest pen stroke the slider offers (the presets stop at 20). */
const PEN_MAX = 30;

/** Stroke width in a favourite-pen button: the real widths (2…20) squeezed to fit 28px. */
const penIconWidth = (s: number) => Math.min(9, 1.6 + s * 0.4);

/**
 * Favourite pens, as in note apps: one tap (or keys 1–5) for a colour and width used often,
 * e.g. black for writing and red for corrections. The star saves or removes the current pen.
 */
function PenFavorites() {
  const { st, b } = useBoard();
  const pens = st.prefs.pens;
  const { c, s } = st.style;
  const at = pens.findIndex((p) => p.c === c && p.s === s);
  const full = pens.length >= MAX_PENS;
  const toggle = () => {
    if (at >= 0) b()?.setPrefs({ pens: pens.filter((_, i) => i !== at) });
    else if (!full) b()?.setPrefs({ pens: [...pens, { c, s }] });
  };
  return (
    <div className="bd-sec bd-line" role="group" aria-label="Обрані ручки">
      {pens.map((p, i) => {
        const name = `${colorName(p.c)}, товщина ${p.s}`;
        return (
          <button
            key={i}
            className={"bd-w" + (i === at ? " on" : "")}
            title={`${name} (${i + 1})`}
            aria-label={name}
            aria-pressed={i === at}
            onClick={() => b()?.usePen(i)}
          >
            <svg width="22" height="16" viewBox="0 0 22 16" aria-hidden>
              <path d="M3 11c3-6 5-6 7-2s4 4 9-4" fill="none" stroke={p.c} strokeWidth={penIconWidth(p.s)} strokeLinecap="round" />
            </svg>
          </button>
        );
      })}
      <button
        className="bd-w"
        title={at >= 0 ? "Прибрати з обраних" : full ? `Обраних уже ${MAX_PENS}: приберіть одну, щоб додати` : "Зберегти цю ручку в обрані"}
        aria-label={at >= 0 ? "Прибрати з обраних" : "Зберегти в обрані"}
        disabled={at < 0 && full}
        onClick={toggle}
      >
        <Icon name={at >= 0 ? "star_on" : "star"} size={18} />
      </button>
    </div>
  );
}

/** Eraser sizes (radius in screen px): small, medium, large, for wiping. */
const ERASER_PRESETS = [6, 12, 24, 40];

/** Eraser size and mode, in a slim bar at the top like the pen's. */
function EraserPanel() {
  const { st, b } = useBoard();
  const cur = st.prefs.eraser || 10;
  const parts = st.prefs.eraseParts;
  return (
    <div className="bd-insp top">
      <div className="bd-sec">
        <WidthControl
          compact
          value={cur}
          min={3}
          max={48}
          presets={ERASER_PRESETS}
          color="currentColor"
          eraser={{ cutsPart: parts }}
          onCommit={(px) => b()?.setPrefs({ eraser: px })}
        />
      </div>
      {/* What it erases is the eraser's main choice, so it stays in view (one segmented pair). */}
      <div className="bd-sec">
        <div className="bd-seg" role="radiogroup" aria-label="Що стирати">
          <button
            type="button"
            role="radio"
            aria-checked={parts}
            className={parts ? "on" : undefined}
            title="Стирає лише те, що під гумкою"
            onClick={() => b()?.setPrefs({ eraseParts: true })}
          >
            Частину
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={!parts}
            className={!parts ? "on" : undefined}
            title="Стирає штрих повністю, варто лише торкнутися"
            onClick={() => b()?.setPrefs({ eraseParts: false })}
          >
            Штрих
          </button>
        </div>
      </div>
    </div>
  );
}

type PolyTab = "style" | "labels" | "cons";

/**
 * A figure has many settings: style, labels and constructions go to tabs (as in the menus),
 * instead of one long list. The last tab is remembered.
 */
function PolygonInspector({ o, style }: { o: PolygonObject; style: React.ReactNode }) {
  const n = o.pts.length;
  const tabs: [PolyTab, string][] =
    n === 3 || n === 4
      ? [
          ["style", "Стиль"],
          ["labels", "Підписи"],
          ["cons", "Побудови"],
        ]
      : [
          ["style", "Стиль"],
          ["labels", "Підписи"],
        ];
  const [tab, pick] = useMenuTab<PolyTab>("mb-insp-poly", tabs, "style");
  return (
    <>
      <MenuTabs label="Налаштування фігури" tabs={tabs} tab={tab} onPick={pick} />
      {tab === "style" && style}
      {tab === "labels" && (
        <>
          <PolygonProps o={o} />
          <MarksToggle o={o} />
          <PolygonValues o={o} />
        </>
      )}
      {tab === "cons" && (
        <>
          {n === 3 && <TriangleProps o={o} />}
          {n === 4 && <QuadProps o={o} />}
          <CirclesProps o={o} />
        </>
      )}
    </>
  );
}

/** «Label: [A] [B]» — one of two (or more) options, the same look for every such setting. */
function Choice({ label, options }: { label: string; options: [name: string, on: boolean, pick: () => void][] }) {
  return (
    <div className="bd-sec bd-line" role="group" aria-label={label}>
      <span className="bd-lbl">{label}</span>
      {options.map(([name, on, pick]) => (
        <button key={name} className={"bd-chip-btn" + (on ? " on" : "")} aria-pressed={on} onClick={pick}>
          {name}
        </button>
      ))}
    </div>
  );
}
