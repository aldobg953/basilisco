import type { KeyboardEvent } from "react";

/** Makes a clickable element (an SVG group, for example) reachable and operable with the keyboard. */
export const asButton = (label: string, run: () => void) => ({
  tabIndex: 0,
  role: "button",
  "aria-label": label,
  onKeyDown: (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); run(); }
  },
});
