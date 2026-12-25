"use client";

import { useEffect, useRef } from "react";
import { IconBtn, MenuItem } from "./controls";
import { GRID_NAMES } from "./constants";
import type { MenuControl } from "./menu";
import { useBoard } from "./useBoard";

interface Toggle {
  icon: string;
  /** Short name for the ⋯ menu row. */
  label: string;
  /** Tooltip of the inline button. */
  title: string;
  active: boolean;
  onClick: () => void;
}

/**
 * Bottom-left bar: undo/redo and zoom; the view switches (sheet, grid, snap, stylus, keep tool)
 * live in one «Вигляд» menu. They are set once per lesson, so five always-visible icons only
 * took room from the page tabs next to the bar.
 */
export function BottomBar({ mc }: { mc: MenuControl }) {
  const { st, b } = useBoard();
  const { menu, toggle } = mc;
  const ref = useRef<HTMLDivElement>(null);

  // The page tabs sit right after this bar: tell the CSS how wide it is (owner and viewer bars differ).
  useEffect(() => {
    const el = ref.current;
    const host = el?.closest<HTMLElement>(".bd");
    if (!el || !host) return;
    const ro = new ResizeObserver(() => host.style.setProperty("--bd-bottom-w", `${el.offsetWidth}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const edit = st.canEdit;
  const grid = st.prefs.grid;
  const paper = !!st.pages.find((p) => p.id === st.page)?.paper;

  const toggles: Toggle[] = [];
  if (st.isOwner && edit)
    toggles.push({
      icon: "paper",
      label: paper ? "Аркуш зошита" : "Нескінченна дошка",
      title: paper ? "Аркуш як сторінка зошита (натисніть — нескінченна дошка)" : "Зробити аркуш сторінкою зошита",
      active: paper,
      onClick: () => b()?.setPaper(!paper),
    });
  toggles.push({
    icon: grid === "dots" ? "grid_dots" : "grid",
    label: "Сітка: " + GRID_NAMES[grid],
    title: "Сітка: " + GRID_NAMES[grid] + " (натисніть, щоб змінити)",
    active: grid !== "none",
    onClick: () => b()?.setPrefs({ grid: grid === "squares" ? "dots" : grid === "dots" ? "none" : "squares" }),
  });
  if (edit)
    toggles.push(
      {
        icon: "magnet",
        label: "Прилипання до сітки",
        title: "Прилипання до сітки",
        active: st.prefs.snap,
        onClick: () => b()?.setPrefs({ snap: !st.prefs.snap }),
      },
      {
        icon: "stylus",
        label: "Малювати лише стилусом",
        title: st.prefs.stylusOnly
          ? "Малює лише стилус, палець рухає дошку (натисніть, щоб малювати й пальцем)"
          : "Малювати лише стилусом, а пальцем рухати дошку",
        active: st.prefs.stylusOnly,
        onClick: () => b()?.setPrefs({ stylusOnly: !st.prefs.stylusOnly }),
      },
      {
        icon: "undo",
        label: "Скасування пальцями",
        title: st.prefs.fingerUndo
          ? "Дотик двома пальцями скасовує, трьома — повторює (натисніть, щоб вимкнути)"
          : "Скасовувати дотиком двох пальців, повторювати — трьох",
        active: st.prefs.fingerUndo,
        onClick: () => b()?.setPrefs({ fingerUndo: !st.prefs.fingerUndo }),
      },
      {
        icon: "pin",
        label: "Залишати інструмент",
        title: "Залишати інструмент після малювання",
        active: st.prefs.keep,
        onClick: () => b()?.setPrefs({ keep: !st.prefs.keep }),
      },
    );
  // A single switch (viewers: just the grid) stays a button: a menu for one item is a wasted tap.
  const fold = toggles.length > 1;

  return (
    <div ref={ref} className="bd-bottom">
      {edit && (
        <>
          <IconBtn name="undo" title={st.prefs.fingerUndo ? "Скасувати (Ctrl+Z · дотик двома пальцями)" : "Скасувати (Ctrl+Z)"} disabled={!st.canUndo} onClick={() => b()?.undo()} />
          <IconBtn name="redo" title={st.prefs.fingerUndo ? "Повторити (Ctrl+Y · дотик трьома пальцями)" : "Повторити (Ctrl+Y)"} disabled={!st.canRedo} onClick={() => b()?.redo()} />
          <i className="sep v" />
        </>
      )}
      <IconBtn name="minus" title="Менше (−)" onClick={() => b()?.zoomBy(0.8)} />
      <button className="bd-zoom" title="Скинути масштаб (0)" onClick={() => b()?.resetZoom()}>
        {Math.round(st.zoom * 100)}%
      </button>
      <IconBtn name="plus" title="Більше (+)" onClick={() => b()?.zoomBy(1.25)} />
      <IconBtn
        name="fit"
        title={paper ? "За шириною аркуша (Shift+1)" : "Показати все (Shift+1)"}
        onClick={() => b()?.zoomToFit()}
      />
      <i className="sep v" />
      {!fold &&
        toggles.map((t) => <IconBtn key={t.icon} name={t.icon} title={t.title} toggle active={t.active} onClick={t.onClick} />)}
      {fold && (
        <span className="bd-drop-wrap bd-bottom-more">
          <IconBtn name="tune" title="Вигляд: аркуш, сітка, прилипання, стилус" menu active={menu === "view"} onClick={() => toggle("view")} />
          {menu === "view" && (
            <div className="bd-menu bd-drop bd-drop-up" role="menu">
              {toggles.map((t) => (
                <MenuItem key={t.icon} icon={t.icon} title={t.label} active={t.active} onClick={t.onClick} />
              ))}
            </div>
          )}
        </span>
      )}
    </div>
  );
}
