import type { Pt3 } from "./types";

/** Must match the projection in components/figures/Figure.tsx. */
export const ORTHO_AZ = (30 * Math.PI) / 180;
export const ORTHO_EL = (20 * Math.PI) / 180;

/**
 * A point on the horizontal circle (centre c, radius r) of a 3D scene that appears on its
 * left/right edge or nearest/farthest from the viewer — e.g. where to put A, B of a cylinder's
 * axial section so it lies in the picture plane. `projection` must match the figure's.
 */
export function ringPoint(
  c: Pt3,
  r: number,
  side: "left" | "right" | "front" | "back",
  projection: "cabinet" | "ortho" = "ortho",
): Pt3 {
  // Unit horizontal vectors along the screen's X axis and towards the viewer.
  // Cabinet: screen X = x + 0.354·y, so the circle's right edge is slightly behind its x-extreme.
  const k = Math.atan(0.5 * Math.SQRT1_2);
  const right: Pt3 = projection === "ortho" ? [-Math.sin(ORTHO_AZ), Math.cos(ORTHO_AZ), 0] : [Math.cos(k), Math.sin(k), 0];
  const front: Pt3 = projection === "ortho" ? [Math.cos(ORTHO_AZ), Math.sin(ORTHO_AZ), 0] : [0, -1, 0];
  const v = side === "right" ? right : side === "left" ? right.map((x) => -x) : side === "front" ? front : front.map((x) => -x);
  return [c[0] + r * v[0], c[1] + r * v[1], c[2] + r * v[2]];
}
