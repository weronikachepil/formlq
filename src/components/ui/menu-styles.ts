import { cn } from "@/lib/utils";

/** Shared look for base-ui «⋯» menus across the app. */
export const menuPopupCls = cn(
  "min-w-56 max-w-72 max-h-80 overflow-y-auto rounded-[18px] border border-glass-edge bg-popover p-1.5 shadow-glass-lg outline-none",
  "origin-[var(--transform-origin)] transition-[transform,opacity] duration-150",
  "data-[starting-style]:opacity-0 data-[starting-style]:scale-95",
  "data-[ending-style]:opacity-0 data-[ending-style]:scale-95",
);

export const menuItemCls = cn(
  "flex items-center gap-2.5 px-2.5 py-2 pointer-coarse:py-2.5 rounded-[10px] text-sm cursor-pointer outline-none select-none",
  "data-[highlighted]:bg-muted data-[disabled]:opacity-40 data-[disabled]:cursor-default",
);

/** The «⋯» button: always visible, so the actions are never a hover-only mystery. */
export const menuTriggerCls =
  "w-9 h-9 pointer-coarse:w-10 pointer-coarse:h-10 shrink-0 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors data-[popup-open]:bg-muted data-[popup-open]:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40";
