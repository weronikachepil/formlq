"use client";

import { useEffect, type RefObject } from "react";

/** Touch/stylus: hold a button this long to see its name instead of pressing it. */
const LONG_PRESS_MS = 450;
/** …and the name stays this long after the finger lifts. */
const TOUCH_TIP_MS = 1600;

/**
 * Instant tooltips for `.bd [title]` elements instead of the native ones (those appear after ~1 s).
 * The `title` is moved to `data-tip` on first use (icon buttons keep their name in aria-label);
 * the tip element lives inside `host` so the scoped board styles apply to it.
 * Mouse: on hover. Touch screens have no hover (a synthetic one after a tap would leave a tip
 * hanging over the board), so there a long press shows the name and does not press the button.
 */
export function useInstantTips(host: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = host.current;
    if (!root) return;
    const tip = document.createElement("div");
    tip.className = "bd-tip";
    root.appendChild(tip);
    let pressTimer = 0;
    let hideTimer = 0;
    let swallowClick = false;

    const hide = () => {
      tip.style.display = "none";
    };
    const tipTarget = (t: EventTarget | null) => {
      const el = t instanceof Element ? t.closest<HTMLElement>(".bd [title], .bd [data-tip]") : null;
      if (!el || !root.contains(el)) return null;
      const title = el.getAttribute("title");
      if (title !== null) {
        el.dataset.tip = title;
        el.removeAttribute("title");
      }
      return el.dataset.tip ? el : null;
    };
    const show = (el: HTMLElement, above: boolean) => {
      const text = el.dataset.tip ?? "";
      // No keyboard on a tablet: drop the "(V)" / "(H / пробіл)" shortcut from the name.
      tip.textContent = above ? text.replace(/\s*\([^)]*\)\s*$/, "") : text;
      tip.style.display = "block";
      const r = el.getBoundingClientRect();
      const tw = tip.offsetWidth;
      const th = tip.offsetHeight;
      tip.style.left = Math.max(6, Math.min(r.left + r.width / 2 - tw / 2, window.innerWidth - tw - 6)) + "px";
      // Under a finger the tip goes beside/above it, where the hand doesn't cover it.
      const below = r.bottom + 6 + th <= window.innerHeight && !above;
      tip.style.top = (below ? r.bottom + 6 : Math.max(6, r.top - th - 6)) + "px";
      if (above && r.left < 120) {
        // Side toolbar: put the name to the right of the button instead.
        tip.style.left = r.right + 8 + "px";
        tip.style.top = r.top + r.height / 2 - th / 2 + "px";
      }
    };

    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const el = tipTarget(e.target);
      if (el) show(el, false);
      else hide();
    };
    const down = (e: PointerEvent) => {
      clearTimeout(pressTimer);
      clearTimeout(hideTimer);
      hide();
      swallowClick = false;
      if (e.pointerType === "mouse") return;
      const el = tipTarget(e.target);
      if (!el) return;
      pressTimer = window.setTimeout(() => {
        swallowClick = true;
        show(el, true);
      }, LONG_PRESS_MS);
    };
    const up = () => {
      clearTimeout(pressTimer);
      if (swallowClick) hideTimer = window.setTimeout(hide, TOUCH_TIP_MS);
    };
    // A long press only names the button; it doesn't also press it.
    const click = (e: MouseEvent) => {
      if (!swallowClick) return;
      swallowClick = false;
      e.preventDefault();
      e.stopPropagation();
    };
    // iOS would open its own callout / text selection on a held button.
    const menu = (e: Event) => {
      if (swallowClick) e.preventDefault();
    };

    document.addEventListener("pointerover", over);
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("pointerup", up, true);
    document.addEventListener("pointercancel", up, true);
    document.addEventListener("click", click, true);
    document.addEventListener("contextmenu", menu, true);
    return () => {
      clearTimeout(pressTimer);
      clearTimeout(hideTimer);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("pointerup", up, true);
      document.removeEventListener("pointercancel", up, true);
      document.removeEventListener("click", click, true);
      document.removeEventListener("contextmenu", menu, true);
      tip.remove();
    };
  }, [host]);
}
